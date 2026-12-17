"use client";

import { useReducedMotion } from "framer-motion";
import NumberFlow from "@number-flow/react";
import { type ReactNode, useMemo, useSyncExternalStore } from "react";
import { cn } from "../../../lib/cn";

/** Subset of `Intl.NumberFormatOptions` supported by NumberFlow */
export interface ChartStatFlowFormat {
  notation?: "standard" | "compact";
  compactDisplay?: "short" | "long";
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  minimumIntegerDigits?: number;
  minimumSignificantDigits?: number;
  maximumSignificantDigits?: number;
  style?: "decimal" | "percent" | "currency";
  currency?: string;
  currencyDisplay?: "symbol" | "narrowSymbol" | "code" | "name";
  unit?: string;
  unitDisplay?: "short" | "long" | "narrow";
}

export const defaultChartStatFlowFormat: ChartStatFlowFormat = {
  notation: "standard",
  maximumFractionDigits: 0,
};

function formatStatValue(
  value: number,
  formatOptions: ChartStatFlowFormat,
  locale?: string,
  prefix?: string,
  suffix?: string
): string {
  const formatted = new Intl.NumberFormat(locale, formatOptions).format(
    value
  );
  return `${prefix ?? ""}${formatted}${suffix ?? ""}`;
}

const NUMBER_FLOW_TAG = "number-flow-react";

function subscribeNumberFlowElement(onChange: () => void) {
  if (typeof customElements === "undefined") {
    return () => undefined;
  }
  let cancelled = false;
  customElements.whenDefined(NUMBER_FLOW_TAG).then(() => {
    if (!cancelled) {
      onChange();
    }
  });
  return () => {
    cancelled = true;
  };
}

const getNumberFlowElementReady = () =>
  typeof customElements !== "undefined" &&
  Boolean(customElements.get(NUMBER_FLOW_TAG));

/** The server never has the element, so hydration always starts from `false`. */
const getNumberFlowElementReadyOnServer = () => false;

/**
 * Whether `<number-flow-react>` is registered. Hydration-safe: the first
 * client render matches the server (plain text), then switches to NumberFlow.
 * Reading `customElements` in initial state made pages with several
 * server-rendered stat flows (pie / ring centres) fail to hydrate.
 */
export function useNumberFlowElementReady(): boolean {
  return useSyncExternalStore(
    subscribeNumberFlowElement,
    getNumberFlowElementReady,
    getNumberFlowElementReadyOnServer
  );
}

export interface ChartStatFlowProps {
  value: number;
  label: string;
  formatOptions?: ChartStatFlowFormat;
  locale?: string;
  animated?: boolean;
  prefix?: string;
  suffix?: string;
  valueClassName?: string;
  labelClassName?: string;
  icon?: ReactNode;
}

/**
 * Shared value + label stack using NumberFlow (same layout as pie / ring centers).
 * Parent should provide flex alignment and sizing when needed.
 */
export function ChartStatFlow({
  value,
  label,
  formatOptions = defaultChartStatFlowFormat,
  locale,
  animated = true,
  prefix,
  suffix,
  valueClassName = "text-2xl font-bold",
  labelClassName = "text-xs",
  icon,
}: ChartStatFlowProps) {
  const reducedMotion = useReducedMotion();
  const numberFlowReady = useNumberFlowElementReady();
  // NumberFlow parses each digit with parseInt, which only accepts Latin digits.
  const supportsNumberFlow = useMemo(
    () => new Intl.NumberFormat(locale, formatOptions).resolvedOptions().numberingSystem === "latn",
    [locale, formatOptions]
  );
  const staticValue = useMemo(
    () => formatStatValue(value, formatOptions, locale, prefix, suffix),
    [value, formatOptions, locale, prefix, suffix]
  );

  return (
    <>
      {icon ? (
        <div className="rds-charts-v2__stat-icon">
          {icon}
        </div>
      ) : null}
      <span className={cn("tabular-nums", valueClassName)}>
        {numberFlowReady && supportsNumberFlow ? (
          <NumberFlow
            animated={animated && !reducedMotion}
            format={formatOptions}
            locales={locale}
            isolate
            prefix={prefix}
            suffix={suffix}
            value={value}
            willChange
          />
        ) : (
          staticValue
        )}
      </span>
      <span className={cn("mt-0.5 text-chart-label", labelClassName)}>
        {label}
      </span>
    </>
  );
}

ChartStatFlow.displayName = "ChartStatFlow";
