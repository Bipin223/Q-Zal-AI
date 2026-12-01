import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
export default function RouteMotion() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let animation, observer;
    function reveal() {
      const content = document.querySelector(".unified-content,.auth-shell");
      if (!content || !content.animate) return false;
      animation = content.animate(
        [
          { opacity: 0.55, transform: "translateY(6px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 300, easing: "cubic-bezier(.22,1,.36,1)" },
      );
      observer?.disconnect();
      return true;
    }
    // Lazy views mount after the initial layout effect; preserve their entrance motion.
    if (!reveal()) {
      observer = new MutationObserver(reveal);
      observer.observe(document.getElementById("root"), {
        childList: true,
        subtree: true,
      });
    }
    return () => {
      observer?.disconnect();
      animation?.cancel();
    };
  }, [pathname]);
  return null;
}
