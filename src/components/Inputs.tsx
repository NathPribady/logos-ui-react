import * as React from "react";
import { clamp, cx, flag, mergeRefs, useControllable } from "../utils";
import { useLocale } from "../locale";
import { IconEye, IconEyeOff, IconFile, IconMinus, IconPlus, IconSearch, IconStar, IconUpload, IconX } from "./icons";

/** Attributes go to the inner <input>; `className` and `style` go to the box around it. */
type BaseInput = Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type">;
const invalidOf = (invalid: boolean | undefined, rest: { "aria-invalid"?: unknown }) => invalid || rest["aria-invalid"] === true || rest["aria-invalid"] === "true";

export interface SearchInputProps extends Omit<BaseInput, "value" | "defaultValue" | "onChange"> {
  /** The text in the field (controlled). */
  value?: string;
  /** Text to begin with. */
  defaultValue?: string;
  /** Called with the text as it changes, including when it is cleared. */
  onValueChange?: (value: string) => void;
  /** Called when Enter is pressed. */
  onSearch?: (value: string) => void;
  /** Height of the field: 32, 40 or 48 px. */
  size?: "sm" | "md" | "lg";
  /** Replaces the search icon with a spinner while results load. */
  loading?: boolean;
  /** Marks the field as wrong: a red border and aria-invalid. */
  invalid?: boolean;
  /** Content at the trailing edge, such as a shortcut hint. */
  endSlot?: React.ReactNode;
}

/**
 * A search field with an icon and a clear button. Put it in a
 * <form role="search"> (or a <search> element) with a submit button for the
 * full pattern; give it an aria-label or a <Field> label.
 */
export const SearchInput = /* @__PURE__ */ React.forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  { value, defaultValue = "", onValueChange, onSearch, size = "md", loading, invalid, endSlot, disabled, className, style, onKeyDown, ...rest },
  ref,
) {
  const { t } = useLocale();
  const [v, set] = useControllable(value, defaultValue, onValueChange);
  const input = React.useRef<HTMLInputElement>(null);
  return (
    <div className={cx("lg-control lg-search", className)} style={style} data-size={size} data-invalid={flag(invalidOf(invalid, rest))} data-disabled={flag(disabled)} onClick={() => input.current?.focus()}>
      <span className="lg-control__icon">{loading ? <span className="lg-spinner" data-size="sm" /> : <IconSearch size={size === "lg" ? 20 : 16} />}</span>
      <input
        ref={mergeRefs(ref, input)}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        disabled={disabled}
        className="lg-control__input"
        value={v}
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.key === "Enter") onSearch?.(v);
          else if (e.key === "Escape" && v) {
            e.preventDefault();
            set("");
          }
        }}
        {...rest}
        aria-invalid={invalid ? "true" : rest["aria-invalid"]}
      />
      {v && !disabled && (
        <button
          type="button"
          className="lg-control__btn"
          aria-label={t.clear}
          onClick={() => {
            set("");
            input.current?.focus();
          }}
        >
          <IconX size={14} />
        </button>
      )}
      {endSlot}
    </div>
  );
});

export interface PasswordInputProps extends BaseInput {
  /** Height of the field: 32, 40 or 48 px. */
  size?: "sm" | "md" | "lg";
  /** Marks the field as wrong: a red border and aria-invalid. */
  invalid?: boolean;
}

/** A password field with a show/hide button, so people can check what they typed (WCAG 3.3.8 allows paste and managers too). */
export const PasswordInput = /* @__PURE__ */ React.forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput({ size = "md", invalid, disabled, className, style, ...rest }, ref) {
  const { t } = useLocale();
  const [show, setShow] = React.useState(false);
  return (
    <div className={cx("lg-control", className)} style={style} data-size={size} data-invalid={flag(invalidOf(invalid, rest))} data-disabled={flag(disabled)}>
      <input ref={ref} type={show ? "text" : "password"} autoComplete="current-password" disabled={disabled} className="lg-control__input" {...rest} aria-invalid={invalid ? "true" : rest["aria-invalid"]} />
      <button type="button" className="lg-control__btn" aria-label={show ? t.hidePassword : t.showPassword} aria-pressed={show} disabled={disabled} onClick={() => setShow((s) => !s)}>
        {show ? <IconEyeOff size={16} /> : <IconEye size={16} />}
      </button>
    </div>
  );
});

export interface NumberInputProps extends Omit<BaseInput, "value" | "defaultValue" | "onChange" | "min" | "max" | "step"> {
  /** The number, or null while the field is empty (controlled). */
  value?: number | null;
  /** The number to begin with. */
  defaultValue?: number | null;
  /** Called with the number, or with null when the field is emptied. */
  onValueChange?: (value: number | null) => void;
  /** Smallest value allowed. */
  min?: number;
  /** Largest value allowed. */
  max?: number;
  /** How much the buttons and arrow keys add or take away. Its decimals set the precision. */
  step?: number;
  /** Height of the field: 32, 40 or 48 px. */
  size?: "sm" | "md" | "lg";
  /** Marks the field as wrong: a red border and aria-invalid. */
  invalid?: boolean;
  /** Format the number for display when the field is not being edited, e.g. as currency. */
  valueFormat?: (value: number) => string;
}

/**
 * A number field with − and + buttons. Arrow keys step, PageUp/PageDown step
 * by ten, Home/End jump to the limits. The buttons are large pointer targets;
 * keyboard users have the arrow keys, so the buttons stay out of the tab order.
 */
export const NumberInput = /* @__PURE__ */ React.forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  { value, defaultValue = null, onValueChange, min = -Infinity, max = Infinity, step = 1, size = "md", invalid, valueFormat, disabled, className, style, onBlur, onFocus, onKeyDown, ...rest },
  ref,
) {
  const { t } = useLocale();
  const [num, set] = useControllable<number | null>(value, defaultValue, onValueChange);
  const [text, setText] = React.useState<string | null>(null); // non-null while editing
  const decimals = (String(step).split(".")[1] ?? "").length;
  const round = (n: number) => Number(clamp(n, min, max).toFixed(decimals));
  const bump = (dir: number) => {
    set(round((num ?? (isFinite(min) ? min : 0)) + dir * step));
    setText(null);
  };
  const commit = () => {
    if (text === null) return;
    const parsed = text.trim() === "" ? null : Number(text.replace(",", "."));
    set(parsed === null || Number.isNaN(parsed) ? null : round(parsed));
    setText(null);
  };
  const shown = text ?? (num === null ? "" : valueFormat ? valueFormat(num) : String(num));
  return (
    <div className={cx("lg-control lg-number", className)} style={style} data-size={size} data-invalid={flag(invalidOf(invalid, rest))} data-disabled={flag(disabled)}>
      <button type="button" className="lg-control__btn" tabIndex={-1} aria-label={t.decrease} disabled={disabled || (num !== null && num <= min)} onClick={() => bump(-1)}>
        <IconMinus size={14} />
      </button>
      <input
        ref={ref}
        type="text"
        inputMode={decimals ? "decimal" : "numeric"}
        role="spinbutton"
        aria-valuenow={num ?? undefined}
        aria-valuemin={isFinite(min) ? min : undefined}
        aria-valuemax={isFinite(max) ? max : undefined}
        aria-valuetext={num !== null && valueFormat ? valueFormat(num) : undefined}
        autoComplete="off"
        disabled={disabled}
        className="lg-control__input"
        value={shown}
        onChange={(e) => setText(e.target.value)}
        onFocus={(e) => {
          onFocus?.(e);
          if (valueFormat && num !== null) setText(String(num));
        }}
        onBlur={(e) => {
          onBlur?.(e);
          commit();
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          const jump = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : e.key === "PageUp" ? 10 : e.key === "PageDown" ? -10 : 0;
          if (jump) {
            e.preventDefault();
            commit();
            bump(jump);
          } else if (e.key === "Home" && isFinite(min)) (e.preventDefault(), set(min), setText(null));
          else if (e.key === "End" && isFinite(max)) (e.preventDefault(), set(max), setText(null));
          else if (e.key === "Enter") commit();
        }}
        {...rest}
        aria-invalid={invalid ? "true" : rest["aria-invalid"]}
      />
      <button type="button" className="lg-control__btn" tabIndex={-1} aria-label={t.increase} disabled={disabled || (num !== null && num >= max)} onClick={() => bump(1)}>
        <IconPlus size={14} />
      </button>
    </div>
  );
});

export interface InputOTPProps extends Omit<BaseInput, "value" | "defaultValue" | "onChange" | "maxLength"> {
  /** Number of characters. */
  length?: number;
  /** The characters entered so far (controlled). */
  value?: string;
  /** Characters to begin with. */
  defaultValue?: string;
  /** Called with the characters entered so far. */
  onValueChange?: (value: string) => void;
  /** Called when every slot is filled. */
  onComplete?: (value: string) => void;
  /** `numeric` shows the number keypad; `text` allows letters. */
  mode?: "numeric" | "text";
  /** Marks the slots as wrong, e.g. after a code is refused. */
  invalid?: boolean;
  /** Insert a gap after this many slots, e.g. 3 for "123 456". */
  groupSize?: number;
}

/**
 * A one-time-code field. One real input sits over the visual slots, so
 * pasting, SMS autofill and screen readers all work as with a normal field
 * (WCAG 3.3.8: no memory test, paste allowed).
 */
export const InputOTP = /* @__PURE__ */ React.forwardRef<HTMLInputElement, InputOTPProps>(function InputOTP(
  { length = 6, value, defaultValue = "", onValueChange, onComplete, mode = "numeric", invalid, groupSize, disabled, className, style, onFocus, onBlur, ...rest },
  ref,
) {
  const [v, set] = useControllable(value, defaultValue, onValueChange);
  const [focused, setFocused] = React.useState(false);
  const clean = (s: string) => (mode === "numeric" ? s.replace(/\D/g, "") : s.replace(/\s/g, "")).slice(0, length);
  return (
    <div className={cx("lg-otp", className)} data-invalid={flag(invalidOf(invalid, rest))} data-disabled={flag(disabled)} style={{ ...style, "--lg-otp-length": length } as React.CSSProperties}>
      <div className="lg-otp__slots" aria-hidden="true">
        {Array.from({ length }, (_, i) => (
          <React.Fragment key={i}>
            {groupSize && i > 0 && i % groupSize === 0 && <span className="lg-otp__gap" />}
            <span className="lg-otp__slot" data-active={flag(focused && i === Math.min(v.length, length - 1))} data-filled={flag(i < v.length)}>
              {v[i] ?? ""}
              {focused && i === v.length && <span className="lg-otp__caret" />}
            </span>
          </React.Fragment>
        ))}
      </div>
      <input
        ref={ref}
        type="text"
        inputMode={mode === "numeric" ? "numeric" : "text"}
        pattern={mode === "numeric" ? "[0-9]*" : undefined}
        autoComplete="one-time-code"
        maxLength={length}
        disabled={disabled}
        className="lg-otp__input"
        value={v}
        onChange={(e) => {
          const next = clean(e.target.value);
          set(next);
          if (next.length === length && next !== v) onComplete?.(next);
        }}
        onFocus={(e) => {
          onFocus?.(e);
          setFocused(true);
          const el = e.currentTarget;
          requestAnimationFrame(() => el.setSelectionRange(el.value.length, el.value.length));
        }}
        onBlur={(e) => {
          onBlur?.(e);
          setFocused(false);
        }}
        {...rest}
        aria-invalid={invalid ? "true" : rest["aria-invalid"]}
      />
    </div>
  );
});

export interface RatingProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange" | "defaultValue"> {
  /** Names the rating, e.g. "Rate this class". */
  label: string;
  /** The rating, from 0 (none) to `max` (controlled). */
  value?: number;
  /** The rating to begin with. */
  defaultValue?: number;
  /** Called with the new rating. */
  onValueChange?: (value: number) => void;
  /** Number of stars. */
  max?: number;
  /** Show the value without letting it be changed. */
  readOnly?: boolean;
  /** Size of the stars. */
  size?: "sm" | "md" | "lg";
  /** Field name for form posts. */
  name?: string;
}

/**
 * A star rating. Editable ratings are a radio group (arrow keys change the
 * value); read-only ratings are a single image with a text equivalent.
 */
export function Rating({ label, value, defaultValue = 0, onValueChange, max = 5, readOnly, size = "md", name, className, ...rest }: RatingProps) {
  const { t } = useLocale();
  const [v, set] = useControllable(value, defaultValue, onValueChange);
  const [hover, setHover] = React.useState(0);
  const gen = React.useId();
  const px = size === "sm" ? 16 : size === "lg" ? 28 : 22;
  if (readOnly)
    return (
      <span role="img" aria-label={`${label}: ${t.rating(v, max)}`} className={cx("lg-rating", className)} data-size={size} {...rest}>
        {Array.from({ length: max }, (_, i) => (
          <IconStar key={i} size={px} className="lg-rating__star" data-on={flag(i < Math.round(v))} />
        ))}
      </span>
    );
  return (
    <fieldset className={cx("lg-rating", className)} data-size={size} onMouseLeave={() => setHover(0)} {...(rest as React.FieldsetHTMLAttributes<HTMLFieldSetElement>)}>
      <legend className="lg-sr-only">{label}</legend>
      {Array.from({ length: max }, (_, i) => {
        const n = i + 1;
        return (
          <label key={n} className="lg-rating__item" onMouseEnter={() => setHover(n)}>
            <input type="radio" className="lg-sr-only" name={name ?? gen} value={n} checked={v === n} onChange={() => set(n)} onClick={() => v === n && set(0)} />
            <IconStar size={px} className="lg-rating__star" data-on={flag(n <= (hover || v))} />
            <span className="lg-sr-only">{t.stars(n)}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

export interface FileUploadProps extends Omit<BaseInput, "value" | "defaultValue" | "onChange"> {
  /** The chosen files (controlled). */
  files?: File[];
  /** Called with the whole list after files are added or removed. */
  onFilesChange?: (files: File[]) => void;
  /** Largest accepted file, in bytes. */
  maxSize?: number;
  /** Most files kept. */
  maxFiles?: number;
  /** The main line of the drop zone. Defaults to "Drag files here, or choose files". */
  prompt?: React.ReactNode;
  /** A line about what is accepted: "PDF or JPG, up to 10 MB". */
  hint?: React.ReactNode;
  /** Marks the drop zone as wrong: a red border and aria-invalid. */
  invalid?: boolean;
}

const fileSize = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} kB`);

/**
 * A drop zone around a real file input. Dragging is optional: the input is
 * focusable and opens the normal file dialog, and each chosen file is listed
 * with its size and a remove button. Rejected files are explained.
 */
export const FileUpload = /* @__PURE__ */ React.forwardRef<HTMLInputElement, FileUploadProps>(function FileUpload(
  { files, onFilesChange, maxSize, maxFiles, prompt, hint, invalid, multiple, accept, disabled, className, style, id: idProp, ...rest },
  ref,
) {
  const { t } = useLocale();
  const [list, setList] = useControllable<File[]>(files, [], onFilesChange);
  const [over, setOver] = React.useState(false);
  const [problems, setProblems] = React.useState<string[]>([]);
  const gen = React.useId();
  const id = idProp ?? gen;

  const accepts = (f: File) => {
    if (!accept) return true;
    return accept.split(",").some((raw) => {
      const a = raw.trim().toLowerCase();
      if (a.startsWith(".")) return f.name.toLowerCase().endsWith(a);
      if (a.endsWith("/*")) return f.type.startsWith(a.slice(0, -1));
      return f.type === a;
    });
  };
  const add = (incoming: File[]) => {
    const errs: string[] = [];
    const ok = incoming.filter((f) => {
      if (!accepts(f)) return errs.push(t.fileTypeNotAllowed(f.name)), false;
      if (maxSize && f.size > maxSize) return errs.push(t.fileTooLarge(f.name, fileSize(maxSize))), false;
      return true;
    });
    let next = multiple ? [...list, ...ok] : ok.slice(0, 1);
    if (maxFiles) next = next.slice(0, maxFiles);
    setProblems(errs);
    setList(next);
  };

  return (
    <div className={cx("lg-upload", className)} style={style}>
      <label htmlFor={id} className="lg-upload__zone" data-over={flag(over)} data-invalid={flag(invalidOf(invalid, rest) || problems.length)} data-disabled={flag(disabled)}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          if (!disabled) add(Array.from(e.dataTransfer.files));
        }}
      >
        <IconUpload size={24} className="lg-upload__icon" />
        <span className="lg-upload__prompt">
          {prompt ?? (
            <>
              {t.uploadPrompt} <span className="lg-upload__browse">{t.uploadBrowse}</span>
            </>
          )}
        </span>
        {hint && <span className="lg-upload__hint">{hint}</span>}
        <input
          ref={ref}
          id={id}
          type="file"
          className="lg-upload__input"
          multiple={multiple}
          accept={accept}
          disabled={disabled}
          onChange={(e) => {
            add(Array.from(e.target.files ?? []));
            e.target.value = "";
          }}
          {...rest}
          aria-invalid={invalid || problems.length ? "true" : rest["aria-invalid"]}
        />
      </label>
      {problems.length > 0 && (
        <ul className="lg-upload__errors" role="alert">
          {problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
      {list.length > 0 && (
        <ul className="lg-upload__files">
          {list.map((f, i) => (
            <li key={`${f.name}-${i}`} className="lg-upload__file">
              <IconFile size={16} />
              <span className="lg-upload__name">{f.name}</span>
              <span className="lg-upload__size">{fileSize(f.size)}</span>
              <button type="button" className="lg-control__btn" aria-label={t.removeFile(f.name)} onClick={() => setList(list.filter((_, j) => j !== i))}>
                <IconX size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});
