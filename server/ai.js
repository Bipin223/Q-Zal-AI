import {
  PROVIDERS,
  PROVIDER_ORDER,
  LIMITS,
  serverKey,
  findModel,
} from "./chatConfig.js";
import { APP_IDENTITY_PROMPT } from "../src/lib/appIdentity.js";
export class AIError extends Error {
  constructor(message, status = 400, code = "AI_ERROR") {
    super(message);
    this.status = status;
    this.code = code;
  }
}
export async function providerRequest(
  url,
  options,
  provider,
  timeoutMs = 45000,
) {
  let response;
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  try {
    response = await fetch(url, {
      ...options,
      signal: options.signal
        ? AbortSignal.any([options.signal, timeoutSignal])
        : timeoutSignal,
    });
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new AIError(
      timeoutSignal.aborted
        ? `${provider} took too long to respond. Try again.`
        : `The server could not reach ${provider}. Check the server connection and try again.`,
      503,
      timeoutSignal.aborted ? "PROVIDER_TIMEOUT" : "PROVIDER_UNREACHABLE",
    );
  }
  let data;
  try {
    data = JSON.parse(await response.text());
  } catch {
    if (timeoutSignal.aborted)
      throw new AIError(
        `${provider} took too long to respond. Try again.`,
        503,
        "PROVIDER_TIMEOUT",
      );
    throw new AIError(
      `${provider} returned an unreadable response. Try again later.`,
      503,
      "PROVIDER_RESPONSE",
    );
  }
  if (data === null || typeof data !== "object")
    throw new AIError(
      `${provider} returned an unexpected response. Try again later.`,
      503,
      "PROVIDER_RESPONSE",
    );
  if (!response.ok) {
    // Do not expose upstream text: it may echo a credential or request content.
    const status = response.status;
    const upstreamCode = String(
      data.error?.status || data.error?.code || "",
    ).toLowerCase();
    const message = String(data.error?.message || "").toLowerCase();
    if (
      status === 401 ||
      message.includes("api key not valid") ||
      message.includes("invalid api key")
    )
      throw new AIError(
        `${provider} rejected this API key. Check that the key belongs to this provider.`,
        401,
        "INVALID_KEY",
      );
    if (status === 403)
      throw new AIError(
        `${provider} denied access. Check the key restrictions and your account permissions.`,
        403,
        "PERMISSION_DENIED",
      );
    if (status === 429)
      throw new AIError(
        `${provider} quota or rate limit reached. Check usage/billing or try again later.`,
        429,
        "QUOTA_LIMIT",
      );
    if (
      status === 404 ||
      upstreamCode.includes("model_not_found") ||
      message.includes("decommissioned") ||
      /model[s]?[^\n]*(?:not found|not available|unavailable)|not supported for (?:generatecontent|this api version)/.test(
        message,
      )
    )
      throw new AIError(
        `This ${provider} model is unavailable for your key. Choose another model in Settings and test again.`,
        404,
        "MODEL_UNAVAILABLE",
      );
    if (status >= 500)
      throw new AIError(
        `${provider} is temporarily unavailable. Try again later.`,
        503,
        "PROVIDER_UNAVAILABLE",
      );
    throw new AIError(
      `${provider} rejected the request. Check the selected model and API-key configuration.`,
      400,
      "REQUEST_REJECTED",
    );
  }
  return data;
}
export function validateImages(images = []) {
  if (!Array.isArray(images) || images.length > LIMITS.imageCount)
    throw new AIError("Attach up to two images.", 400, "INVALID_IMAGES");
  let total = 0;
  return images.map((image) => {
    if (
      !image ||
      !["image/png", "image/jpeg", "image/webp"].includes(image.mimeType) ||
      typeof image.data !== "string" ||
      !image.data.length ||
      image.data.length > Math.ceil(LIMITS.imageBytes / 3) * 4 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(image.data)
    )
      throw new AIError(
        "Use PNG, JPG or WebP images up to 2 MB each.",
        400,
        "INVALID_IMAGES",
      );
    const bytes = Buffer.from(image.data, "base64");
    total += bytes.length;
    if (
      bytes.toString("base64") !== image.data ||
      bytes.length > LIMITS.imageBytes ||
      total > LIMITS.totalImageBytes
    )
      throw new AIError(
        "Images must be at most 2 MB each and 3 MB combined.",
        413,
        "IMAGE_TOO_LARGE",
      );
    const valid =
      image.mimeType === "image/png"
        ? bytes
            .subarray(0, 8)
            .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
        : image.mimeType === "image/jpeg"
          ? bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
          : bytes.subarray(0, 4).toString() === "RIFF" &&
            bytes.subarray(8, 12).toString() === "WEBP";
    if (!valid)
      throw new AIError(
        "The image contents do not match its file type.",
        400,
        "INVALID_IMAGES",
      );
    return { mimeType: image.mimeType, data: image.data };
  });
}
function validateMessages(messages) {
  if (
    !Array.isArray(messages) ||
    !messages.length ||
    messages.length > 100 ||
    messages.some(
      (m) =>
        !["user", "assistant", "system"].includes(m?.role) ||
        typeof m.content !== "string",
    ) ||
    messages.reduce((n, m) => n + m.content.length, 0) > LIMITS.messageChars
  )
    throw new AIError(
      "The AI request has invalid or excessive message content.",
      400,
      "INVALID_MESSAGES",
    );
}
export async function callProvider({
  provider,
  model,
  messages,
  images = [],
  audio,
  purpose,
  signal,
  timeoutMs = 45000,
}) {
  const key = serverKey(provider);
  if (!key)
    throw new AIError(
      `${PROVIDERS[provider]?.name || "Provider"} is not configured on the server.`,
      503,
      "KEY_REQUIRED",
    );
  if (images.length && provider !== "gemini")
    throw new AIError(
      "Images can only be sent to Gemini.",
      400,
      "IMAGE_PROVIDER_REQUIRED",
    );
  if (audio && provider !== "gemini")
    throw new AIError(
      "Audio can only be sent to Gemini.",
      400,
      "AUDIO_PROVIDER_REQUIRED",
    );
  const effective =
    purpose === "connection-test"
      ? messages
      : [
          { role: "system", content: APP_IDENTITY_PROMPT },
          ...messages.map((m) =>
            m.role === "system" && m.content.startsWith(APP_IDENTITY_PROMPT)
              ? {
                  ...m,
                  content: m.content.slice(APP_IDENTITY_PROMPT.length).trim(),
                }
              : m,
          ),
        ];
  const outputLimit =
    purpose === "connection-test"
      ? // Groq's reasoning models spend tokens before the visible answer, so a
        // 128-token probe can come back empty. Keep Gemini's probe small.
        provider === "groq"
        ? 1024
        : 128
      : purpose === "transcription"
        ? 8192
        : 4096;
  let data, text;
  if (provider === "gemini") {
    const system = effective
      .filter((m) => m.role === "system")
      .map((m) => m.content)
      .join("\n");
    const contents = effective
      .filter((m) => m.role !== "system" && m.content.trim())
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));
    const last = contents.findLast((m) => m.role === "user");
    if ((images.length || audio) && !last)
      throw new AIError(
        "Add a prompt with your attachment.",
        400,
        "INVALID_MESSAGES",
      );
    if (last) {
      for (const image of images) last.parts.push({ inlineData: image });
      if (audio) last.parts.push({ inlineData: audio });
    }
    const spec = findModel(model);
    data = await providerRequest(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        signal,
        body: JSON.stringify({
          contents,
          ...(system
            ? { systemInstruction: { parts: [{ text: system }] } }
            : {}),
          generationConfig: {
            maxOutputTokens: outputLimit,
            ...(purpose === "connection-test" ? {} : { temperature: 0.35 }),
            ...(spec?.thinkingLevel
              ? { thinkingConfig: { thinkingLevel: spec.thinkingLevel } }
              : spec?.thinkingBudget !== undefined
                ? { thinkingConfig: { thinkingBudget: spec.thinkingBudget } }
                : {}),
          },
        }),
      },
      "Gemini",
      timeoutMs,
    );
    text = data.candidates?.[0]?.content?.parts
      ?.filter((p) => !p.thought)
      .map((p) => p.text || "")
      .join("");
    if (
      !text &&
      (data.promptFeedback?.blockReason ||
        data.candidates?.[0]?.finishReason === "SAFETY")
    )
      throw new AIError(
        "Gemini declined this request under its safety policy. Try rephrasing it.",
        422,
        "CONTENT_BLOCKED",
      );
  } else {
    const spec = PROVIDERS[provider];
    data = await providerRequest(
      spec.endpoint,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
          ...(provider === "openrouter"
            ? {
                "X-Title": "Q-Zal AI",
                ...(process.env.OPENROUTER_SITE_URL
                  ? { "HTTP-Referer": process.env.OPENROUTER_SITE_URL }
                  : {}),
              }
            : {}),
        },
        signal,
        body: JSON.stringify({
          model,
          messages: effective,
          temperature: 0.35,
          max_tokens: outputLimit,
          ...(provider === "openrouter"
            ? { provider: { max_price: { prompt: 0, completion: 0 } } }
            : {}),
        }),
      },
      spec.name,
      timeoutMs,
    );
    text = data.choices?.[0]?.message?.content;
  }
  if (typeof text !== "string" || !text.trim())
    throw new AIError(
      "The provider returned no answer. Choose another model or rephrase the request.",
      422,
      "EMPTY_RESPONSE",
    );
  const actualModel = data.model || data.modelVersion;
  return {
    text,
    upstreamModel:
      typeof actualModel === "string" && /^[\w./:-]{1,160}$/.test(actualModel)
        ? actualModel
        : null,
  };
}
const recoverable = (error) =>
  [
    "QUOTA_LIMIT",
    "PROVIDER_UNAVAILABLE",
    "PROVIDER_UNREACHABLE",
    "PROVIDER_TIMEOUT",
    "PROVIDER_RESPONSE",
  ].includes(error.code);
export async function resolveChat(body, signal) {
  const {
    provider = "auto",
    model = "auto",
    messages,
    images: rawImages = [],
    purpose,
  } = body || {};
  if (provider !== "auto" && !PROVIDER_ORDER.includes(provider))
    throw new AIError("Choose a supported provider.", 400, "INVALID_PROVIDER");
  if (purpose && !["connection-test", "transcription"].includes(purpose))
    throw new AIError("Unsupported request purpose.", 400, "INVALID_PURPOSE");
  validateMessages(messages);
  const images = validateImages(rawImages),
    pin = model !== "auto" && model !== "" ? findModel(model) : null;
  if (model !== "auto" && model !== "" && !pin)
    throw new AIError(
      "This model is not in the configured model catalog.",
      400,
      "INVALID_MODEL",
    );
  if (pin && provider !== "auto" && pin.provider !== provider)
    throw new AIError(
      "The model does not belong to the selected provider.",
      400,
      "INVALID_MODEL",
    );
  if (
    images.length &&
    ((provider !== "auto" && provider !== "gemini") ||
      (pin && (!pin.images || pin.provider !== "gemini")))
  )
    throw new AIError(
      "This selection cannot accept images. Choose Auto or a Gemini vision model.",
      400,
      "IMAGE_PROVIDER_REQUIRED",
    );
  const last = messages.findLast((m) => m.role === "user")?.content || "",
    context = messages.reduce((n, m) => n + m.content.length, 0);
  const thoughtful =
    context > LIMITS.autoContextChars ||
    /think carefully|reason(?:ing)?|step[- ]by[- ]step|deep(?:ly)?|prove|careful analysis/i.test(
      last,
    );
  const first = images.length
    ? "gemini"
    : pin?.provider ||
      (provider !== "auto" ? provider : thoughtful ? "gemini" : "groq");
  const firstModel =
    pin?.id ||
    (images.length
      ? PROVIDERS.gemini.imageModel
      : PROVIDERS[first].defaultModel);
  const isAuto = provider === "auto",
    reason = images.length
      ? "Image requires Gemini"
      : pin
        ? "Pinned model"
        : provider !== "auto"
          ? "Manual provider"
          : thoughtful
            ? "Long context or reasoning"
            : "Short text · fast model";
  const order =
    images.length || !isAuto
      ? [first]
      : [first, ...PROVIDER_ORDER.filter((p) => p !== first)];
  const attempts = [];
  const deadline = AbortSignal.timeout(
    isAuto ? LIMITS.autoTotalMs : LIMITS.manualMs,
  );
  const bounded = signal ? AbortSignal.any([signal, deadline]) : deadline;
  for (const current of order) {
    bounded.throwIfAborted();
    const currentModel =
      current === first ? firstModel : PROVIDERS[current].defaultModel;
    if (!serverKey(current)) {
      attempts.push({
        provider: current,
        model: currentModel,
        status: "skipped",
        code: "KEY_REQUIRED",
      });
      if (!isAuto || images.length)
        throw new AIError(
          `${PROVIDERS[current].name} is not configured on the server.`,
          503,
          "KEY_REQUIRED",
        );
      continue;
    }
    try {
      const result = await callProvider({
        provider: current,
        model: currentModel,
        messages,
        images,
        purpose,
        signal: bounded,
        timeoutMs:
          purpose === "connection-test"
            ? 8000
            : isAuto
              ? LIMITS.autoAttemptMs
              : LIMITS.manualMs,
      });
      return {
        text: result.text,
        resolution: {
          provider: current,
          providerName: PROVIDERS[current].name,
          model: currentModel,
          modelName: findModel(currentModel)?.name || currentModel,
          upstreamModel: result.upstreamModel,
          auto: isAuto,
          fallback: current !== first,
          reason,
          attempts,
        },
      };
    } catch (error) {
      if (bounded.aborted) throw error;
      attempts.push({
        provider: current,
        model: currentModel,
        status: "failed",
        code: error.code || "AI_ERROR",
      });
      if (!isAuto || images.length || !recoverable(error)) throw error;
    }
  }
  throw new AIError(
    attempts.every((a) => a.code === "KEY_REQUIRED")
      ? "No AI provider is configured on the server. Ask the administrator to set its environment variables."
      : "All configured providers are temporarily unavailable or rate-limited. Try again later.",
    503,
    attempts.every((a) => a.code === "KEY_REQUIRED")
      ? "NO_PROVIDERS"
      : "ALL_PROVIDERS_UNAVAILABLE",
  );
}
export async function run(body) {
  return (await resolveChat(body)).text;
}
export function errorResponse(error) {
  if (error?.name === "TimeoutError" || error?.name === "AbortError")
    return {
      status: 503,
      body: {
        error: "The request timed out or was cancelled. Try again.",
        code: "REQUEST_TIMEOUT",
      },
    };
  return error instanceof AIError
    ? { status: error.status, body: { error: error.message, code: error.code } }
    : {
        status: 500,
        body: {
          error: "The AI server could not complete the request. Try again.",
          code: "SERVER_ERROR",
        },
      };
}
