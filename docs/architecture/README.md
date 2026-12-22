# Package boundaries and migration

The working tree after the legacy lab removal is the starting point for this migration. The baseline describes the compiled package at that point. It tracks named exports, value or type classification, CSS custom property names and entry file sizes. Sizes exclude imported chunks. The check does not compare complete TypeScript signatures or prove visual equivalence.

## Consumer changes

Use the root or the [component entries](components.md) with the shared stylesheet. Prefer the charts subpath. The charts-v2 alias resolves to the same module.

The [approved export moves](./api-migrations.json) map old root names to their new package subpaths. Migrate imports before adopting this release.

```tsx
import { Button } from '@rahinoco/ui/button';
import { FOUNDATION_GUIDES } from '@rahinoco/ui/docs';
import { INVENTORY } from '@rahinoco/ui/inventory';
import '@rahinoco/ui/styles.css';
```

## Ownership

- React components and shared behavior live in src/components. Each module owns its use cases and implementation. Registered modules keep review metadata alongside their code. Internal helpers stay outside the public entry list.
- src/charts owns the chart implementation. Maintain compatibility with both chart entry names.
- src/documentation owns typed documentation, while docs contains prose and migration guides. src/registry aggregates [component records](../INVENTORY.md). Both TypeScript directories stay inside src for declaration generation.
- The frontend owns site rendering, Tailwind scanning of the showcase and historical material. Do not import its archive from production code.
- Changes to token sources require the existing generation and validation workflow. Compatibility aliases remain until their consumers migrate.

The four internal modules are ChartSpotlight, DataFeedback, FloatingPopover and SpotlightGradient. ErrorBoundary and StatCard retain their existing root exports for compatibility. Avoid adding standalone entries for deprecated modules.

The library build reads component entry points from package.json. The frontend Vite resolver uses the same map. Update the frontend TypeScript paths alongside new package exports. The CSS import order in vite.config.ts preserves the existing cascade independently of the order of JS chunks.

## Styling boundaries

The canonical tokens feed the generated foundation stylesheet. Tailwind utility aliases in `src/styles/index.css` consume those tokens directly. Shared CSS for field sizes, field surfaces and linear tracks belongs in `src/primitives`. Keep component-specific values in their local recipe. The CSS baseline excludes exactly 200 retired color aliases. The registry check rejects reintroducing those namespaces in the compiled stylesheet.

## Verification

Run npm run build, npm run test:api, npm run test:registry and npm run test:package. The original baseline is immutable by default. Review API changes separately before changing migration rules. Run the frontend build and browser checks when changing shared styles or exports. Human review remains mandatory for component states.

After building, run `npm run test:controls` with Playwright and Chrome installed. The fixture uses the compiled JS and CSS to exercise Accordion, Radio, Toggle, Slider, NumberInput, Search, Tooltip and both progress indicators in light and dark themes with RTL and LTR. Set `RAHINO_CHROME_PATH` when Chrome is outside the default locations.

Run `node scripts/audit/consumer-size.mjs` after building to compare a named Button import from the root with individual component entries. This is a Vite production ES build with React and React DOM externalized. It includes imported JavaScript chunks and excludes stylesheet and font assets.

## Release gates

Verify font redistribution rights, consumer migrations, visual results and the release version before publishing. Measure real consumer bundles including dependencies before setting size limits.
