import { clsx } from 'clsx';
import {
  createContext, useContext, useId, useLayoutEffect, useRef, useState,
  type ComponentPropsWithoutRef, type KeyboardEvent, type ReactNode,
} from 'react';

import { VerticalAnimatedChevron } from './AnimatedChevron';
import Button from './Button';

export type AccordionMode = 'single' | 'multiple';
type HeadingLevel = 2 | 3 | 4 | 5 | 6;

export interface AccordionProps extends ComponentPropsWithoutRef<'div'> {
  mode?: AccordionMode;
  expandedIds?: readonly string[];
  defaultExpandedIds?: readonly string[];
  onExpandedChange?: (ids: string[]) => void;
  headingLevel?: HeadingLevel;
  reduceMotion?: boolean;
}

export interface AccordionItemProps {
  /** Stable and unique within the accordion. */
  value: string;
  /** Use text or other non-interactive inline content. */
  label: ReactNode;
  children: ReactNode;
  disabled?: boolean;
  /** Expose a named landmark for substantial panel content. */
  region?: boolean;
}

interface AccordionState {
  expanded: readonly string[];
  toggle: (value: string) => void;
  headingLevel: HeadingLevel;
  reduceMotion: boolean;
}

const AccordionContext = createContext<AccordionState | null>(null);

function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  const { currentTarget, target, key } = event;
  if (!(target instanceof HTMLButtonElement) || !target.matches('[data-accordion-trigger]')) return;
  if (target.closest('[data-accordion]') !== currentTarget) return;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (key !== 'ArrowDown' && key !== 'ArrowUp' && key !== 'Home' && key !== 'End') return;

  const triggers = Array.from(currentTarget.querySelectorAll<HTMLButtonElement>('[data-accordion-trigger]:enabled'))
    .filter(trigger => trigger.closest('[data-accordion]') === currentTarget && !trigger.closest('[inert]'));
  const index = triggers.indexOf(target);
  if (index < 0) return;

  let next = 0;
  if (key === 'End') next = triggers.length - 1;
  if (key === 'ArrowDown') next = (index + 1) % triggers.length;
  if (key === 'ArrowUp') next = (index - 1 + triggers.length) % triggers.length;
  event.preventDefault();
  triggers[next].focus();
}

export function Accordion({
  mode = 'single', expandedIds, defaultExpandedIds = [], onExpandedChange,
  headingLevel = 3, reduceMotion = false, className, children, onKeyDown, ...props
}: AccordionProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultExpandedIds);
  const current = expandedIds ?? uncontrolled;
  const expanded = mode === 'single' ? current.slice(0, 1) : current;

  function toggle(value: string) {
    const next = expanded.includes(value)
      ? expanded.filter(id => id !== value)
      : mode === 'single' ? [value] : [...expanded, value];
    if (expandedIds === undefined) setUncontrolled(next);
    onExpandedChange?.(next);
  }

  return (
    <AccordionContext.Provider value={{ expanded, toggle, headingLevel, reduceMotion }}>
      <div {...props} {...(reduceMotion ? { 'data-reduce-motion': 'on' } : {})}
        className={clsx('rds-accordion', className)} data-accordion=""
        onKeyDown={event => {
          onKeyDown?.(event);
          if (!event.defaultPrevented) moveFocus(event);
        }}>
        {children}
      </div>
    </AccordionContext.Provider>
  );
}

export function AccordionItem({ value, label, children, disabled = false, region = false }: AccordionItemProps) {
  const accordion = useContext(AccordionContext);
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const expanded = accordion?.expanded.includes(value) ?? false;

  // Keep focus in the accordion if a controlled change closes the focused panel.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!expanded && panel?.contains(panel.ownerDocument.activeElement)) {
      triggerRef.current?.focus();
    }
  }, [expanded]);

  if (!accordion) throw new Error('AccordionItem requires an Accordion parent.');
  const Heading = `h${accordion.headingLevel}` as const;
  const triggerId = `${id}-trigger`;
  const panelId = `${id}-panel`;

  return (
    <div className="rds-accordion__item">
      <Heading className="rds-accordion__heading">
        <Button ref={triggerRef} id={triggerId} className="rds-accordion__trigger"
          appearance="ghost" intent="neutral" fullWidth disabled={disabled}
          data-accordion-trigger="" aria-expanded={expanded} aria-controls={panelId}
          iconEnd={<VerticalAnimatedChevron expanded={expanded} reduceMotion={accordion.reduceMotion} />}
          onClick={() => accordion.toggle(value)}>
          <span className="rds-accordion__label">{label}</span>
        </Button>
      </Heading>
      <div ref={panelRef} id={panelId} className="rds-accordion__panel" data-expanded={expanded}
        inert={!expanded} aria-hidden={!expanded || undefined}
        role={region ? 'region' : undefined} aria-labelledby={region ? triggerId : undefined}>
        <div className="rds-accordion__clip">
          <div className="rds-accordion__content rds-type-body-sm">{children}</div>
        </div>
      </div>
    </div>
  );
}
