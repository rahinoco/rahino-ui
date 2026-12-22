import { compareItems, rankItem } from '@tanstack/match-sorter-utils';
import { clsx } from 'clsx';
import { Search as SearchIcon, X } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import Input, { type InputProps } from '../Input';
import IconButton from '../IconButton';
import { SelectFilterGroup, type SelectFilterGroupProps, type SelectOption } from '../Select';
import SelectMenu from '../Select/SelectMenu';

export interface SearchOption extends SelectOption {
  /** Alternate terms, such as a transliteration or an item code. */
  keywords?: readonly string[];
}

export interface SearchProps extends Pick<InputProps, 'id' | 'className' | 'placeholder' | 'helperText' | 'error'
  | 'controlSize' | 'textScript' | 'lang' | 'disabled' | 'aria-describedby'> {
  label: string;
  /** Filter Selects in reading order. Match their controlSize to the search field. */
  filters?: SelectFilterGroupProps['children'];
  filtersLabel?: string;
  /** Set while fetching results for the latest filter selection. */
  filtersApplying?: boolean;
  /** Provide options for suggestions. Omit them for a plain search field. */
  options?: readonly SearchOption[];
  dir?: 'rtl' | 'ltr';
  /** Editable search text, including the label after choosing a suggestion. */
  value?: string;
  defaultValue?: string;
  onChange?: (text: string) => void;
  onOptionSelect?: (option: SearchOption) => void;
  clearLabel?: string;
  emptyText?: string;
}

const normalize = (text: string) => text.normalize('NFKC')
  .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
  .replace(/[\u0640\u064B-\u065F\u0670]/g, '')
  .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x06f0))
  .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x0660))
  .replace(/[\s\u200C]+/g, ' ').trim();

/** Editable search with optional suggestions from a local collection. */
export default function Search({
  id: idProp, label, options, value, defaultValue = '', onChange, onOptionSelect, className, dir, lang, controlSize = 'md',
  textScript, disabled = false, clearLabel, emptyText, filters, filtersLabel, filtersApplying, ...fieldProps
}: SearchProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const listId = `${id}-list`;
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const composing = useRef(false);
  const [localValue, setLocalValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [activeValue, setActiveValue] = useState<string>();
  const text = value ?? localValue;
  const hasSuggestions = options !== undefined;
  const normalizedQuery = normalize(text);
  const expanded = hasSuggestions && open && Boolean(normalizedQuery) && !disabled;
  const english = lang ? /^en(?:-|$)/i.test(lang) : textScript === 'latin';

  const indexed = useMemo(() => {
    const index = new Map<string, { option: SearchOption; index: number; label: string; keywords: string[] }>();
    for (const option of options ?? []) {
      if (!option.value || index.has(option.value)) continue;
      index.set(option.value, {
        option, index: index.size, label: normalize(option.label), keywords: (option.keywords ?? []).map(normalize),
      });
    }
    return index;
  }, [options]);

  const results = useMemo(() => {
    if (!normalizedQuery) return [];
    return Array.from(indexed.values(), entry => {
      const labelRank = rankItem(entry.label, normalizedQuery);
      const bestRank = entry.keywords.reduce((best, keyword) => {
        const rank = rankItem(keyword, normalizedQuery);
        return compareItems(rank, best) < 0 ? rank : best;
      }, labelRank);
      return { option: entry.option, bestRank, labelRank };
    }).filter(result => result.bestRank.passed)
      .sort((a, b) => compareItems(a.bestRank, b.bestRank) || compareItems(a.labelRank, b.labelRank))
      .map(result => result.option);
  }, [indexed, normalizedQuery]);

  const enabled = results.filter(option => !option.disabled);
  const activeIndex = enabled.findIndex(option => option.value === activeValue);
  const active = enabled[activeIndex];
  const optionId = (optionValue: string) => `${id}-option-${indexed.get(optionValue)?.index}`;
  const activeId = active ? optionId(active.value) : undefined;
  const close = () => {
    setOpen(false);
    setActiveValue(undefined);
  };

  useEffect(() => { if (disabled) close(); }, [disabled]);
  useEffect(() => {
    const owner = root.current?.ownerDocument;
    if (!expanded || !owner) return;
    const onOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) close();
    };
    owner.addEventListener('pointerdown', onOutsidePointer, true);
    return () => owner.removeEventListener('pointerdown', onOutsidePointer, true);
  }, [expanded]);

  useLayoutEffect(() => {
    if (expanded && activeId) {
      input.current?.ownerDocument.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeId, expanded, normalizedQuery]);

  const changeText = (next: string) => {
    if (value === undefined) setLocalValue(next);
    if (next !== text) onChange?.(next);
  };

  const choose = (value: string) => {
    const option = indexed.get(value)?.option;
    if (!option || option.disabled || disabled) return;
    changeText(option.label);
    close();
    input.current?.blur();
    onOptionSelect?.(option);
  };

  const clear = () => {
    changeText('');
    close();
    input.current?.focus({ preventScroll: true });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || composing.current || event.keyCode === 229) return;
    const { key } = event;
    if (key === 'Escape' && expanded) {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (key === 'Tab') {
      close();
    } else if ((key === 'ArrowDown' || key === 'ArrowUp') && normalizedQuery && !event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      setOpen(true);
      const down = key === 'ArrowDown';
      const nextIndex = activeIndex === -1 ? (down ? 0 : enabled.length - 1) : activeIndex + (down ? 1 : -1);
      setActiveValue(enabled[Math.max(0, Math.min(enabled.length - 1, nextIndex))]?.value);
    } else if (key === 'Enter' && expanded) {
      if (active) {
        event.preventDefault();
        if (!event.repeat) choose(active.value);
      } else {
        close();
      }
    } else if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'Home' || key === 'End') {
      setActiveValue(undefined);
    }
  };

  return <div ref={root} className={clsx('rds-search', className)} dir={dir} lang={lang} data-text-script={textScript}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}>
    <Input {...fieldProps} ref={input} id={id} label={label} dir={dir} controlSize={controlSize} textScript={textScript}
      disabled={disabled} type={hasSuggestions ? 'text' : 'search'} icon={<SearchIcon />}
      fieldEnd={filters && <SelectFilterGroup className="rds-search__filters" controlSize={controlSize}
        applying={filtersApplying} applyingLabel={english ? 'Applying filters' : undefined}
        disabled={disabled} aria-label={filtersLabel ?? (english ? 'Search filters' : 'فیلترهای جستجو')}
        clearLabel={english ? 'Clear all filters' : undefined}>{filters}</SelectFilterGroup>}
      role={hasSuggestions ? 'combobox' : undefined} aria-autocomplete={hasSuggestions ? 'list' : undefined}
      aria-expanded={hasSuggestions ? expanded : undefined} aria-controls={expanded ? listId : undefined} aria-activedescendant={expanded ? activeId : undefined}
      autoComplete="off" spellCheck={false} enterKeyHint="search" value={text} onKeyDown={hasSuggestions ? onKeyDown : undefined}
      onClick={() => setActiveValue(undefined)} onCompositionStart={() => { composing.current = true; }}
      onCompositionEnd={() => { composing.current = false; }} onChange={event => {
        changeText(event.target.value);
        if (hasSuggestions) {
          setActiveValue(undefined);
          setOpen(true);
        }
      }}
      endAdornment={<IconButton className="rds-search__clear" appearance="ghost" size="sm"
        disabled={disabled} data-hidden={!text || disabled || undefined}
        aria-label={clearLabel ?? (english ? 'Clear search' : 'پاک کردن جستجو')} onClick={clear}><X /></IconButton>} />
    {hasSuggestions && <SelectMenu id={listId} anchorRef={input} anchorParent expanded={expanded} controlSize={controlSize}
      options={expanded ? results : []} label={label} activeValue={active?.value} scrollResetKey={text}
      optionId={optionId} onPointerOption={() => setActiveValue(undefined)} onChoose={option => choose(option.value)}
      message={emptyText ?? (english ? 'No results found' : 'نتیجه‌ای پیدا نشد')} />}
  </div>;
}
