// Preserve reading lines instead of flattening a page into a single paragraph.
export function pageText(items) {
  let text = "", previousY = null;
  for (const item of items) {
    if (typeof item.str !== "string") continue;
    const y = item.transform?.[5];
    const newLine = Number.isFinite(y) && previousY !== null && Math.abs(y - previousY) > 3;
    if (newLine && !text.endsWith("\n")) text += "\n";
    else if (text && !/\s$/.test(text)) text += " ";
    text += item.str;
    if (item.hasEOL) text += "\n";
    if (Number.isFinite(y)) previousY = y;
  }
  return text.replace(/[ \t]+\n/g, "\n").trim();
}
export const joinPages = (pages) => pages.map(p => `--- ${p.method === "ocr" ? "OCR " : ""}Page ${p.page} ---\n${p.text}`).join("\n\n");
