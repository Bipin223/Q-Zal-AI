import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

// One shared geometry function keeps measurement and dragging exactly aligned.
const thumbSize = (height, visible, total) =>
  Math.min(
    height,
    Math.max(24, Math.min(56, (height * visible) / Math.max(1, total))),
  );
// Keeps native wheel/touch/keyboard scrolling; only its visual chrome is replaced.
export default function FloatingScrollArea({
  children,
  className = "",
  viewportClassName = "",
  viewportRef,
  label = "Scroll position",
  viewportLabel = "Scrollable content",
  viewportRole = "region",
}) {
  const viewport = useRef(null),
    content = useRef(null),
    track = useRef(null),
    drag = useRef(null),
    frame = useRef(null),
    timer = useRef(null);
  const id = useId();
  const [geometry, setGeometry] = useState({
    height: 0,
    thumb: 0,
    offset: 0,
    percent: 0,
    overflow: false,
  });
  const [active, setActive] = useState(false),
    [dragging, setDragging] = useState(false);
  function measure() {
    const v = viewport.current,
      t = track.current;
    if (!v) return;
    const height = t?.clientHeight || Math.max(0, v.clientHeight - 16),
      max = Math.max(0, v.scrollHeight - v.clientHeight),
      thumb = thumbSize(height, v.clientHeight, v.scrollHeight),
      percent = max ? Math.max(0, Math.min(1, v.scrollTop / max)) : 0;
    setGeometry({
      height,
      thumb,
      offset: (height - thumb) * percent,
      percent: Math.round(percent * 100),
      overflow: max > 1,
    });
  }
  function reveal() {
    setActive(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setActive(false), 800);
  }
  function scroll() {
    reveal();
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(measure);
  }
  useEffect(() => {
    const resize = new ResizeObserver(measure);
    resize.observe(viewport.current);
    resize.observe(content.current);
    measure();
    return () => {
      resize.disconnect();
      clearTimeout(timer.current);
      cancelAnimationFrame(frame.current);
    };
  }, []);
  // The track appears after first measurement; measure again using its exact size.
  useLayoutEffect(() => {
    if (geometry.overflow) measure();
  }, [geometry.overflow]);
  function down(e) {
    if (e.button !== 0) return;
    e.preventDefault();
    const v = viewport.current,
      t = track.current;
    const box = t.getBoundingClientRect(),
      height = t.clientHeight,
      max = v.scrollHeight - v.clientHeight,
      thumb = thumbSize(height, v.clientHeight, v.scrollHeight),
      offset = ((height - thumb) * v.scrollTop) / max;
    if (max <= 0 || height <= 0) return;
    const y = e.clientY - box.top;
    const onThumb = y >= offset && y <= offset + thumb;
    if (!onThumb)
      v.scrollTop =
        Math.max(
          0,
          Math.min(1, (y - thumb / 2) / Math.max(1, height - thumb)),
        ) * max;
    drag.current = {
      y: e.clientY,
      top: v.scrollTop,
      max,
      travel: Math.max(1, height - thumb),
    };
    setDragging(true);
    reveal();
    e.currentTarget.focus({ preventScroll: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    measure();
  }
  function move(e) {
    if (!drag.current) return;
    viewport.current.scrollTop = Math.max(
      0,
      Math.min(
        drag.current.max,
        drag.current.top +
          ((e.clientY - drag.current.y) * drag.current.max) /
            drag.current.travel,
      ),
    );
    measure();
  }
  function end() {
    drag.current = null;
    setDragging(false);
    reveal();
  }
  function keys(e) {
    const v = viewport.current;
    const distance = {
      ArrowDown: 48,
      ArrowUp: -48,
      PageDown: v.clientHeight * 0.85,
      PageUp: -v.clientHeight * 0.85,
    };
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      v.scrollTop = e.key === "Home" ? 0 : v.scrollHeight;
    } else if (e.key in distance) {
      e.preventDefault();
      v.scrollTop += distance[e.key];
    } else return;
    reveal();
    measure();
  }
  return (
    <div
      className={`floating-scroll-area ${className}${active ? " scroll-active" : ""}${dragging ? " scroll-dragging" : ""}`}
    >
      <div
        id={id}
        ref={(node) => {
          viewport.current = node;
          if (viewportRef) viewportRef.current = node;
        }}
        className={`floating-scroll-viewport ${viewportClassName}`}
        onScroll={scroll}
        role={viewportRole}
        aria-label={viewportLabel}
        tabIndex={0}
      >
        <div className="floating-scroll-content" ref={content}>
          {children}
        </div>
      </div>
      {geometry.overflow && (
        <div
          ref={track}
          className="floating-scroll-track"
          role="scrollbar"
          aria-label={label}
          aria-controls={id}
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={geometry.percent}
          tabIndex={0}
          data-hover-activate="false"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onLostPointerCapture={() => {
            drag.current = null;
            setDragging(false);
          }}
          onKeyDown={keys}
        >
          <span
            className="floating-scroll-thumb"
            style={{
              height: geometry.thumb,
              transform: `translate3d(0, ${geometry.offset}px, 0)`,
            }}
          />
        </div>
      )}
    </div>
  );
}
