import { ChevronRight } from 'lucide-react';

export interface BreadcrumbLink {
  label: string;
  href: string;
}

export interface BreadcrumbProps {
  parents: readonly BreadcrumbLink[];
  current: string;
  label?: string;
}

export function Breadcrumb({ parents, current, label = 'مسیر صفحه' }: BreadcrumbProps) {
  if (parents.length === 0) return null;

  return (
    <nav className="rds-breadcrumb rds-type-label-sm" aria-label={label}>
      <ol className="rds-breadcrumb__list" role="list">
        {parents.map(({ label: parentLabel, href }, index) => (
          <li className="rds-breadcrumb__item" key={href}>
            {index > 0 && <ChevronRight className="rds-breadcrumb__separator" aria-hidden="true" />}
            <a className="rds-breadcrumb__link rds-focus" href={href}>
              <bdi>{parentLabel}</bdi>
            </a>
          </li>
        ))}
        <li className="rds-breadcrumb__item">
          <ChevronRight className="rds-breadcrumb__separator" aria-hidden="true" />
          <bdi className="rds-breadcrumb__current" aria-current="page">{current}</bdi>
        </li>
      </ol>
    </nav>
  );
}
