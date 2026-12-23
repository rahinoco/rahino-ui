import { clsx } from 'clsx';
import { LoaderCircle, X } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useNumerals } from '../Input/Numerals';
import { toPersianDigits } from '../../utils/persianDigits';
import { VerticalAnimatedChevron } from '../AnimatedChevron';
import IconButton from '../IconButton';
import SelectMenu from './SelectMenu';

/** Filled field surface shared by flat and hierarchical pickers. */
export function SelectField(props: React.ComponentProps<'div'>) {
  return <div className="rds-select__field" {...props} />;
}

export interface SelectOption {
  /** Unique and nonempty. The first occurrence wins for duplicates. */
  value: string;
  label: string;
  disabled?: boolean;
}

export type SelectFilterGroupProps = {
  /** Render filter Selects as direct children, in reading order. */
  children: ReactNode;
  className?: string;
  dir?: 'rtl' | 'ltr';
  controlSize?: SelectBaseProps['controlSize'];
  /** Pending results. Only the group clear action is replaced after 250 ms. */
  applying?: boolean;
  applyingLabel?: string;
  disabled?: boolean;
  clearLabel?: string;
} & (
  | { 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-label'?: string; 'aria-labelledby': string }
);

type ClearFilter = (restoreFocus: boolean) => void;
const FilterGroupDisabled = createContext(false);
const RegisterFilterClear = createContext<((clear: ClearFilter) => () => void) | null>(null);

export function SelectFilterGroup({
  children, className, dir, controlSize = 'md', disabled = false, clearLabel = 'پاک کردن همه فیلترها',
  applying = false, applyingLabel = 'در حال اعمال فیلترها', ...label
}: SelectFilterGroupProps) {
  const [delayed, setDelayed] = useState(false);
  useEffect(() => {
    if (!applying) {
      setDelayed(false);
      return;
    }
    const timer = setTimeout(() => setDelayed(true), 250);
    return () => clearTimeout(timer);
  }, [applying]);
  const busy = applying && delayed;
  const [clearFilters, setClearFilters] = useState<ClearFilter[]>([]);
  const registerClear = useCallback((clear: ClearFilter) => {
    setClearFilters(filters => [...filters, clear]);
    return () => setClearFilters(filters => filters.filter(filter => filter !== clear));
  }, []);

  return <div {...label} className={clsx('rds-select-filter-group', className)} dir={dir} data-control-size={controlSize} role="group">
    <div className="rds-select-filter-group__items">
      <FilterGroupDisabled value={disabled}>
        <RegisterFilterClear value={registerClear}>{children}</RegisterFilterClear>
      </FilterGroupDisabled>
    </div>
    <IconButton appearance="ghost" size={controlSize} className="rds-select-filter-group__clear"
      loading={busy} loadingLabel={applyingLabel}
      aria-label={busy ? applyingLabel : clearLabel} disabled={disabled || (!busy && clearFilters.length === 0)}
      onClick={() => clearFilters.forEach((clear, index) => clear(index === 0))}>
      <X aria-hidden="true" />
    </IconButton>
  </div>;
}

interface SelectBaseProps {
  options?: readonly SelectOption[];
  placeholder?: string;
  helperText?: ReactNode;
  error?: ReactNode;
  className?: string;
  controlClassName?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  loading?: boolean;
  loadingText?: string;
  emptyText?: string;
  controlSize?: 'sm' | 'md' | 'lg';
  dir?: 'rtl' | 'ltr';
  textScript?: 'fa' | 'latin';
  id?: string;
  name?: string;
  form?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
}
export type SelectProps = SelectBaseProps & ({
  variant?: 'field';
  label?: ReactNode;
  searchable?: boolean;
  /** Fit the trigger to its text. Use with a non-searchable select. */
  width?: 'fill' | 'fit';
} | {
  variant: 'filter';
  label: string;
  searchable?: false;
  clearLabel?: string;
}) & ({
  multiple?: false;
  value?: string | null;
  defaultValue?: string;
  onChange?: (value: string) => void;
} | {
  multiple: true;
  value?: readonly string[];
  defaultValue?: readonly string[];
  onChange?: (value: string[]) => void;
});

const normalize = (text: string) => text.normalize('NFKC').replace(/ي/g, 'ی').replace(/ك/g, 'ک').toLocaleLowerCase().trim();

function FilterSummary({ label, extra, separator, measure = false }: {
  label: string;
  extra: string;
  separator: string;
  measure?: boolean;
}) {
  return <span className="rds-select__filter-summary" aria-hidden={measure || undefined}>
    <span className="rds-select__filter-label" dir="auto">{label}{extra && separator.trimEnd()}</span>
    {extra ? <bdi dir="ltr" className="rds-select__filter-count">{extra}</bdi> : null}
  </span>;
}

/** Review candidate. State approval is separate from implementation and checks. */
export default function Select(props: SelectProps) {
  const { options: suppliedOptions = [], label, helperText, error, className, controlClassName,
    placeholder = 'انتخاب کنید', readOnly = false, loading = false,
    loadingText = 'در حال دریافت گزینه‌ها…', emptyText = 'گزینه‌ای پیدا نشد', required, controlSize = 'md',
    dir, textScript, name, form, 'aria-label': ariaLabel, 'aria-describedby': describedBy } = props;
  const filter = props.variant === 'filter';
  const registerClear = useContext(RegisterFilterClear);
  const disabled = useContext(FilterGroupDisabled) || !!props.disabled;
  const grouped = filter && registerClear !== null;
  const searchable = !filter && (props.searchable ?? true);
  const autoId = useId();
  const id = props.id ?? autoId;
  const multiple = props.multiple === true;
  const [localValue, setLocalValue] = useState<string | readonly string[]>(props.defaultValue ?? (multiple ? [] : ''));
  const currentValue = props.value !== undefined ? props.value : localValue;
  const valueList = Array.isArray(currentValue) ? currentValue : currentValue ? [currentValue] : [];
  const values = new Set(multiple ? valueList : valueList.slice(0, 1));
  const [, refreshForm] = useState(0);
  const seen = new Set<string>();
  const options = suppliedOptions.filter(option => {
    if (!option.value || seen.has(option.value)) return false;
    seen.add(option.value); return true;
  });
  const selected = options.filter(option => values.has(option.value));
  const latin = textScript === 'latin';
  const numerals = useNumerals(undefined, textScript);
  const separator = filter && latin ? ', ' : '، ';
  const summary = selected.map(option => option.label).join(separator);
  const formatExtra = (count: number) => count > 0 ? `+${numerals === 'latn' ? count : toPersianDigits(count)}` : '';
  const extra = filter ? formatExtra(selected.length - 1) : '';
  const firstLabel = selected[0]?.label;
  // Keep the outgoing text in the same grid cell while the default label fades in.
  const [lastSelection, setLastSelection] = useState({ label: '', extra: '' });
  useLayoutEffect(() => {
    if (grouped && firstLabel !== undefined) setLastSelection({ label: firstLabel, extra });
  }, [grouped, firstLabel, extra]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeValue, setActiveValue] = useState<string | null>(null);
  // Text inputs match :focus-visible even on click. Track pointer use separately
  // from option highlighting, which can change on hover alone.
  const [pointerFocus, setPointerFocus] = useState(false);
  const [keyboardNavigation, setKeyboardNavigation] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const filterButton = useRef<HTMLButtonElement>(null);
  const trigger = filter ? filterButton : input;
  const native = useRef<HTMLSelectElement>(null);
  const typeAhead = useRef({ value: '', time: 0 });
  const composing = useRef(false);
  const blocked = disabled || readOnly;
  const canClear = filter && selected.length > 0 && !blocked;
  const countedOptions = grouped && multiple ? options.slice(0, -1) : [];
  const expanded = open && !blocked;
  const filtered = loading ? [] : options.filter(option => !searchable || !query || normalize(option.label).includes(normalize(query)));
  const enabled = filtered.filter(option => !option.disabled);
  const active = enabled.find(option => option.value === activeValue) ?? enabled.find(option => values.has(option.value)) ?? enabled[0];
  const optionId = (value: string) => `${id}-option-${options.findIndex(option => option.value === value)}`;
  const hasError = error != null && error !== false && error !== '';
  const hasHint = !hasError && helperText != null && helperText !== false && helperText !== '';
  const description = [describedBy, hasError && `${id}-error`, hasHint && `${id}-hint`].filter(Boolean).join(' ') || undefined;
  const filterDescription = [description, extra && `${id}-selection`].filter(Boolean).join(' ') || undefined;
  // Preserve the filtered rows while the menu exits. Reset them on the next opening.
  const close = () => { setOpen(false); typeAhead.current.value = ''; };
  const show = (last = false) => {
    if (blocked) return;
    setQuery(''); setOpen(true); setKeyboardNavigation(false);
    const available = loading ? [] : options.filter(option => !option.disabled);
    setActiveValue((last ? available.at(-1) : available.find(option => values.has(option.value)) ?? available[0])?.value ?? null);
  };
  const choose = (option: SelectOption) => {
    if (blocked || loading || option.disabled) return;
    if (props.multiple) {
      const next = options.filter(item => item.value === option.value ? !values.has(item.value) : values.has(item.value)).map(item => item.value);
      if (props.value === undefined) setLocalValue(next);
      props.onChange?.(next);
    } else {
      if (props.value === undefined) setLocalValue(option.value);
      props.onChange?.(option.value);
      close();
    }
    trigger.current?.focus({ preventScroll: true });
  };
  const clear = (restoreFocus: boolean) => {
    if (blocked) return;
    if (restoreFocus) trigger.current?.focus({ preventScroll: true });
    close();
    if (props.multiple) {
      if (props.value === undefined) setLocalValue([]);
      props.onChange?.([]);
    } else {
      if (props.value === undefined) setLocalValue('');
      props.onChange?.('');
    }
  };

  const clearRef = useRef(clear);
  useLayoutEffect(() => { clearRef.current = clear; });
  useLayoutEffect(() => {
    if (canClear && registerClear) return registerClear(restoreFocus => clearRef.current(restoreFocus));
  }, [canClear, registerClear]);

  useEffect(() => { if (blocked) close(); }, [blocked]);
  useEffect(() => {
    const ownerForm = native.current?.form;
    if (!ownerForm) return;
    const reset = (event: Event) => {
      queueMicrotask(() => {
        if (event.defaultPrevented) return;
        if (props.value === undefined) setLocalValue(props.defaultValue ?? (multiple ? [] : ''));
        // Reapply the native value even when resetting to already-current React state.
        refreshForm(version => version + 1);
        close();
      });
    };
    ownerForm.addEventListener('reset', reset);
    return () => ownerForm.removeEventListener('reset', reset);
  }, [form, props.value, props.defaultValue, multiple]);
  useEffect(() => {
    if (!expanded) return;
    const outside = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && !trigger.current?.contains(target) && !menu.current?.contains(target)) close();
    };
    document.addEventListener('pointerdown', outside, true);
    return () => document.removeEventListener('pointerdown', outside, true);
  }, [expanded, trigger]);

  useLayoutEffect(() => {
    if (expanded && active) document.getElementById(optionId(active.value))?.scrollIntoView({ block: 'nearest' });
  }, [expanded, active?.value, query]);

  const keyDown = (event: KeyboardEvent<HTMLInputElement | HTMLButtonElement>) => {
    if (blocked || event.nativeEvent.isComposing || composing.current || event.keyCode === 229) return;
    const key = event.key;
    if (key === 'Tab') { close(); return; }
    if (key === 'Escape' && expanded) { event.preventDefault(); event.stopPropagation(); close(); return; }
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      if (event.altKey && key === 'ArrowUp') { close(); return; }
      if (!expanded) { show(key === 'ArrowUp'); setKeyboardNavigation(true); return; }
      setKeyboardNavigation(true);
      const index = enabled.findIndex(option => option.value === active?.value);
      setActiveValue(enabled[Math.max(0, Math.min(enabled.length - 1, index + (key === 'ArrowDown' ? 1 : -1)))]?.value ?? null);
    } else if (expanded && (key === 'Home' || key === 'End') && (!searchable || event.ctrlKey)) {
      event.preventDefault(); setKeyboardNavigation(true); setActiveValue((key === 'Home' ? enabled[0] : enabled.at(-1))?.value ?? null);
    } else if (key === 'Enter' || (key === ' ' && !searchable)) {
      event.preventDefault();
      if (event.repeat) return;
      if (!expanded) { show(); setKeyboardNavigation(true); } else if (active) choose(active);
    } else if (!searchable && key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      const now = Date.now();
      const previous = now - typeAhead.current.time < 700 ? typeAhead.current.value : '';
      const text = previous === key ? key : previous + key;
      typeAhead.current = { value: text, time: now };
      if (!expanded) show();
      setKeyboardNavigation(true);
      const available = loading ? [] : options.filter(option => !option.disabled);
      const start = available.findIndex(option => option.value === active?.value);
      const rotated = [...available.slice(start + 1), ...available.slice(0, start + 1)];
      setActiveValue((text.length > 1 ? available : rotated).find(option => normalize(option.label).startsWith(normalize(text)))?.value ?? active?.value ?? null);
    }
  };

  const controlProps = {
    id, role: 'combobox', disabled,
    'aria-expanded': expanded,
    'aria-controls': expanded ? `${id}-list` : undefined,
    'aria-haspopup': 'listbox' as const,
    'aria-activedescendant': expanded && active ? optionId(active.value) : undefined,
    'aria-required': required || undefined,
    'aria-readonly': readOnly || undefined,
    'aria-invalid': hasError || undefined,
    'aria-busy': loading || undefined,
    title: summary || undefined,
    onKeyDown: keyDown,
    onClick: () => { if (!expanded) show(); else if (!searchable) close(); },
  };
  const fieldState = {
    'data-pointer-focus': pointerFocus || undefined,
    'data-open': expanded || undefined,
    'data-invalid': hasError || undefined,
    'data-disabled': disabled || undefined,
    'data-readonly': readOnly || undefined,
  };
  const icon = loading ? <LoaderCircle aria-hidden="true" /> : (
    <VerticalAnimatedChevron expanded={expanded} size={filter ? 'sm' : 'md'} />
  );

  return <div className={clsx('rds-select', className)} dir={dir} data-control-size={controlSize} data-text-script={textScript}
    data-variant={filter ? 'filter' : undefined}
    data-width={!filter && !searchable && props.width === 'fit' ? 'fit' : undefined}
    onPointerDownCapture={() => setPointerFocus(true)}
    onKeyDownCapture={() => setPointerFocus(false)}
    onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        setPointerFocus(false);
        close();
      }
    }}>
    {!filter && label != null ? <label className="rds-select__label" id={`${id}-label`} htmlFor={id}
      onClick={event => {
        if (event.target instanceof Element && event.target.closest('a, button, input, select, textarea, [contenteditable]')) return;
        if (event.defaultPrevented) return;
        event.preventDefault();
        input.current?.focus();
      }}>
      {label}{required ? <span aria-hidden="true">*</span> : null}
    </label> : null}
    {filter ? <div className="rds-select__filter" {...fieldState} data-selected={selected.length > 0 || undefined}>
      <button {...controlProps} ref={filterButton} type="button" className={clsx('rds-select__filter-trigger', controlClassName)}
        aria-label={firstLabel ? `${ariaLabel ?? props.label}: ${firstLabel}${extra ? separator + extra : ''}` : ariaLabel ?? props.label}
        aria-describedby={filterDescription}>
        {grouped ? <span className="rds-select__filter-content">
          <FilterSummary label={props.label} extra="" separator={separator} />
          <FilterSummary label={firstLabel ?? lastSelection.label} extra={firstLabel === undefined ? lastSelection.extra : extra} separator={separator} />
          <FilterSummary label={props.label} extra="" separator={separator} measure />
          {options.map(option => <FilterSummary key={option.value} label={option.label} extra="" separator={separator} measure />)}
          {countedOptions.length > 0 ? <span className="rds-select__filter-summary" aria-hidden="true">
            <span className="rds-select__filter-samples">
              {countedOptions.map(option => <span key={option.value} className="rds-select__filter-label" dir="auto">
                {option.label}{separator.trimEnd()}
              </span>)}
            </span>
            <span className="rds-select__filter-samples rds-select__filter-count">
              {countedOptions.map((option, index) => <bdi key={option.value} dir="ltr">{formatExtra(index + 1)}</bdi>)}
            </span>
          </span> : null}
        </span> : <FilterSummary label={firstLabel ?? props.label} extra={extra} separator={separator} />}
        {icon}
      </button>
      {canClear && !grouped ? <IconButton appearance="ghost" size="sm" attached="start" className="rds-select__filter-clear"
        aria-label={props.clearLabel ?? (latin ? `Clear ${props.label} filter` : `پاک کردن فیلتر ${props.label}`)} onClick={() => clear(true)}>
        <X aria-hidden="true" />
      </IconButton> : null}
      {extra ? <span id={`${id}-selection`} hidden>{summary}</span> : null}
    </div> : <SelectField {...fieldState}>
      <input {...controlProps} ref={input} type="text" autoComplete="off" spellCheck={false}
        className={clsx('rds-select__control', controlClassName)} readOnly={!searchable || readOnly}
        aria-label={ariaLabel ?? (label == null ? placeholder : undefined)} aria-labelledby={!ariaLabel && label != null ? `${id}-label` : undefined}
        aria-autocomplete={searchable && !readOnly ? 'list' : 'none'} aria-describedby={description}
        value={expanded && searchable ? query : summary} placeholder={expanded && searchable ? summary || placeholder : placeholder}
        onCompositionStart={() => { composing.current = true; }} onCompositionEnd={() => { composing.current = false; }}
        onChange={event => {
          if (blocked || !searchable) return;
          if (!expanded) setKeyboardNavigation(false);
          setQuery(event.target.value); setActiveValue(null); setOpen(true);
        }} />
      <span className="rds-select__icon" aria-hidden="true">{icon}</span>
    </SelectField>}
    {hasHint ? <p className="rds-select__hint" id={`${id}-hint`}>{helperText}</p> : null}
    {hasError ? <p className="rds-select__error" id={`${id}-error`} role="alert">{error}</p> : null}
    <SelectMenu ref={menu} id={`${id}-list`} anchorRef={trigger} anchorParent={filter} fitContent={filter} expanded={expanded}
      controlSize={controlSize} options={filtered} values={values} multiple={multiple} blocked={blocked} loading={loading}
      message={loading ? loadingText : emptyText} labelledBy={!filter && !ariaLabel && label != null ? `${id}-label` : undefined}
      label={ariaLabel ?? (filter ? props.label : label == null ? placeholder : undefined)}
      activeValue={active?.value} keyboardNavigation={keyboardNavigation} optionId={optionId}
      onPointerOption={option => { setKeyboardNavigation(false); if (!option.disabled) setActiveValue(option.value); }} onChoose={choose} />
    <select ref={native} className="rds-select__native" aria-hidden="true" tabIndex={-1} name={name} form={form} multiple={multiple}
      required={required && !readOnly} disabled={disabled} value={multiple ? selected.map(option => option.value) : selected[0]?.value ?? ''}
      onChange={() => {}} onInvalid={event => { event.preventDefault(); trigger.current?.focus(); }}>
      {!multiple ? <option value="" /> : null}
      {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  </div>;
}
