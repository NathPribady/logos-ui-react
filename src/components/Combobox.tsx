import * as React from "react";
import { cx, flag, mergeRefs, useControllable } from "../utils";
import { useActiveDescendant, useClickOutside, usePosition } from "../hooks";
import { useLocale } from "../locale";
import { OptionList, filterOptions, optionId, type Entry, type SelectOption } from "./_listbox";
import { IconChevronDown, IconX } from "./icons";
import { Portal } from "./Portal";

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "size" | "onSubmit">;

export interface ComboboxProps extends InputProps {
  /** The suggestions. */
  options: SelectOption[];
  /** The selected option's value, or null. */
  value?: string | null;
  /** The option selected to begin with. */
  defaultValue?: string | null;
  /** Called with the option's value when one is chosen, or with null when the field is cleared. */
  onValueChange?: (value: string | null) => void;
  /** The text in the field (controlled). Use with `onInputValueChange` to load options from a server. */
  inputValue?: string;
  /** Called with the text as the person types. */
  onInputValueChange?: (text: string) => void;
  /** Pass false when the options are already filtered (server-side search). */
  filter?: false | ((option: SelectOption, query: string) => boolean);
  /** Accept text that matches no option, as in a search box with suggestions. */
  allowCustomValue?: boolean;
  /** Called on Enter when no suggestion is highlighted (with `allowCustomValue`). */
  onSubmit?: (text: string) => void;
  /** Shows a spinner while suggestions are being fetched. */
  loading?: boolean;
  /** Shown when nothing matches. Defaults to "No results". */
  emptyText?: React.ReactNode;
  /** An icon inside the leading edge, such as a search glass. */
  startIcon?: React.ReactNode;
  /** Height of the field: 32, 40 or 48 px. */
  size?: "sm" | "md" | "lg";
  /** Marks the field as wrong: a red border and aria-invalid. */
  invalid?: boolean;
  /** Show the clear button when there is text. */
  clearable?: boolean;
  /** Submit the selected value with a form under this name. */
  name?: string;
}

/**
 * A text field with a filtered list of suggestions (WAI-ARIA combobox with
 * list autocomplete). Type to narrow, arrow keys to move, Enter to choose,
 * Escape to close. Use it for long lists, and for search boxes that suggest.
 */
export const Combobox = /* @__PURE__ */ React.forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(
  {
    options, value, defaultValue = null, onValueChange, inputValue, onInputValueChange, filter, allowCustomValue, onSubmit, loading, emptyText, startIcon,
    size = "md", invalid, clearable = true, name, disabled, className, style: boxStyle, id: idProp, onKeyDown, onFocus, onBlur, placeholder, ...rest
  },
  ref,
) {
  const { t } = useLocale();
  const [current, setCurrent] = useControllable<string | null>(value, defaultValue, onValueChange);
  const selected = options.find((o) => o.value === current) ?? null;
  const [text, setText] = useControllable<string>(inputValue, selected?.label ?? "", onInputValueChange);
  const [open, setOpen] = React.useState(false);
  // While the field still shows the selected label, list everything rather than only that one option.
  const [dirty, setDirty] = React.useState(false);
  const gen = React.useId();
  const id = idProp ?? gen;
  const listId = `${id}-list`;
  const box = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const nav = useActiveDescendant(list);
  const { style } = usePosition(open, box, list, { matchWidth: true, offset: 4 });
  const isInvalid = invalid || rest["aria-invalid"] === true || rest["aria-invalid"] === "true";

  const entries: Entry[] = React.useMemo(
    () => (filter === false || !dirty ? options.map((o, i) => [o, i] as Entry) : filterOptions(options, text, filter || undefined)),
    [options, text, filter, dirty],
  );

  const close = React.useCallback(() => {
    setOpen(false);
    nav.setActiveId(null);
  }, [nav]);
  useClickOutside(open, [box, list], close);

  // Keep the text in step when the value is changed from outside.
  React.useEffect(() => {
    if (inputValue === undefined && !dirty) setText(selected?.label ?? (allowCustomValue ? text : ""));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  // When suggestions change, highlight the first one so Enter picks it (unless free text is allowed).
  React.useEffect(() => {
    if (!open) return;
    const first = entries.find(([o]) => !o.disabled);
    if (dirty && !allowCustomValue && first) nav.setActiveId(optionId(listId, first[1]));
    else if (nav.activeId && !entries.some(([, i]) => optionId(listId, i) === nav.activeId)) nav.setActiveId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries, open]);

  const pick = (o: SelectOption) => {
    setCurrent(o.value);
    setText(o.label);
    setDirty(false);
    close();
  };
  const clear = () => {
    setCurrent(null);
    setText("");
    setDirty(false);
    input.current?.focus();
  };

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        requestAnimationFrame(() => nav.move(e.key === "ArrowUp" ? "last" : selected ? "selected" : "first"));
      } else nav.move(e.key === "ArrowDown" ? 1 : -1);
    } else if (e.key === "Enter") {
      const el = open ? nav.getActive() : null;
      const entry = el && entries.find(([, i]) => optionId(listId, i) === el.id);
      if (entry) {
        e.preventDefault();
        pick(entry[0]);
      } else if (allowCustomValue) {
        close();
        onSubmit?.(text);
      }
    } else if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        e.stopPropagation();
        close();
      } else if (text && clearable) {
        e.preventDefault();
        clear();
      }
    } else if (open && (e.key === "PageDown" || e.key === "PageUp")) nav.onKeyDown(e);
  };

  return (
    <>
      <div ref={box} className={cx("lg-control lg-combobox", className)} style={boxStyle} data-size={size} data-invalid={flag(isInvalid)} data-disabled={flag(disabled)} onClick={() => input.current?.focus()}>
        {startIcon && <span className="lg-control__icon">{startIcon}</span>}
        <input
          ref={mergeRefs(ref, input)}
          id={id}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open ? nav.activeId ?? undefined : undefined}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          disabled={disabled}
          placeholder={placeholder}
          className="lg-control__input"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setDirty(true);
            setOpen(true);
            if (!allowCustomValue && current !== null && e.target.value === "") setCurrent(null);
          }}
          onClick={() => setOpen(true)}
          onFocus={onFocus}
          onKeyDown={handleKey}
          onBlur={(e) => {
            onBlur?.(e);
            close();
            setDirty(false);
            // Free text is kept; otherwise fall back to the selected option's label.
            if (!allowCustomValue && inputValue === undefined) setText(selected?.label ?? "");
          }}
          {...rest}
          aria-invalid={invalid ? "true" : rest["aria-invalid"]}
        />
        {loading && <span className="lg-spinner lg-combobox__spinner" data-size="sm" aria-hidden="true" />}
        {clearable && text && !disabled && (
          <button type="button" className="lg-control__btn" aria-label={t.clear} tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={clear}>
            <IconX size={14} />
          </button>
        )}
        {!allowCustomValue && (
          <button type="button" className="lg-control__btn" aria-hidden="true" tabIndex={-1} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={() => (setOpen((o) => !o), input.current?.focus())}>
            <IconChevronDown size={16} />
          </button>
        )}
      </div>
      {name && <input type="hidden" name={name} value={current ?? (allowCustomValue ? text : "")} />}
      {open && (allowCustomValue ? entries.length > 0 || loading : true) && (
        <Portal>
          <OptionList
            listRef={list}
            id={listId}
            entries={entries}
            isSelected={(o) => o.value === current}
            activeId={nav.activeId}
            onActive={(oid) => nav.setActiveId(oid)}
            onPick={pick}
            labelledBy={id}
            emptyText={emptyText}
            loading={loading}
            style={style}
          />
        </Portal>
      )}
    </>
  );
});

export interface MultiSelectProps extends Omit<InputProps, "name"> {
  /** The choices. */
  options: SelectOption[];
  /** The chosen values (controlled). */
  value?: string[];
  /** Values chosen to begin with. */
  defaultValue?: string[];
  /** Called with every chosen value when one is added or removed. */
  onValueChange?: (value: string[]) => void;
  /** Let people add values that are not in the list (a tag input). Enter or comma adds the typed text. */
  allowCustomValue?: boolean;
  /** Most values that can be chosen. */
  max?: number;
  /** Shown when nothing matches. Defaults to "No results". */
  emptyText?: React.ReactNode;
  /** Smallest height of the field: 40 or 48 px. It grows as values wrap. */
  size?: "md" | "lg";
  /** Marks the field as wrong: a red border and aria-invalid. */
  invalid?: boolean;
  /** Each chosen value is submitted with a form under this name. */
  name?: string;
}

/**
 * Choose several options, shown as removable chips inside the field. Type to
 * filter; Enter toggles the highlighted option; Backspace in an empty field
 * removes the last chip.
 */
export const MultiSelect = /* @__PURE__ */ React.forwardRef<HTMLInputElement, MultiSelectProps>(function MultiSelect(
  { options, value, defaultValue = [], onValueChange, allowCustomValue, max, emptyText, size = "md", invalid, name, disabled, className, style: boxStyle, id: idProp, placeholder, onKeyDown, onBlur, ...rest },
  ref,
) {
  const { t } = useLocale();
  const [current, set] = useControllable(value, defaultValue, onValueChange);
  const [text, setText] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const gen = React.useId();
  const id = idProp ?? gen;
  const listId = `${id}-list`;
  const box = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const nav = useActiveDescendant(list);
  const { style } = usePosition(open, box, list, { matchWidth: true, offset: 4 });
  const isInvalid = invalid || rest["aria-invalid"] === true || rest["aria-invalid"] === "true";
  const full = max !== undefined && current.length >= max;

  const entries = React.useMemo(() => filterOptions(options, text), [options, text]);
  const labelOf = (v: string) => options.find((o) => o.value === v)?.label ?? v;
  const typed = text.trim();
  const canCreate = !!allowCustomValue && !!typed && !full && !current.includes(typed) && !options.some((o) => o.label.toLowerCase() === typed.toLowerCase());
  const createId = `${listId}-create`;

  const close = React.useCallback(() => {
    setOpen(false);
    nav.setActiveId(null);
  }, [nav]);
  useClickOutside(open, [box, list], close);

  React.useEffect(() => {
    if (!open || !text) return;
    const first = entries.find(([o]) => !o.disabled);
    nav.setActiveId(first ? optionId(listId, first[1]) : canCreate ? createId : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, open]);

  const toggle = (v: string) => {
    if (current.includes(v)) set(current.filter((x) => x !== v));
    else if (!full) set([...current, v]);
    setText("");
  };
  const create = () => {
    if (canCreate) set([...current, typed]);
    setText("");
  };

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        requestAnimationFrame(() => nav.move(e.key === "ArrowUp" ? "last" : "first"));
      } else nav.move(e.key === "ArrowDown" ? 1 : -1);
    } else if (e.key === "Enter" || (allowCustomValue && e.key === ",")) {
      const el = open && e.key === "Enter" ? nav.getActive() : null;
      if (el?.id === createId || (!el && canCreate)) {
        e.preventDefault();
        create();
      } else if (el) {
        e.preventDefault();
        const entry = entries.find(([, i]) => optionId(listId, i) === el.id);
        if (entry) toggle(entry[0].value);
      } else if (e.key === ",") e.preventDefault();
    } else if (e.key === "Backspace" && !text && current.length) {
      set(current.slice(0, -1));
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  };

  return (
    <>
      <div ref={box} className={cx("lg-control lg-multiselect", className)} style={boxStyle} data-size={size} data-invalid={flag(isInvalid)} data-disabled={flag(disabled)} onClick={() => input.current?.focus()}>
        {current.map((v) => (
          <span key={v} className="lg-chip" data-size="sm" data-removable="true">
            <span className="lg-chip__label">{labelOf(v)}</span>
            <button type="button" className="lg-chip__remove" disabled={disabled} aria-label={t.remove(labelOf(v))} onMouseDown={(e) => e.preventDefault()} onClick={() => set(current.filter((x) => x !== v))}>
              <IconX size={12} />
            </button>
          </span>
        ))}
        <input
          ref={mergeRefs(ref, input)}
          id={id}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open ? nav.activeId ?? undefined : undefined}
          autoComplete="off"
          disabled={disabled}
          placeholder={current.length ? undefined : placeholder}
          className="lg-control__input"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
          }}
          onClick={() => setOpen(true)}
          onKeyDown={handleKey}
          onBlur={(e) => {
            onBlur?.(e);
            if (allowCustomValue) create();
            else setText("");
            close();
          }}
          {...rest}
          aria-invalid={invalid ? "true" : rest["aria-invalid"]}
        />
      </div>
      {name && current.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
      <span className="lg-sr-only" role="status">
        {current.length ? t.selectedCount(current.length) : ""}
      </span>
      {open && (entries.length > 0 || canCreate || !allowCustomValue) && (
        <Portal>
          <OptionList
            listRef={list}
            id={listId}
            entries={entries}
            multiple
            isSelected={(o) => current.includes(o.value)}
            activeId={nav.activeId}
            onActive={(oid) => nav.setActiveId(oid)}
            onPick={(o) => toggle(o.value)}
            labelledBy={id}
            emptyText={emptyText}
            style={style}
            footer={
              canCreate ? (
                <div id={createId} role="option" aria-selected={false} className="lg-option" data-active={flag(nav.activeId === createId)} onPointerMove={() => nav.setActiveId(createId)} onMouseDown={(e) => e.preventDefault()} onClick={create}>
                  <span className="lg-option__text">{t.create(typed)}</span>
                </div>
              ) : undefined
            }
          />
        </Portal>
      )}
    </>
  );
});
