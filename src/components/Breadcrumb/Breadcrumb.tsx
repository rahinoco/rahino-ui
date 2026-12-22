import { ChevronRight } from 'lucide-react';
import { cloneElement, useLayoutEffect, useRef, useState, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { clsx } from 'clsx';

import Button from '../Button';

export interface BreadcrumbLink {
  label: string;
  href: string;
}

export interface BreadcrumbGroup {
  label: string;
  href?: undefined;
}

export type BreadcrumbSize = 'sm' | 'md';

export interface BreadcrumbProps {
  size?: BreadcrumbSize;
  parents: readonly (BreadcrumbLink | BreadcrumbGroup)[];
  current: string;
  label?: string;
  overflowLabel?: string;
}

/** A picker can supply an already collapsed trail and navigate without page links. */
export interface BreadcrumbTrailProps extends Omit<ComponentProps<'nav'>, 'children'> {
  size?: BreadcrumbSize;
  render?: ReactElement;
  segments: readonly {
    key: string;
    label: string;
    title?: string;
    onSelect?: () => void;
    'data-slot'?: string;
  }[];
}

function breadcrumbClass(size: BreadcrumbSize) {
  return clsx('rds-breadcrumb', size === 'sm' ? 'rds-type-caption-sm' : 'rds-type-label-sm');
}

export function Breadcrumb(props: BreadcrumbProps | BreadcrumbTrailProps) {
  if (!('segments' in props)) return <PageBreadcrumb {...props} />;
  const { size = 'md', segments, render, className, ...nav } = props;
  if (!segments.length) return null;
  const list = (
    <ol className="rds-breadcrumb__list" role="list">
      {segments.map(({ key, label, onSelect, ...attrs }, index) => {
        const current = index === segments.length - 1;
        return (
          <BreadcrumbItem key={key} separator={index > 0}>
            {onSelect && !current ? (
              <button {...attrs} className="rds-breadcrumb__link rds-focus" type="button" onClick={onSelect}>
                <bdi>{label}</bdi>
              </button>
            ) : (
              <span {...attrs} className={current ? 'rds-breadcrumb__current' : undefined}
                aria-current={current ? 'page' : undefined}><bdi>{label}</bdi></span>
            )}
          </BreadcrumbItem>
        );
      })}
    </ol>
  );
  const shared = { 'data-size': size, 'data-trail': '', className: clsx(breadcrumbClass(size), className), ...nav };
  return render ? <Slot {...shared}>{cloneElement(render, undefined, list)}</Slot> : <nav {...shared}>{list}</nav>;
}

function BreadcrumbItem({ separator, children }: { separator: boolean; children: ReactNode }) {
  return (
    <li className="rds-breadcrumb__item">
      {separator && <ChevronRight className="rds-breadcrumb__separator" aria-hidden="true" />}
      {children}
    </li>
  );
}

function BreadcrumbCaption({ groups, children }: { groups: readonly string[]; children: ReactNode }) {
  return (
    <span>
      {groups.map((group, index) => (
        <span key={index}><bdi>{group}</bdi>{': '}</span>
      ))}
      {children}
    </span>
  );
}

function PageBreadcrumb({
  size = 'md',
  parents,
  current,
  label = 'مسیر صفحه',
  overflowLabel = 'نمایش یا جمع کردن بخش‌های مسیر',
}: BreadcrumbProps) {
  const available = useRef<HTMLElement>(null);
  const measure = useRef<HTMLOListElement>(null);
  const [layout, setLayout] = useState<'full' | 'root' | 'compact'>('full');
  const [expanded, setExpanded] = useState(false);

  const links: (BreadcrumbLink & { groups: string[] })[] = [];
  let groups: string[] = [];
  for (const parent of parents) {
    if (parent.href === undefined) {
      groups.push(parent.label);
    } else {
      links.push({ ...parent, groups });
      groups = [];
    }
  }

  useLayoutEffect(() => {
    const nav = available.current;
    const row = measure.current;
    if (!nav || !row) {
      setLayout('full');
      setExpanded(false);
      return;
    }

    function update() {
      if (!nav || !row) return;
      const gap = Number.parseFloat(getComputedStyle(row).columnGap);
      const width = nav.getBoundingClientRect().width;
      const ellipsis = row.lastElementChild!.getBoundingClientRect().width;
      const currentWidth = row.children[row.children.length - 2].getBoundingClientRect().width;
      const fullWidth = row.getBoundingClientRect().width - ellipsis - gap;
      const rootWidth = row.firstElementChild!.getBoundingClientRect().width;
      const rootFits = links.length > 1 && rootWidth + ellipsis + currentWidth + gap * 2 <= width;

      if (fullWidth <= width) {
        setLayout('full');
        setExpanded(false);
      } else {
        setLayout(rootFits ? 'root' : 'compact');
      }
    }

    update();
    const observer = new ResizeObserver(update);
    observer.observe(nav);
    observer.observe(row);
    return () => observer.disconnect();
  }, [current, links.length, overflowLabel, parents, size]);

  if (parents.length === 0) return null;

  const renderLink = (link: typeof links[number], index: number, separator: boolean) => (
    <BreadcrumbItem key={index} separator={separator}>
      <BreadcrumbCaption groups={link.groups}>
        <a className="rds-breadcrumb__link rds-focus" href={link.href}><bdi>{link.label}</bdi></a>
      </BreadcrumbCaption>
    </BreadcrumbItem>
  );
  const renderCurrent = (separator: boolean) => (
    <BreadcrumbItem separator={separator}>
      <span className="rds-breadcrumb__current" aria-current="page">
        <BreadcrumbCaption groups={groups}><bdi>{current}</bdi></BreadcrumbCaption>
      </span>
    </BreadcrumbItem>
  );
  const renderOverflow = (separator: boolean) => (
    <BreadcrumbItem separator={separator}>
      <Button
        appearance="ghost"
        size="sm"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        <span aria-hidden="true">...</span>
        <span className="rds-breadcrumb__visually-hidden">{overflowLabel}</span>
      </Button>
    </BreadcrumbItem>
  );

  const showOverflow = layout !== 'full' && links.length > 0;
  const keepRoot = layout === 'root' && links.length > 1;
  const visibleLinks = showOverflow && !expanded ? [] : links.slice(keepRoot ? 1 : 0);

  return (
    <nav ref={available} data-size={size} className={breadcrumbClass(size)} aria-label={label}>
      <ol className="rds-breadcrumb__list" role="list">
        {keepRoot && renderLink(links[0], 0, false)}
        {showOverflow && renderOverflow(keepRoot)}
        {visibleLinks.map((link, index) => renderLink(link, index + Number(keepRoot), showOverflow || index > 0))}
        {renderCurrent(links.length > 0)}
      </ol>
      <div className="rds-breadcrumb__measurement" inert aria-hidden="true">
        <ol ref={measure} className="rds-breadcrumb__list">
          {links.map((link, index) => renderLink(link, index, index > 0))}
          {renderCurrent(links.length > 0)}
          {renderOverflow(false)}
        </ol>
      </div>
    </nav>
  );
}
