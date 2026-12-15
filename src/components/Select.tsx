import * as React from "react";
import { cx, flag, mergeRefs, useControllable } from "../utils";
import { useActiveDescendant, useClickOutside, usePosition, useTypeahead } from "../hooks";
import { useLocale } from "../locale";
import { OptionList, optionId, type Entry, type SelectOption } from "./_listbox";
import { IconChevronsUpDown } from "./icons";
import { Portal } from "./Portal";

export type { SelectOption } from "./_listbox";

export interface SelectProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "onChange"> {
  /** The choices. */
  options: SelectOption[];
  /** Value of the selected option (controlled). */
  value?: string;
  /** The option selected to begin with. */
  defaultValue?: string;
  /** Called with the option's value when one is chosen. */
  onValueChange?: (value: string) => void;
  /** Shown while nothing is selected. */
  placeholder?: string;
  /** Height of the button: 32, 40 or 48 px. */
  size?: "sm" | "md" | "lg";
  /** Marks the button as wrong: a red border and aria-invalid. */
  invalid?: boolean;
  /** Submit the value with a form under this name. */
  name?: string;
}

/**
 * A custom-drawn single select for options that need icons, descriptions or
 * groups (WAI-ARIA select-only combobox). Arrow keys, Home/End and typing
 * work as in a native select. For plain lists, <NativeSelect> is lighter and
 * uses the platform picker on phones.
 */
export const Select = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, SelectProps>(function Select(
  { options, value, defaultValue, onValueChange, placeholder, size = "md", invalid, name, disabled, className, id: idProp, onKeyDown, onBlur, ...rest },
  ref,
) {
  const { t } = useLocale();
  const [current, set] = useControllable(value, defaultValue ?? "", onValueChange);
  const [open, setOpen] = React.useState(false);
  const gen = React.useId();
  const id = idProp ?? gen;
  const listId = `${id}-list`;
  const trigger = React.useRef<HTMLButtonElement>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const nav = useActiveDescendant(list);
  const { style } = usePosition(open, trigger, list, { matchWidth: true, offset: 4 });
  const entries = React.useMemo(() => options.map((o, i) => [o, i] as Entry), [options]);
  const selected = options.find((o) => o.value === current);
  const isInvalid = invalid || rest["aria-invalid"] === true || rest["aria-invalid"] === "true";

  const close = React.useCallback(() => setOpen(false), []);
  useClickOutside(open, [trigger, list], close);

  // Highlight the selected option (or the first) whenever the list opens.
  React.useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => nav.move("selected"));
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const pick = (o: SelectOption) => {
    set(o.value);
    close();
  };
  const pickActive = () => {
    const el = nav.getActive();
    const entry = el && entries.find(([, i]) => optionId(listId, i) === el.id);
    if (entry) pick(entry[0]);
    else close();
  };
  const typeahead = useTypeahead((text) => {
    const hit = entries.find(([o]) => !o.disabled && o.label.toLowerCase().startsWith(text));
    if (!hit) return;
    if (open) nav.setActive(document.getElementById(optionId(listId, hit[1])));
    else set(hit[0].value);
  });

  const handleKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || disabled) return;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " ", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        setOpen(true);
      } else typeahead(e);
      return;
    }
    if (nav.onKeyDown(e)) return;
    if (e.key === "Home") (e.preventDefault(), nav.move("first"));
    else if (e.key === "End") (e.preventDefault(), nav.move("last"));
    else if (e.key === "Enter" || e.key === " ") (e.preventDefault(), pickActive());
    else if (e.key === "Escape") (e.preventDefault(), e.stopPropagation(), close());
    else if (e.key === "Tab") pickActive();
    else typeahead(e);
  };

  return (
    <>
      <button
        ref={mergeRefs(ref, trigger)}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? nav.activeId ?? undefined : undefined}
        disabled={disabled}
        className={cx("lg-control lg-select-trigger", className)}
        data-size={size}
        data-invalid={flag(isInvalid)}
        data-disabled={flag(disabled)}
        data-placeholder={flag(!selected)}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={handleKey}
        onBlur={(e) => {
          onBlur?.(e);
          close();
        }}
        {...rest}
        aria-invalid={invalid ? "true" : rest["aria-invalid"]}
      >
        {selected?.icon && <span className="lg-option__icon">{selected.icon}</span>}
        <span className="lg-select-trigger__value">{selected ? selected.label : placeholder ?? t.select}</span>
        <IconChevronsUpDown size={16} className="lg-select-trigger__icon" />
      </button>
      {name && <input type="hidden" name={name} value={current} />}
      {open && (
        <Portal>
          <OptionList listRef={list} id={listId} entries={entries} isSelected={(o) => o.value === current} activeId={nav.activeId} onActive={(oid) => nav.setActiveId(oid)} onPick={pick} labelledBy={id} style={style} />
        </Portal>
      )}
    </>
  );
});
