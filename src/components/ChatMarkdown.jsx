import ChatMath from "./ChatMath";
import { Fragment } from "react";

// Never interpret provider HTML. Math uses KaTeX-generated markup with trust=false.
function inline(text, depth = 0) {
  if (depth > 5) return text;
  const pieces = [],
    pattern =
      /\\([\\`*_~\[\]$])|(`+)([^`]+?)\2|\*\*([\s\S]+?)\*\*|__([\s\S]+?)__|~~([^~]+?)~~|\*([^*\n]+?)\*|_([^_\n]+?)_|\[([^\]\n]+)\]\(([^\s)]+)\)|\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]|\$\$([\s\S]+?)\$\$|\$(?![\s$])((?:\\.|[^$\\\n])+?)\$(?!\d)/g;
  let match,
    last = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) pieces.push(text.slice(last, match.index));
    const key = match.index;
    if (match[1]) {
      if (
        match[1] === "$" &&
        /^(?:\s+\\\$)?\d[\d,.]*\$(?!\w)/.test(text.slice(pattern.lastIndex))
      ) {
        const currency = text
          .slice(pattern.lastIndex)
          .match(/^(?:\s+\\\$)?(\d[\d,.]*)\$(?!\w)/);
        pieces.push("$" + currency[1]);
        pattern.lastIndex += currency[0].length;
      } else pieces.push(match[1]);
    } else if (match[3]) pieces.push(<code key={key}>{match[3]}</code>);
    else if (match[4] || match[5])
      pieces.push(
        <strong key={key}>
          {inline((match[4] || match[5]).trim(), depth + 1)}
        </strong>,
      );
    else if (match[6])
      pieces.push(<del key={key}>{inline(match[6], depth + 1)}</del>);
    else if (match[7] || match[8])
      pieces.push(<em key={key}>{inline(match[7] || match[8], depth + 1)}</em>);
    else if (match[11] || match[12] || match[13] || match[14]) {
      const value = match[11] || match[12] || match[13] || match[14];
      if (match[14] && /\s$/.test(value)) pieces.push(match[0]);
      else
        pieces.push(
          <ChatMath
            key={key}
            text={value}
            display={Boolean(match[12] || match[13])}
          />,
        );
    } else {
      let safe = false;
      try {
        safe = ["https:", "http:", "mailto:"].includes(
          new URL(match[10]).protocol,
        );
      } catch {}
      pieces.push(
        safe ? (
          <a
            key={key}
            href={match[10]}
            target="_blank"
            rel="noopener noreferrer"
            data-hover-activate="false"
          >
            {inline(match[9], depth + 1)}
          </a>
        ) : (
          <Fragment key={key}>{match[9]}</Fragment>
        ),
      );
    }
    last = pattern.lastIndex;
  }
  if (last < text.length) pieces.push(text.slice(last));
  return pieces;
}
const listItem = (line) => line.match(/^\s*(?:([-+*])|(\d+)[.)])\s+(.+)$/);
const special = (line) =>
  /^\s*(?:`{3,}|~{3,}|#{1,6}\s|>\s?|(?:[-*_]\s*){3,}$)/.test(line) ||
  listItem(line) ||
  /^\s*(?:\$\$|\\\[)/.test(line);
export default function ChatMarkdown({ text = "" }) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n"),
    nodes = [];
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const key = i,
      fence = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
    if (fence) {
      const code = [],
        language = fence[2]
          .trim()
          .split(/\s/)[0]
          .replace(/[^\w+-]/g, "")
          .slice(0, 30);
      i++;
      const close = new RegExp(`^\\s*${fence[1][0]}{${fence[1].length},}\\s*$`);
      while (i < lines.length && !close.test(lines[i])) code.push(lines[i++]);
      if (i < lines.length) i++;
      nodes.push(
        <div className="chat-code-block" key={key}>
          {language && <span className="chat-code-language">{language}</span>}
          <pre
            tabIndex={0}
            aria-label={language ? `${language} code` : "Code block"}
          >
            <code>{code.join("\n")}</code>
          </pre>
        </div>,
      );
      continue;
    }
    const mathStart = line.match(/^\s*(\$\$|\\\[)(.*)$/);
    if (mathStart) {
      const close = mathStart[1] === "$$" ? "$$" : "\\]";
      let value = mathStart[2],
        j = i,
        position = value.indexOf(close);
      while (position < 0 && j + 1 < lines.length) {
        value += "\n" + lines[++j];
        position = value.indexOf(close);
      }
      if (position >= 0) {
        nodes.push(
          <ChatMath key={key} text={value.slice(0, position).trim()} display />,
        );
        const tail = value.slice(position + close.length).trim();
        if (tail) nodes.push(<p key={`${key}-tail`}>{inline(tail)}</p>);
        i = j + 1;
        continue;
      }
    }
    const heading = line.match(/^\s*(#{1,6})\s+(.+?)(?:\s+#+)?$/);
    if (heading) {
      const Heading = `h${Math.min(6, heading[1].length + 2)}`;
      nodes.push(<Heading key={key}>{inline(heading[2])}</Heading>);
      i++;
      continue;
    }
    if (/^\s*(?:[-*_]\s*){3,}$/.test(line)) {
      nodes.push(<hr key={key} />);
      i++;
      continue;
    }
    if (/^\s*>/.test(line)) {
      const quote = [];
      while (i < lines.length && /^\s*>/.test(lines[i]))
        quote.push(lines[i++].replace(/^\s*>\s?/, ""));
      nodes.push(<blockquote key={key}>{inline(quote.join("\n"))}</blockquote>);
      continue;
    }
    const item = listItem(line);
    if (item) {
      const ordered = Boolean(item[2]),
        items = [];
      while (i < lines.length) {
        const next = listItem(lines[i]);
        if (!next || Boolean(next[2]) !== ordered) break;
        let value = next[3];
        i++;
        while (
          i < lines.length &&
          /^\s{2,}\S/.test(lines[i]) &&
          !special(lines[i])
        )
          value += `\n${lines[i++].trim()}`;
        items.push(<li key={items.length}>{inline(value)}</li>);
      }
      nodes.push(
        ordered ? (
          <ol key={key} start={Number(item[2])}>
            {items}
          </ol>
        ) : (
          <ul key={key}>{items}</ul>
        ),
      );
      continue;
    }
    const paragraph = [line];
    i++;
    while (i < lines.length && lines[i].trim() && !special(lines[i]))
      paragraph.push(lines[i++]);
    nodes.push(<p key={key}>{inline(paragraph.join("\n"))}</p>);
  }
  return <div className="chat-markdown">{nodes}</div>;
}
