import { useEffect, useRef } from "react";
import { MoreHorizontal } from "lucide-react";

// A disclosure containing ordinary links/buttons, not an incomplete ARIA menu.
export default function QuickMenu({
  label = "More",
  Icon = MoreHorizontal,
  children,
  className = "",
}) {
  const ref = useRef(null);
  useEffect(() => {
    const outside = (e) => {
      if (e.target.closest?.(".glass-select-menu")) return;
      if (!ref.current?.contains(e.target))
        ref.current?.removeAttribute("open");
    };
    const escape = (e) => {
      if (e.key === "Escape" && ref.current?.open) {
        ref.current.removeAttribute("open");
        ref.current.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  return (
    <details ref={ref} className={`quick-menu ${className}`}>
      <summary aria-label={label} data-hover-activate="false">
        <Icon aria-hidden="true" />
        <span>{label}</span>
      </summary>
      <div
        className="quick-menu-content"
        onClick={(e) => {
          if (e.target.closest("[data-menu-close]")) {
            ref.current.open = false;
            ref.current.querySelector("summary")?.focus();
          }
        }}
        onBlur={(e) => {
          if (e.relatedTarget?.closest?.(".glass-select-menu")) return;
          if (e.relatedTarget && !ref.current.contains(e.relatedTarget))
            ref.current.open = false;
        }}
      >
        {children}
      </div>
    </details>
  );
}
