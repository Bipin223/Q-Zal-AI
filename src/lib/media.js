export async function mediaRequest(
  route,
  { file, url, audioFallback = false, signal },
) {
  let body,
    headers = {};
  if (file) {
    body = new FormData();
    body.append("file", file, file.name);
  } else {
    body = JSON.stringify({
      url,
      ...(audioFallback ? { audioFallback: true } : {}),
    });
    headers["Content-Type"] = "application/json";
  }
  let response;
  try {
    response = await fetch(`/api/${route}`, {
      method: "POST",
      headers,
      body,
      signal: signal
        ? AbortSignal.any([
            signal,
            AbortSignal.timeout(audioFallback ? 150000 : 75000),
          ])
        : AbortSignal.timeout(audioFallback ? 150000 : 75000),
    });
  } catch (e) {
    if (e.name === "AbortError") throw e;
    throw new Error(
      "The media service could not be reached or timed out. Try again.",
    );
  }
  let data;
  try {
    data = JSON.parse(await response.text());
  } catch {
    throw new Error(
      `The media endpoint returned a webpage (HTTP ${response.status}). This deployment must include /api/${route}.`,
    );
  }
  if (!response.ok) {
    const error = new Error(data.error || "Could not import this material.");
    error.code = data.code;
    throw error;
  }
  return data;
}
