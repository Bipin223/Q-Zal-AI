import { useMemo } from "react";
import { formatSource } from "../lib/library/readerFormat";
export default function FormattedSource({ text }) {
  const blocks = useMemo(() => formatSource(text), [text]);
  return (
    <div className="formatted-source">
      {blocks.map((b, i) => {
        if (b.type === "heading") {
          const H = b.level === 2 ? "h2" : "h3";
          return <H key={i}>{b.text}</H>;
        }
        if (b.type === "code")
          return (
            <pre className="reader-code" key={i}>
              <code>{b.text}</code>
            </pre>
          );
        if (b.type === "list" || b.type === "ordered") {
          const List = b.type === "list" ? "ul" : "ol";
          return (
            <List key={i} start={b.start}>
              {b.items.map((t, j) => (
                <li key={j}>
                  {/^[^:]{3,70}:\s/.test(t) ? (
                    <>
                      <strong>{t.slice(0, t.indexOf(":"))}:</strong>
                      {t.slice(t.indexOf(":") + 1)}
                    </>
                  ) : (
                    t
                  )}
                </li>
              ))}
            </List>
          );
        }
        return <p key={i}>{b.text}</p>;
      })}
    </div>
  );
}
