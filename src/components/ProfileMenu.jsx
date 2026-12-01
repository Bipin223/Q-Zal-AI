import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Settings, LogOut, Compass } from "lucide-react";
export default function ProfileMenu({ user, open, onOpenChange }) {
  const anchorRef = useRef(null),
    triggerRef = useRef(null),
    focusRequested = useRef(false);
  useEffect(() => {
    if (!open) return;
    if (focusRequested.current) {
      anchorRef.current
        ?.querySelector('[role="menuitem"]')
        ?.focus({ preventScroll: true });
      focusRequested.current = false;
    }
    const outside = (event) => {
      if (!anchorRef.current?.contains(event.target)) onOpenChange(false);
    };
    const escape = (event) => {
      if (event.key === "Escape") {
        onOpenChange(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open, onOpenChange]);
  function menuKeys(event) {
    const items = Array.from(
      anchorRef.current.querySelectorAll('[role="menuitem"]'),
    );
    const current = items.indexOf(document.activeElement);
    let next;
    if (event.key === "ArrowDown" || event.key === "ArrowRight")
      next = (current + 1) % items.length;
    if (event.key === "ArrowUp" || event.key === "ArrowLeft")
      next = (current - 1 + items.length) % items.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = items.length - 1;
    if (next !== undefined) {
      event.preventDefault();
      items[next]?.focus();
    }
  }
  return (
    <div className="profile-menu-anchor" ref={anchorRef}>
      <button
        ref={triggerRef}
        type="button"
        className={`topbar-avatar ${user?.avatar ? "has-photo" : ""}`}
        aria-label="Open profile menu"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="profile-menu"
        onClick={(event) => {
          focusRequested.current = event.detail === 0;
          onOpenChange(!open);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            focusRequested.current = true;
            onOpenChange(true);
          }
        }}
      >
        {user?.avatar ? (
          <img src={user.avatar} alt="" />
        ) : (
          user?.name?.[0]?.toUpperCase() || "Q"
        )}
      </button>
      {open && (
        <div id="profile-menu" className="profile-popover">
          <div className="profile-menu-info">
            <span>Signed in as</span>
            <b title={user?.name}>{user?.name || "Learner"}</b>
            <p title={user?.email}>
              {user?.role === "local-admin"
                ? "Local admin · testing only"
                : user?.email}
            </p>
          </div>
          <nav
            className="profile-menu-actions"
            role="menu"
            aria-label="Account options"
            onKeyDown={menuKeys}
          >
            <Link
              role="menuitem"
              to="/getting-started"
              data-hover-activate="false"
              onClick={() => onOpenChange(false)}
            >
              <Compass aria-hidden="true" />
              <span>Getting started</span>
            </Link>
            <Link
              role="menuitem"
              to="/settings"
              onClick={() => onOpenChange(false)}
            >
              <Settings aria-hidden="true" />
              <span>Settings</span>
            </Link>
            <Link
              role="menuitem"
              to="/logout"
              onClick={() => onOpenChange(false)}
            >
              <LogOut aria-hidden="true" />
              <span>Log out</span>
            </Link>
          </nav>
        </div>
      )}
    </div>
  );
}
