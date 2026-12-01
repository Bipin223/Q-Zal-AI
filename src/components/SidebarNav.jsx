import { useLayoutEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
// The moving surface is separate from links, so hover feedback starts immediately.
export default function SidebarNav({
  items,
  onNavigate,
  collapsed,
  mobileOpen,
  hoverEnabled,
  label = "Workspace navigation",
}) {
  const ref = useRef(null);
  const [box, setBox] = useState(null);
  const { pathname } = useLocation();
  function move(el) {
    if (!hoverEnabled || !el || !ref.current) return;
    const parent = ref.current.getBoundingClientRect(),
      rect = el.getBoundingClientRect();
    setBox({
      x: rect.left - parent.left + ref.current.scrollLeft,
      y: rect.top - parent.top + ref.current.scrollTop,
      width: rect.width,
      height: rect.height,
    });
  }
  function selected() {
    move(ref.current?.querySelector("a.active"));
  }
  useLayoutEffect(() => {
    if (!hoverEnabled) {
      setBox(null);
      return;
    }
    selected();
    const observer = new ResizeObserver(selected);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [pathname, collapsed, mobileOpen, hoverEnabled]);
  return (
    <nav
      ref={ref}
      className={`unified-nav${hoverEnabled ? " sidebar-morph-nav" : ""}`}
      aria-label={label}
      onPointerLeave={selected}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) selected();
      }}
    >
      {hoverEnabled && box && (
        <div
          className="sidebar-highlight"
          aria-hidden="true"
          style={{
            width: box.width,
            height: box.height,
            transform: `translate3d(${box.x}px,${box.y}px,0)`,
          }}
        />
      )}
      {items.map(([label, to, Icon]) => (
        <NavLink
          key={to}
          to={to}
          aria-label={label}
          className={({ isActive }) =>
            isActive ||
            (to === "/dashboard" && ["/documents", "/learn"].includes(pathname))
              ? "active"
              : ""
          }
          onPointerEnter={(e) => move(e.currentTarget)}
          onFocus={(e) => move(e.currentTarget)}
          onClick={onNavigate}
        >
          <Icon aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
