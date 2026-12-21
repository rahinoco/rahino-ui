# Changelog

Changes to `@rahinoco/rahino-ui` are grouped by package release. See the [versioning policy](https://github.com/rahinoco/rahino-ui/blob/main/VERSIONING.md) for release and migration rules.

## Unreleased

The first release is in preparation. No release date or published version has been assigned.

### Added

- React 19 components for actions, forms, navigation, date and time selection, data tables, dialogs and charts.
- Shared foundations for color, typography, spacing, motion and focus, with light and dark themes, system preferences and Persian RTL support.
- ES module entry points, TypeScript declarations, compiled styles and separate font and sidebar stylesheets.
- Public imports for charts, foundations, color resolution, component inventory and the Qippo catalog.

### Integration notes

- Install React 19 and React DOM 19 as peer dependencies. Import the main stylesheet once at the application root.
- Projects moving from a local source checkout should replace internal path aliases with documented package imports. Check for duplicate global styles and font registration.
- Standard keyboard focus uses a halo. Increased contrast adds a solid outline. Forced colors use the system highlight.

### Known limitations

- Two light-mode color combinations remain below the text contrast target on sunken backgrounds. These involve tertiary text and secondary text under the neutral pressed overlay.
- The build includes font files. Redistribution permission for IRANYekanX is pending confirmation.
