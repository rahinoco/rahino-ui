const slots = [1, 2, 3, 4, 5, 6, 7, 8] as const;
const dataColors = (family: string, count: number) =>
  slots.slice(0, count).map(slot => `var(--rds-color-data-${family}-0${slot})`);

export const chartPalettes = {
  categorical: dataColors('categorical', 8),
  sequential: dataColors('sequential', 5),
  diverging: dataColors('diverging', 5),
  brand: dataColors('brand', 8),
  semantic: [
    'var(--rds-color-data-positive)',
    'var(--rds-color-status-warning-solid)',
    'var(--rds-color-data-negative)',
    'var(--rds-color-status-info-solid)',
  ],
} satisfies Record<string, readonly string[]>;

export type ChartPalette = keyof typeof chartPalettes;
