import {
  Children,
  isValidElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, GraduationCap } from "lucide-react";
const textOf = (node) =>
  Children.toArray(node)
    .map((part) =>
      isValidElement(part) ? textOf(part.props.children) : String(part),
    )
    .join("");
function optionsOf(children, inheritedDisabled = false) {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement(child)) return [];
    if (child.type === "option")
      return [
        {
          value: String(child.props.value ?? textOf(child.props.children)),
          label: textOf(child.props.children),
          disabled: inheritedDisabled || Boolean(child.props.disabled),
        },
      ];
    return optionsOf(
      child.props.children,
      inheritedDisabled || Boolean(child.props.disabled),
    );
  });
}
// A real native form control is retained for FormData/required validation. Only
// its browser-owned presentation is replaced; selection never triggers generation.
export default function GlassSelect({
  children,
  value,
  defaultValue,
  onChange,
  disabled = false,
  className = "",
  cardLayout = false,
  ...props
}) {
  const cards = cardLayout || /semester/i.test(props["aria-label"] || "");
  const options = optionsOf(children);
  const [internal, setInternal] = useState(() =>
    String(defaultValue ?? options[0]?.value ?? ""),
  );
  const selectedValue =
    value !== undefined
      ? String(value)
      : options.some((o) => o.value === internal)
        ? internal
        : (options[0]?.value ?? "");
  const selected = options.find((o) => o.value === selectedValue);
  const [open, setOpen] = useState(false),
    [active, setActive] = useState(-1),
    [position, setPosition] = useState(null),
    [label, setLabel] = useState(""),
    [invalid, setInvalid] = useState(false);
  const root = useRef(null),
    trigger = useRef(null),
    native = useRef(null),
    menu = useRef(null),
    buffer = useRef({ text: "", at: 0 });
  const uid = useId(),
    id = `glass-options-${uid}`,
    triggerId = props.id || `glass-trigger-${uid}`;
  const enabled = options
    .map((o, i) => (o.disabled ? -1 : i))
    .filter((i) => i >= 0);
  useLayoutEffect(() => {
    const enclosing = root.current?.closest("label");
    if (!enclosing || enclosing.htmlFor) return;
    enclosing.htmlFor = triggerId;
    return () => {
      if (enclosing.htmlFor === triggerId) enclosing.removeAttribute("for");
    };
  }, [triggerId]);
  useLayoutEffect(() => {
    if (props["aria-label"] || props["aria-labelledby"]) return;
    const enclosing = root.current?.closest("label");
    const external = props.id
      ? Array.from(document.querySelectorAll("label")).find(
          (el) => el.htmlFor === props.id,
        )
      : null;
    const sibling =
      root.current?.parentElement?.querySelector(":scope > label");
    const copy = (external || enclosing || sibling)?.cloneNode(true);
    copy
      ?.querySelectorAll("button,select,input,.glass-select")
      .forEach((el) => el.remove());
    setLabel(copy?.textContent?.trim() || "Choose option");
  }, [props.id, props["aria-label"], props["aria-labelledby"], children]);
  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);
  useLayoutEffect(() => {
    if (!open) return;
    function place() {
      if (!trigger.current?.getClientRects().length) {
        setOpen(false);
        return;
      }
      const rect = trigger.current.getBoundingClientRect(),
        width = Math.min(
          Math.max(rect.width, cards ? 340 : 220),
          innerWidth - 24,
        );
      const below = innerHeight - rect.bottom - 16,
        above = rect.top - 16;
      const expected = cards ? 240 : Math.min(312, options.length * 42 + 16),
        up = below < expected && above > below;
      const maxHeight = Math.max(48, Math.min(312, up ? above : below));
      setPosition({
        width,
        maxHeight,
        left: Math.max(12, Math.min(rect.left, innerWidth - width - 12)),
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
  }, [open, options.length]);
  useEffect(() => {
    if (!open) return;
    const outside = (event) => {
      if (
        !root.current?.contains(event.target) &&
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
    if (open && position)
      menu.current
        ?.querySelector(`[data-option-index="${active}"]`)
        ?.scrollIntoView({ block: "nearest" });
  }, [open, active, position]);
  function show(index) {
    if (disabled || !enabled.length) return;
    const selectedIndex = options.findIndex(
      (o) => o.value === selectedValue && !o.disabled,
    );
    setActive(index ?? (selectedIndex >= 0 ? selectedIndex : enabled[0]));
    setOpen(true);
  }
  function choose(index) {
    const option = options[index];
    if (disabled || !option || option.disabled) return;
    if (value === undefined) setInternal(option.value);
    native.current.value = option.value;
    setInvalid(false);
    setOpen(false);
    onChange?.({
      type: "change",
      target: native.current,
      currentTarget: native.current,
      preventDefault() {},
      stopPropagation() {},
    });
    trigger.current?.focus({ preventScroll: true });
  }
  function keys(event) {
    const key = event.key;
    if (key === "Tab") {
      setOpen(false);
      return;
    }
    if (key === "Escape") {
      if (open) {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
      }
      return;
    }
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      if (open) choose(active);
      else show();
      return;
    }
    if (
      [
        "ArrowDown",
        "ArrowUp",
        "Home",
        "End",
        ...(cards ? ["ArrowLeft", "ArrowRight"] : []),
      ].includes(key)
    ) {
      event.preventDefault();
      if (!open) {
        show(
          key === "End"
            ? enabled.at(-1)
            : key === "Home"
              ? enabled[0]
              : undefined,
        );
        return;
      }
      let next =
        key === "Home"
          ? enabled[0]
          : key === "End"
            ? enabled.at(-1)
            : enabled[
                (enabled.indexOf(active) +
                  (cards
                    ? key === "ArrowDown"
                      ? 4
                      : key === "ArrowUp"
                        ? -4
                        : key === "ArrowRight"
                          ? 1
                          : -1
                    : key === "ArrowDown"
                      ? 1
                      : -1) +
                  enabled.length) %
                  enabled.length
              ];
      if (next !== undefined) setActive(next);
      return;
    }
    if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now();
      buffer.current = {
        text: now - buffer.current.at < 750 ? buffer.current.text + key : key,
        at: now,
      };
      const found = options.findIndex(
        (o) =>
          !o.disabled &&
          o.label.toLowerCase().startsWith(buffer.current.text.toLowerCase()),
      );
      if (found >= 0) {
        event.preventDefault();
        show(found);
      }
    }
  }
  return (
    <span ref={root} className={`glass-select ${className}`}>
      <select
        {...props}
        id={props.id ? `${props.id}-native` : undefined}
        className="glass-select-native"
        aria-label={undefined}
        aria-labelledby={undefined}
        aria-hidden="true"
        tabIndex={-1}
        hidden
        ref={native}
        value={selectedValue}
        disabled={disabled}
        onChange={(event) => {
          if (value === undefined) setInternal(event.target.value);
          setInvalid(false);
          onChange?.(event);
        }}
        onInvalid={(event) => {
          event.preventDefault();
          setInvalid(true);
          trigger.current?.focus();
          show();
        }}
      >
        {children}
      </select>
      <button
        ref={trigger}
        id={triggerId}
        type="button"
        className={`glass-select-trigger ${open ? "is-open" : ""}${cards ? " card-select-trigger" : ""}`}
        role="combobox"
        aria-label={
          props["aria-label"] || (props["aria-labelledby"] ? undefined : label)
        }
        aria-labelledby={props["aria-labelledby"]}
        aria-describedby={props["aria-describedby"]}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open && position ? id : undefined}
        aria-activedescendant={
          open && position && active >= 0 ? `${id}-${active}` : undefined
        }
        aria-required={props.required || undefined}
        aria-invalid={invalid || props["aria-invalid"] || undefined}
        disabled={disabled}
        data-hover-activate={props["data-hover-activate"] ?? "true"}
        title={props.title || selected?.label}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={keys}
      >
        {cards && <GraduationCap aria-hidden="true" />}
        <span>
          {selected?.label || options[0]?.label || "Choose an option"}
        </span>
        <ChevronDown aria-hidden="true" />
      </button>
      {open &&
        position &&
        createPortal(
          <div
            ref={menu}
            id={id}
            className={`glass-select-menu${cards ? " glass-card-menu" : ""}`}
            role="listbox"
            aria-label={props["aria-label"] || label || "Options"}
            style={position}
          >
            {options.map((option, index) => (
              <button
                key={`${index}:${option.value}`}
                id={`${id}-${index}`}
                type="button"
                role="option"
                tabIndex={-1}
                className={index === active ? "is-active" : ""}
                aria-selected={option.value === selectedValue}
                aria-disabled={option.disabled || undefined}
                disabled={option.disabled}
                data-option-index={index}
                data-hover-activate="false"
                onPointerMove={() => !option.disabled && setActive(index)}
                onClick={(event) => {
                  event.stopPropagation();
                  choose(index);
                }}
              >
                {cards && <GraduationCap aria-hidden="true" />}
                <span>{option.label}</span>
                {option.value === selectedValue && <Check aria-hidden="true" />}
              </button>
            ))}
            {!options.length && (
              <span className="glass-select-empty">No options available</span>
            )}
          </div>,
          root.current?.closest("dialog[open]") || document.body,
        )}
    </span>
  );
}
