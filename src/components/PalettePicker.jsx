import { useEffect, useLayoutEffect, useRef, useState, useId } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronsUpDown } from "lucide-react";
import { themes, setPreset } from "../lib/appearance";
export default function PalettePicker({ preset, mode, disabled }) {
  const [open, setOpen] = useState(false),
    [position, setPosition] = useState(null);
  const trigger = useRef(null),
    menu = useRef(null),
    id = useId();
  const selected = themes.find((theme) => theme.id === preset) || themes[0];
  useLayoutEffect(() => {
    if (!open) return;
    function place() {
      const rect = trigger.current.getBoundingClientRect(),
        width = Math.min(280, innerWidth - 32);
      const below = innerHeight - rect.bottom - 16,
        above = rect.top - 16,
        up = below < 280 && above > below,
        maxHeight = Math.max(100, Math.min(340, up ? above : below));
      setPosition({
        left: Math.max(
          16,
          Math.min(rect.right - width, innerWidth - width - 16),
        ),
        width,
        maxHeight,
        ...(up
          ? { bottom: innerHeight - rect.top + 8 }
          : { top: rect.bottom + 8 }),
      });
    }
    place();
    addEventListener("resize", place);
    addEventListener("scroll", place, true);
    return () => {
      removeEventListener("resize", place);
      removeEventListener("scroll", place, true);
    };
  }, [open]);
  useEffect(() => {
    if (!open || !position) return;
    menu.current
      ?.querySelector('[aria-selected="true"]')
      ?.focus({ preventScroll: true });
  }, [open, !!position]);
  useEffect(() => {
    if (!open) return;
    const outside = (event) => {
      if (
        !trigger.current?.contains(event.target) &&
        !menu.current?.contains(event.target)
      )
        setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);
  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  function keys(event) {
    const options = Array.from(
        menu.current.querySelectorAll('[role="option"]'),
      ),
      index = options.indexOf(document.activeElement);
    let next;
    if (event.key === "ArrowDown") next = (index + 1) % options.length;
    if (event.key === "ArrowUp")
      next = (index - 1 + options.length) % options.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = options.length - 1;
    if (next !== undefined) {
      event.preventDefault();
      options[next]?.focus();
    }
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
    if (event.key === "Tab") {
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    }
  }
  return (
    <>
      <button
        ref={trigger}
        type="button"
        className="appearance-pill palette-trigger"
        aria-label={`Theme palette: ${selected.name}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        disabled={disabled}
        data-hover-activate="true"
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (["ArrowDown", "ArrowUp"].includes(event.key)) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span
          className="palette-dot"
          style={{ background: selected.accent?.[mode] || selected[mode][1] }}
          aria-hidden="true"
        />
        <span>{selected.name}</span>
        <ChevronsUpDown aria-hidden="true" />
      </button>
      {open &&
        position &&
        createPortal(
          <div
            ref={menu}
            id={id}
            className="palette-menu"
            role="listbox"
            aria-label="Theme palette"
            style={position}
            onKeyDown={keys}
          >
            {themes.map((theme) => (
              <button
                type="button"
                role="option"
                aria-selected={preset === theme.id}
                aria-label={theme.name}
                tabIndex={preset === theme.id ? 0 : -1}
                data-hover-activate="true"
                key={theme.id}
                onClick={() => {
                  setPreset(theme.id);
                  close();
                }}
              >
                <span
                  className="palette-dot"
                  aria-hidden="true"
                  style={{ background: theme.accent?.[mode] || theme[mode][1] }}
                />
                <span>{theme.name}</span>
                {preset === theme.id && <Check aria-hidden="true" />}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
