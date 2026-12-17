"use client";

import type { ReactNode } from "react";
import { cn } from "../../../../lib/cn";
import { intFmt } from "../chart-formatters";

export interface TooltipRow {
  /** Stable series key for associating a custom row with its chart indicator. */
  dataKey?: string;
  color: string;
  label: string;
  value: string | number;
}

export interface TooltipContentProps {
  title?: string;
  rows: TooltipRow[];
  /** Optional additional content (e.g., markers) */
  children?: ReactNode;
}

export interface TooltipHeaderProps {
  children: ReactNode;
  className?: string;
}

/**
 * Popover-style header row: medium-weight label separated from the body by a
 * full-width border. Use it at the top of custom `ChartTooltip` `content`.
 */
export function TooltipHeader({ children, className }: TooltipHeaderProps) {
  return (
    <div
      className={cn(
        "rds-charts-v2__tooltip-header",
        className
      )}
    >
      {children}
    </div>
  );
}

TooltipHeader.displayName = "TooltipHeader";

export function TooltipContent({ title, rows, children }: TooltipContentProps) {
  const hasBody = rows.length > 0 || Boolean(children);
  return (
    <div>
      {title && <TooltipHeader>{title}</TooltipHeader>}
      {hasBody && (
        <div className="rds-charts-v2__tooltip-body">
          {rows.length > 0 && (
            <div className="rds-charts-v2__tooltip-rows">
              {rows.map((row) => (
                <div
                  className="rds-charts-v2__tooltip-row"
                  key={row.dataKey ?? `${row.label}-${row.color}`}
                >
                  <div className="rds-charts-v2__tooltip-label">
                    <span
                      className="rds-charts-v2__tooltip-dot"
                      style={{ backgroundColor: row.color }}
                    />
                    <span className="truncate text-chart-tooltip-muted">
                      {row.label}
                    </span>
                  </div>
                  <span className="rds-charts-v2__tooltip-value">
                    {typeof row.value === "number"
                      ? intFmt(row.value)
                      : row.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {children && (
            <div
              className={
                rows.length > 0
                  ? "rds-charts-v2__tooltip-extra"
                  : "rds-charts-v2__tooltip-extra"
              }
            >
              {children}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

TooltipContent.displayName = "TooltipContent";

export default TooltipContent;
