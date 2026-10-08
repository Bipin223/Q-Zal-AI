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
      signal: timeoutSignal,
    });
  } catch (error) {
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
export async function run(body, suppliedKey) {
  const { provider, model, messages, purpose } = body || {};
  const outputLimit =
    purpose === "connection-test" ? (provider === "gemini" ? 128 : 1024) : 4096;
  const key = typeof suppliedKey === "string" ? suppliedKey.trim() : "";
  if (!key)
    throw new AIError("Add an API key in Settings first.", 400, "KEY_REQUIRED");
  if (!["gemini", "groq"].includes(provider))
    throw new AIError("Choose Gemini or Groq.", 400, "INVALID_PROVIDER");
  if (typeof model !== "string" || !/^[\w./-]{1,120}$/.test(model))
    throw new AIError(
      "Choose a valid model in Settings.",
      400,
      "INVALID_MODEL",
    );
  if (
    !Array.isArray(messages) ||
    !messages.length ||
    messages.length > 100 ||
    messages.some(
      (m) =>
        !["user", "assistant", "system"].includes(m?.role) ||
        typeof m.content !== "string",
    )
  )
    throw new AIError(
      "The AI request has invalid messages.",
      400,
      "INVALID_MESSAGES",
    );
  const effectiveMessages =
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
  let text;
  if (provider === "gemini") {
    const system = effectiveMessages
      .filter((m) => m.role === "system")
      .map((m) => m.content)
      .join("\n");
    const contents = effectiveMessages
      .filter((m) => m.role !== "system" && m.content.trim())
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));
    // Gemma text models accept instruction text, but not systemInstruction.
    const separateSystem = !/^gemma-/i.test(model);
    if (system && !separateSystem) {
      const firstUser = contents.find((message) => message.role === "user");
      if (firstUser) firstUser.parts.unshift({ text: system });
      else contents.unshift({ role: "user", parts: [{ text: system }] });
    }
    const data = await providerRequest(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents,
          ...(system && separateSystem
            ? { systemInstruction: { parts: [{ text: system }] } }
            : {}),
          generationConfig: {
            ...(purpose === "connection-test" ? {} : { temperature: 0.35 }),
            maxOutputTokens: outputLimit,
            ...(/^gemini-2\.5-flash/.test(model)
              ? { thinkingConfig: { thinkingBudget: 0 } }
              : {}),
          },
        }),
      },
      "Gemini",
      purpose === "connection-test" ? 8000 : 45000,
    );
    text = data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || "")
      .join("");
    if (!text && data.promptFeedback?.blockReason)
      throw new AIError(
        "Gemini could not answer this request because of its safety policy. Try rephrasing it.",
        422,
        "CONTENT_BLOCKED",
      );
  } else {
    const data = await providerRequest(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({
          model,
          messages: effectiveMessages,
          temperature: 0.35,
          max_tokens: outputLimit,
        }),
      },
      "Groq",
      purpose === "connection-test" ? 8000 : 45000,
    );
    text = data.choices?.[0]?.message?.content;
  }
  if (typeof text !== "string" || !text.trim())
    throw new AIError(
      "The provider returned no answer. Try another model or rephrase the request.",
      422,
      "EMPTY_RESPONSE",
    );
  return text;
}
export function errorResponse(error) {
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
