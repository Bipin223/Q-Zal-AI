import { useEffect, useState } from "react";
const workspaceRoute =
  /^\/(dashboard|documents|assistant|assessments|mastery|mistakes|settings)(?:[/?#]|$)/;
const safeControls =
  '.shell-toggle, .theme-toggle, .notifications-anchor > .topbar-icon, .notifications-heading .topbar-icon, .topbar-avatar, .study-tabs [role="tab"], .study-add-button, .study-recent button, .study-empty button, .theme-editor-choice label, .theme-option, .default-provider, .model-checker summary, [data-hover-activate="true"]';
export function useHoverMode() {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem("qzal-hover-mode") === "1";
    } catch {
      return false;
    }
  });
  function toggle() {
    setEnabled((current) => {
      const next = !current;
      try {
        localStorage.setItem("qzal-hover-mode", next ? "1" : "0");
      } catch {}
      return next;
    });
  }
  useEffect(() => {
    if (!enabled) return;
    let timer, target, activated;
    const clear = () => {
      clearTimeout(timer);
      target = null;
    };
    function eligible(el) {
      if (
        !el ||
        el.closest("[inert]") ||
        el.matches(
          ':disabled,[aria-disabled="true"],[data-hover-activate="false"]',
        )
      )
        return false;
      if (el.tagName === "A") {
        const url = new URL(el.href, location.href);
        if (
          url.origin !== location.origin ||
          !workspaceRoute.test(url.pathname) ||
          el.hasAttribute("download") ||
          el.target === "_blank"
        )
          return false;
      }
      const radio = el.querySelector('input[type="radio"]');
      if (radio && (radio.checked || radio.matches(":disabled"))) return false;
      if (el.tagName === "SUMMARY" && el.parentElement.open) return false;
      return !["aria-expanded", "aria-selected", "aria-pressed"].some(
        (attr) => el.getAttribute(attr) === "true",
      );
    }
    function move(event) {
      // DOM replacements under a resting pointer must never navigate or activate.
      if (
        event.pointerType !== "mouse" ||
        !(event.target instanceof Element) ||
        (event.movementX === 0 && event.movementY === 0)
      )
        return;
      const el = event.target.closest(`a[href], ${safeControls}`);
      if (el !== activated) activated = null;
      if (!eligible(el)) {
        clear();
        return;
      }
      if (target === el || activated === el) return;
      clear();
      target = el;
      timer = setTimeout(() => {
        if (
          target === el &&
          el.isConnected &&
          eligible(el) &&
          el.matches(":hover") &&
          getComputedStyle(el).visibility !== "hidden"
        ) {
          target = null;
          activated = el;
          el.click();
        }
      }, 100);
    }
    function out(event) {
      if (
        target &&
        event.target instanceof Node &&
        target.contains(event.target) &&
        !(
          event.relatedTarget instanceof Node &&
          target.contains(event.relatedTarget)
        )
      )
        clear();
    }
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerout", out);
    document.addEventListener("pointerdown", clear);
    document.addEventListener("keydown", clear);
    window.addEventListener("blur", clear);
    return () => {
      clear();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerout", out);
      document.removeEventListener("pointerdown", clear);
      document.removeEventListener("keydown", clear);
      window.removeEventListener("blur", clear);
    };
  }, [enabled]);
  return [enabled, toggle];
}
