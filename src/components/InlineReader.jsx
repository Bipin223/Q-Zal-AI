import { useEffect, useRef, useState } from "react";
import SpeechReader from "./SpeechReader";
export default function InlineReader({ reader, onClose }) {
  const [shown, setShown] = useState(reader),
    [open, setOpen] = useState(false);
  const panel = useRef(null);
  useEffect(() => {
    let timer, scroll, frame, second;
    if (reader) {
      setShown(reader);
      frame = requestAnimationFrame(() => {
        second = requestAnimationFrame(() => setOpen(true));
      });
      scroll = setTimeout(
        () =>
          panel.current?.scrollIntoView({
            block: "nearest",
            behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
              ? "instant"
              : "smooth",
          }),
        220,
      );
    } else {
      setOpen(false);
      timer = setTimeout(
        () => setShown(null),
        matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 220,
      );
    }
    return () => {
      clearTimeout(timer);
      clearTimeout(scroll);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(second);
    };
  }, [reader]);
  return (
    <div
      ref={panel}
      className={`inline-reader ${open && reader ? "is-open" : ""}`}
      aria-hidden={!open || !reader}
      inert={!open || !reader}
    >
      <div>
        {shown && (
          <SpeechReader
            text={shown.text}
            title={shown.title}
            onClose={onClose}
            autoScroll={false}
            favoriteItem={shown.favorite}
          />
        )}
      </div>
    </div>
  );
}
