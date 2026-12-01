// Text only: never execute caption markup or load resources from a transcript.
export function decodeCaptionEntities(value) {
  const named = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " };
  return String(value).replace(
    /&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt|nbsp);/gi,
    (match, key) => {
      if (key[0] !== "#") return named[key.toLowerCase()] || match;
      const point =
        key[1]?.toLowerCase() === "x"
          ? parseInt(key.slice(2), 16)
          : parseInt(key.slice(1), 10);
      return point >= 0 &&
        point <= 0x10ffff &&
        !(point >= 0xd800 && point <= 0xdfff)
        ? String.fromCodePoint(point)
        : match;
    },
  );
}
export function cleanCaptionMarkup(value) {
  return decodeCaptionEntities(
    String(value)
      .replace(/<br\s*\/?\s*>/gi, "\n")
      .replace(/<[^>]*>/g, ""),
  );
}
export function subtitleFileText(value, extension) {
  const input = String(value)
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n");
  if (!["srt", "vtt"].includes(extension)) return input.trim();
  return input
    .split(/\n\s*\n/)
    .map((block) => {
      const lines = block.split("\n");
      if (/^(?:WEBVTT|NOTE|STYLE|REGION)\b/.test(lines[0].trim())) return "";
      const timestamp = lines.findIndex((line) => line.includes("-->"));
      if (timestamp < 0) return "";
      return cleanCaptionMarkup(lines.slice(timestamp + 1).join("\n")).trim();
    })
    .filter(Boolean)
    .join("\n")
    .trim();
}
