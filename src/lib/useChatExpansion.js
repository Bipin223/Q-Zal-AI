import { useEffect, useRef } from "react";
export function useChatExpansion(expanded, ref, close) {
  const lastFocus = useRef(null),
    closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    if (!expanded || !ref.current) return;
    const node = ref.current;
    lastFocus.current = document.activeElement;
    const changed = [];
    let branch = node;
    while (branch.parentElement && branch.parentElement !== document.body) {
      for (const sibling of branch.parentElement.children) {
        if (
          sibling !== branch &&
          !sibling.hasAttribute("inert") &&
          !sibling.hasAttribute("data-chat-backdrop")
        ) {
          sibling.inert = true;
          changed.push(sibling);
        }
      }
      branch = branch.parentElement;
    }
    const scroll = node.closest(".unified-scroll"),
      oldOverflow = scroll?.style.overflow;
    if (scroll) scroll.style.overflow = "hidden";
    const controls = () =>
      [
        ...node.querySelectorAll(
          'button,input,textarea,select,a[href],[tabindex="0"]',
        ),
      ].filter((el) => !el.disabled && el.getClientRects().length);
    function keys(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeRef.current();
      } else if (e.key === "Tab") {
        const list = controls(),
          first = list[0],
          last = list.at(-1);
        if (!first) return;
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            !node.contains(document.activeElement))
        ) {
          e.preventDefault();
          last.focus();
        } else if (
          !e.shiftKey &&
          (document.activeElement === last ||
            !node.contains(document.activeElement))
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", keys, true);
    node
      .querySelector('[aria-label="Restore chat size"]')
      ?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", keys, true);
      changed.forEach((el) => (el.inert = false));
      if (scroll) scroll.style.overflow = oldOverflow;
      lastFocus.current?.isConnected &&
        lastFocus.current.focus({ preventScroll: true });
    };
  }, [expanded, ref]);
}
