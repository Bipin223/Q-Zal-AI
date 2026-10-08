import katex from "katex";
import "katex/dist/katex.min.css";
export default function ChatMath({ text, display = false }) {
  if (text.length > 10000)
    return <span className="chat-math-fallback">{text}</span>;
  try {
    // Only library-generated output is inserted: trust=false disables links/HTML commands.
    const markup = katex.renderToString(text, {
      displayMode: display,
      throwOnError: true,
      trust: false,
      strict: "ignore",
      maxExpand: 300,
      maxSize: 20,
      output: "htmlAndMathml",
    });
    return (
      <span
        className={`chat-math ${display ? "chat-math-display" : ""}`}
        dangerouslySetInnerHTML={{ __html: markup }}
      />
    );
  } catch {
    return (
      <span className="chat-math-fallback" title="Unsupported math expression">
        {text.replace(/\\\$/g, "$")}
      </span>
    );
  }
}
