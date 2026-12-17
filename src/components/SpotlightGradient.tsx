import './spotlight-gradient.css';

/** Shared falloff for chart and surface spotlights. The caller supplies the color and geometry. */
export function SpotlightGradient({ id }: { id: string }) {
  return <radialGradient id={id} className="rds-spotlight-gradient">
    <stop offset="0%" style={{ stopOpacity: 'var(--rds-opacity-data-spotlight-center)' }} />
    <stop offset="30%" style={{ stopOpacity: 'var(--rds-opacity-data-spotlight-inner)' }} />
    <stop offset="65%" style={{ stopOpacity: 'var(--rds-opacity-data-spotlight-outer)' }} />
    <stop offset="100%" style={{ stopOpacity: 'var(--rds-opacity-data-spotlight-edge)' }} />
  </radialGradient>;
}
