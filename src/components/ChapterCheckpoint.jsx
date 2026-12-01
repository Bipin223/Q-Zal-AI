import { useEffect, useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { readChapters, setChapter } from "../lib/library/chapterProgress";
import { useReading } from "./ReadingProgress";
export function useChapters() {
  const [chapters, setChapters] = useState(readChapters);
  useEffect(() => {
    const refresh = () => setChapters(readChapters());
    const events = [
      "qzal-chapters-changed",
      "storage",
      "qzal-learning-changed",
    ];
    events.forEach((e) => window.addEventListener(e, refresh));
    return () => events.forEach((e) => window.removeEventListener(e, refresh));
  }, []);
  return chapters;
}
export default function ChapterCheckpoint({ subject, unit }) {
  const { id } = useReading(),
    chapters = useChapters(),
    [error, setError] = useState("");
  const done = chapters.some(
    (p) => p.learnerId === id && p.subject === subject && p.unit === unit,
  );
  return (
    <div className="chapter-checkpoint">
      <button
        className="btn btn-outline"
        data-hover-activate="false"
        onClick={() => {
          try {
            setChapter(id, subject, unit, !done);
            setError("");
          } catch (e) {
            setError(e.message);
          }
        }}
      >
        {done ? <RotateCcw /> : <CheckCircle2 />}
        {done ? "Undo studied" : "Mark studied"}
      </button>
      <details>
        <summary>Checkpoint info</summary>
        <small>
          {done
            ? "Study checkpoint saved. Assessment evidence is separate."
            : "Only mark this after studying the whole chapter—not just opening this file."}
        </small>
      </details>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
