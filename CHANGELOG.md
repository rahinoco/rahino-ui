# Changelog

Changes to `@rahinoco/ui` are grouped by package release. See the [versioning policy](https://github.com/rahinoco/rahino-ui/blob/main/VERSIONING.md) for release and migration rules.

## 0.1.0

First public npm package for Rahino products.

### Breaking changes

Import reference content and page helpers from `@rahinoco/ui/docs` and inventory data and types from `@rahinoco/ui/inventory`. [Migration list](https://github.com/rahinoco/rahino-ui/blob/main/docs/architecture/api-migrations.json).

The stylesheet no longer includes the 200 retired color aliases or the old product theme variables. Use Rahino semantic color roles for adaptive surfaces, text and borders. Keep fixed artwork colors in the consuming application.

### Fixed

- Centered Latin digits in XS Badge counters while retaining the 17px height and Persian numeral alignment.

### Added

- Individual imports for active component modules, including the scrollbar hook. The charts entry keeps the charts-v2 alias.
- Registry checks for component sources, exports, review states and approval evidence.
- React 19 components for actions, forms, navigation, date and time selection, data tables, dialogs and charts.
- Shared foundations for color, typography, spacing, motion and focus, with light and dark themes, system preferences and Persian RTL support.
- ES module entry points, TypeScript declarations, compiled styles and separate font and sidebar stylesheets.
- Public imports for charts, foundations, color resolution, component inventory and documentation.

### Integration notes

- Install React 19 and React DOM 19 as peer dependencies. Import the main stylesheet once at the application root.
- Projects moving from a local source checkout should replace internal path aliases with documented package imports. Check for duplicate global styles and font registration.
- Standard keyboard focus uses a halo. Increased contrast adds a solid outline. Forced colors use the system highlight.

### Known limitations

- Two light-mode color combinations remain below the text contrast target on sunken backgrounds. These involve tertiary text and secondary text under the neutral pressed overlay.
- Font redistribution approval covers the bundled fonts in this package.
