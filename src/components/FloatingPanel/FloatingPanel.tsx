import { Popover } from '@base-ui/react/popover';
import type { ReactElement, ReactNode } from 'react';
import { LAYER, SPACING } from '../../foundations/metrics';

export interface FloatingPanelProps {
  trigger: ReactElement;
  label: string;
  header?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  dir?: 'rtl' | 'ltr';
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: 'start' | 'center' | 'end';
}

/** Non-modal dialog. The trigger must forward its button props and ref. */
export function FloatingPanel({ trigger, label, header, children, footer, dir, open, onOpenChange, align = 'end' }: FloatingPanelProps) {
  return <Popover.Root open={open} onOpenChange={onOpenChange} modal={false}>
    <Popover.Trigger render={trigger} />
    <Popover.Portal>
      <Popover.Positioner dir={dir} align={align} sideOffset={parseFloat(SPACING[100])}
        collisionPadding={parseFloat(SPACING[200])} style={{ zIndex: LAYER.floating }}>
        <Popover.Popup aria-label={label} className="rds-floating-panel"
          render={(props, state) => <div {...props} inert={!state.open} />}>
          {header != null && <div className="rds-floating-panel__header">{header}</div>}
          <div className="rds-floating-panel__body rds-scroll" data-scroll-size="sm">{children}</div>
          {footer != null && <div className="rds-floating-panel__footer">{footer}</div>}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;
}

export interface FloatingPanelItemProps {
  icon?: ReactNode;
  label: string;
  description?: ReactNode;
  time?: ReactNode;
  unread?: boolean;
  secondaryAction?: ReactNode;
  href?: string;
  onClick?: () => void;
}

export function FloatingPanelItem({ icon, label, description, time, unread, secondaryAction, href, onClick }: FloatingPanelItemProps) {
  const content = <>
    {icon && <span aria-hidden="true">{icon}</span>}
    <span className="rds-floating-panel__copy">
      <bdi>{label}</bdi>
      {description != null && <span className="rds-type-body-sm">{description}</span>}
      {time != null && <span className="rds-type-caption-sm">{time}</span>}
    </span>
    {unread && <span className="rds-floating-panel__dot" role="img" aria-label="خوانده نشده" />}
  </>;
  return <div className="rds-floating-panel__row">
    {href != null ? <a href={href} onClick={onClick}>{content}</a>
      : <button type="button" onClick={onClick}>{content}</button>}
    {secondaryAction}
  </div>;
}
