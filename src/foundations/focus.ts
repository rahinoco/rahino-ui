/** Shared focus treatment. Keep the opaque ring for increased contrast and system colors. */
export const focusCss = `
:root {
  --ref-color-plum-625-alpha-75: rgb(130 68 101 / 75%);
  --ref-color-plum-350-alpha-75: rgb(225 143 189 / 75%);
  --ref-color-plum-675: #88176F;
  --ref-color-plum-675-alpha-85: rgb(136 23 111 / 85%);
  --ref-blur-5: 5px;
  --ref-blur-6: 6px;
  --ref-spread-negative-025: -0.25px;
  --rds-focus-spread: var(--ref-spread-negative-025);
}
:root, .rds-stage {
  --rds-focus-blur: var(--ref-blur-5);
  --rds-color-focus-halo: var(--ref-color-plum-675-alpha-85);
  --rds-focus-duration: var(--ref-motion-duration-150);
  --rds-focus-easing: var(--ref-motion-easing-curve-02);
  --rds-focus-geometry: 0 0 var(--rds-focus-blur) var(--rds-focus-spread);
  --rds-focus-shadow: var(--rds-focus-geometry) var(--rds-color-focus-halo);
  --rds-focus-shadow-error: var(--rds-focus-geometry) var(--rds-color-status-error-fg);
  --rds-focus-shadow-success: var(--rds-focus-geometry) var(--rds-color-status-success-fg);
  /* Standard focus uses the halo. Reserve the solid color for the contrast overrides below. */
  --rds-focus-outline: var(--rds-focus-ring-width) solid transparent;
  --rds-focus-transition: box-shadow var(--rds-focus-duration) var(--rds-focus-easing);
}
@media (prefers-color-scheme: dark) {
  :root:not([data-rds-theme="light"]) { --rds-focus-blur: var(--ref-blur-6); --rds-color-focus-halo: var(--ref-color-plum-350-alpha-75); }
}
:root[data-rds-theme="dark"], .rds-stage:is([data-rds-theme="dark"], [data-appearance="dark"]) {
  --rds-focus-blur: var(--ref-blur-6); --rds-color-focus-halo: var(--ref-color-plum-350-alpha-75);
}
@media (prefers-reduced-motion: reduce) {
  :root, .rds-stage { --rds-focus-duration: var(--ref-motion-duration-0); }
}
:is(:root, .rds-stage):is([data-rds-contrast="more"], [data-contrast="more"]) {
  --rds-focus-outline: var(--rds-focus-ring-width) solid var(--rds-color-focus-ring);
}
@media (prefers-contrast: more), (forced-colors: active) {
  :root, .rds-stage {
    --rds-focus-outline: var(--rds-focus-ring-width) solid var(--rds-color-focus-ring);
    --rds-focus-duration: var(--ref-motion-duration-0);
  }
}
@media (forced-colors: active) {
  :root, .rds-stage {
    --rds-focus-shadow: none;
    --rds-focus-shadow-error: none;
    --rds-focus-shadow-success: none;
    --rds-focus-outline: var(--rds-focus-ring-width) solid Highlight;
  }
}
.rds-focus { transition: var(--rds-focus-transition); }
.rds-focus[data-focus-tone="error"] { --rds-focus-shadow: var(--rds-focus-shadow-error); }
.rds-focus[data-focus-tone="success"] { --rds-focus-shadow: var(--rds-focus-shadow-success); }
.rds-focus:focus-visible { outline: var(--rds-focus-outline); outline-offset: var(--rds-focus-offset); box-shadow: var(--rds-focus-shadow); }
`.trim();
