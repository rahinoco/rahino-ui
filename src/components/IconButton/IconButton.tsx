import { forwardRef, type ReactNode, type Ref } from 'react';

import {
  assignRef,
  buttonData,
  classNameOf,
  guardActivation,
  Spinner,
  useButtonPressFeedback,
  useStableWidth,
  type ButtonOwnProps,
  type NativeButtonProps,
} from '../Button/buttonShared';

export interface IconButtonProps extends Omit<NativeButtonProps, 'children' | 'aria-label'>, Omit<ButtonOwnProps, 'iconStart' | 'iconEnd' | 'href'> {
  'aria-label': string;
  children: ReactNode;
  mirror?: boolean;
  /** Join this button to a sibling on its logical start or end edge. */
  attached?: 'start' | 'end';
}

const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {
    appearance = 'soft',
    intent = 'neutral',
    size = 'md',
    radius = 'less',
    loading = false,
    loadingLabel = 'در حال انجام',
    fullWidth,
    mirror,
    attached,
    children,
    className,
    disabled,
    type = 'button',
    onClick,
    style,
    ...props
  },
  ref,
) {
  const blocked = Boolean(disabled || loading);
  const pressFeedback = useButtonPressFeedback(blocked, props);
  const { ref: widthRef, style: widthStyle } = useStableWidth<HTMLButtonElement>(loading);
  return (
    <button
      {...props}
      {...buttonData({ appearance, intent, size, radius, fullWidth, loading, iconOnly: true })}
      {...pressFeedback}
      data-attached={attached}
      className={classNameOf(className)}
      style={{ ...widthStyle, ...style }}
      type={type}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-disabled={blocked || undefined}
      onClick={(event) => guardActivation(event, blocked, onClick)}
      onKeyDown={(event) => {
        if (blocked && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        pressFeedback.onKeyDown(event);
      }}
      ref={(node) => {
        assignRef(widthRef, node);
        assignRef(ref as Ref<HTMLButtonElement>, node);
      }}
    >
      <span className="rds-button__face">
        <span className="rds-button__icon" data-mirror={!loading && mirror ? 'true' : undefined} aria-hidden="true">
          {loading ? <Spinner /> : children}
        </span>
      </span>
      <span className="rds-button__status" role="status">
        {loading ? loadingLabel : ''}
      </span>
    </button>
  );
});

export default IconButton;
