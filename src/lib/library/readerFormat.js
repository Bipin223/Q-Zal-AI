// Presentation only. Never edits stored extraction, question banks or evidence.
const marker = /^--- (?:OCR )?(?:Page|Slide|Source unit) \d+ ---\s*$/;
const chapter = /^(?:unit|chapter)\s*[-–:]?\s*\d+(?:\s*[.:–-].*)?$/i;
const codeStart =
  /^(?:import\s+[\w.*\s]+;|package\s+[\w.\s]+;|(?:public\s+)?(?:abstract\s+)?class\s+\w+)/;
const shortTitle = (s) =>
  s.length > 2 &&
  s.length < 110 &&
  s.split(/\s+/).length <= 12 &&
  !/[.!?;,:]$/.test(s) &&
  !/[{}=<>]/.test(s);
const titleCase = (s) => {
  const words = s
    .split(/\s+/)
    .filter(
      (w) => !/^(?:a|an|and|or|the|of|to|in|its|for|with|on|vs)$/i.test(w),
    );
  return (
    /^[A-Z]/.test(s) &&
    words.length > 0 &&
    words.filter((w) => /^[A-Z0-9]/.test(w)).length / words.length >= 0.7
  );
};
const fragmentStart =
  /^(?:(?:String|int|long|double|boolean|byte|InetAddress|NetworkInterface|Scanner|Process|BufferedReader)\b.*[=;]|(?:System\.|InetAddress\.|Runtime\.)|(?:if|else|for|while|catch|try)\b.*[({]|[{}]\s*(?:[};]|$))/;
const codeLine = (s) =>
  !s || /[;{}()]|^(?:\.|\/\/|\/\*|\*|"|\+|else\b)/.test(s);
const bullet = (s) =>
  s.match(/^(?:[•●▪◦©¢]|[-*](?=\s))\s*(.+)$/) || s.match(/^e\s+(It[’']s\b.+)$/);
const numbered = (s) => s.match(/^(\d+)[.)]\s+(.+)$/);
// Recover explicit inline labels only in prose. No AI rewriting, raw changes,
// or inferred factual claims. Code is handled before this function is called.
function proseBlocks(text) {
  const bullets = [...text.matchAll(/(?:^|\s)[•●▪◦]\s+/g)];
  const numbers = [...text.matchAll(/(?:^|\s)(\d{1,2})[.)]\s+(?=[A-Z])/g)];
  const sequence =
    numbers.length >= 2 &&
    numbers.every((n, i) => Number(n[1]) === Number(numbers[0][1]) + i);
  const points = bullets.length ? bullets : sequence ? numbers : [];
  if (points.length) {
    const intro = text.slice(0, points[0].index).trim();
    return [
      ...(intro ? proseBlocks(intro) : []),
      {
        type: bullets.length ? "list" : "ordered",
        ...(bullets.length ? {} : { start: Number(numbers[0][1]) }),
        items: points.map((m, i) =>
          text
            .slice(m.index + m[0].length, points[i + 1]?.index ?? text.length)
            .trim(),
        ),
      },
    ];
  }
  const result = [];
  const unit = text.match(/^((?:Unit|Chapter)\s*[-–—:]*\s*\d+)\s+(.+)$/i);
  if (unit && unit[2].includes(":")) {
    result.push({ type: "heading", level: 2, text: unit[1] });
    text = unit[2];
  }
  text = text.replace(
    /(:\s*[-–]?\s*)(\d{1,2}[.)]\s+[A-Z][^:]{0,60}:)/g,
    "$1\n$2",
  );
  // A label must begin at the paragraph start or after sentence punctuation.
  // Lower-case prose, URLs, decimal values and clock times are not headings.
  const labels =
    /(^|[.!?]\s+|\n)((?:\d{1,2}[.)]\s+)?[A-Z][A-Za-z’'-]*(?:\s+(?:[A-Z][A-Za-z’'-]*|of|and|its|the|to|in|for|with|or|features)){0,7}):[ \t]*[-–]?[ \t]*/g;
  let previous = 0,
    pending = null,
    match;
  const emit = (body) => {
    if (pending) {
      const n = pending.match(/^(\d+)[.)]\s+(.+)$/);
      if (n)
        result.push({
          type: "ordered",
          start: Number(n[1]),
          items: [n[2] + ": " + body],
        });
      else {
        result.push({
          type: "heading",
          level: result.length === 0 || (result.length === 1 && unit) ? 2 : 3,
          text: pending,
        });
        if (body) result.push({ type: "paragraph", text: body });
      }
    } else if (body) result.push({ type: "paragraph", text: body });
  };
  while ((match = labels.exec(text))) {
    const boundary = match.index + match[1].length;
    emit(text.slice(previous, boundary).trim());
    pending = match[2];
    previous = labels.lastIndex;
  }
  emit(text.slice(previous).trim());
  return result;
}
export function formatSource(raw = "") {
  const lines = String(raw).replace(/\r\n?/g, "\n").split("\n"),
    blocks = [];
  let paragraph = [];
  const flush = () => {
    if (paragraph.length) blocks.push(...proseBlocks(paragraph.join(" ")));
    paragraph = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const s = lines[i].trim(),
      next = lines[i + 1]?.trim() || "";
    if (marker.test(s)) {
      flush();
      continue;
    }
    if (!s) {
      flush();
      continue;
    }
    if (s.startsWith("```")) {
      flush();
      const code = [];
      while (++i < lines.length && !lines[i].trim().startsWith("```"))
        code.push(lines[i]);
      blocks.push({ type: "code", text: code.join("\n") });
      continue;
    }
    if (codeStart.test(s) || fragmentStart.test(s)) {
      const fragment = !codeStart.test(s);
      flush();
      const code = [];
      let depth = 0,
        opened = false;
      for (; i < lines.length; i++) {
        const line = lines[i],
          t = line.trim();
        if (
          !fragment &&
          code.length &&
          !opened &&
          t &&
          !codeStart.test(t) &&
          !/^(?:\/\/|\/\*|\*|@|public\b|private\b|protected\b|\{)/.test(t)
        ) {
          i--;
          break;
        }
        if (fragment && code.length && !codeLine(t)) {
          i--;
          break;
        }
        if (marker.test(t)) {
          i--;
          break;
        }
        code.push(line);
        // Braces in strings/comments must not terminate a program early.
        const syntax = line.replace(
          /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/.*$/g,
          "",
        );
        depth +=
          (syntax.match(/\{/g) || []).length -
          (syntax.match(/\}/g) || []).length;
        if (syntax.includes("{")) opened = true;
        if (!fragment && opened && depth <= 0) break;
      }
      blocks.push({ type: "code", text: code.join("\n") });
      continue;
    }
    if (chapter.test(s)) {
      flush();
      blocks.push({ type: "heading", level: 2, text: s });
      if (next && shortTitle(next) && !bullet(next) && !numbered(next)) {
        blocks.push({ type: "heading", level: 2, text: next });
        i++;
      }
      continue;
    }
    const md = s.match(/^(#{1,3})\s+(.+)$/);
    const roman = s.match(/^[ivxlcdm]+[.)]\s+(.+)$/i);
    const title =
      shortTitle(s) &&
      !bullet(s) &&
      !numbered(s) &&
      titleCase(s) &&
      (next.length > s.length || !next || blocks.at(-1)?.type === "heading");
    if (md || (roman && shortTitle(roman[1])) || title) {
      flush();
      blocks.push({
        type: "heading",
        level: md ? Math.max(2, md[1].length) : blocks.length ? 3 : 2,
        text: md ? md[2] : s,
      });
      continue;
    }
    const b = bullet(s),
      n = numbered(s);
    if (b || n) {
      flush();
      const type = b ? "list" : "ordered",
        value = b ? b[1] : n[2];
      let last = blocks.at(-1);
      if (last?.type !== type) {
        last = { type, items: [], ...(n ? { start: Number(n[1]) } : {}) };
        blocks.push(last);
      }
      last.items.push(value);
      continue;
    }
    // Indented continuation of a list item; otherwise retain as a paragraph.
    if (
      /^\s{2,}/.test(lines[i]) &&
      ["list", "ordered"].includes(blocks.at(-1)?.type) &&
      lines[i - 1]?.trim()
    ) {
      const items = blocks.at(-1).items;
      items[items.length - 1] += " " + s;
    } else paragraph.push(s);
  }
  flush();
  return blocks;
}
