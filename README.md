# Rahino Design System (RDS)

`@rahinoco/ui` provides React components, design tokens, themes and utilities for Qipper, Qippo and other Rahino products.

[Component showcase](https://design.rahino.co) · [Source](https://github.com/rahinoco/rahino-ui) · [Changelog](CHANGELOG.md)

## Install

The npm package name is `@rahinoco/ui`.

Use React 19 and React DOM 19 with a bundler that supports ES modules and CSS imports. TypeScript declarations and compiled styles are included. No Tailwind plugin or RDS source alias is required.

Pin the version approved for your product. Install version 0.2.0 with npm.

```sh
npm install --save-exact "@rahinoco/ui@0.2.0"
```

Commit both the package manifest and lockfile. Each product adopts updates independently.

## First component

Import the stylesheet once in the application entry point. Mount one theme provider at the root. This example uses a Persian interface and delegates the save action to the product.

```tsx
import { Button, ThemeProvider } from '@rahinoco/ui';
import '@rahinoco/ui/styles.css';

export function App({ onSave }: { onSave: () => void }) {
  return (
    <ThemeProvider>
      <main className="rahino-ui" lang="fa" dir="rtl">
        <Button type="button" onClick={onSave}>ذخیره</Button>
      </main>
    </ThemeProvider>
  );
}
```

For a fully Persian application, set `lang="fa"` and `dir="rtl"` on the document root so content rendered outside the main container inherits the same direction. Use `dir="ltr"` for left-to-right interfaces.

### Themes and typography

- `ThemeProvider` reads saved appearance preferences and synchronizes the document theme. For a predictable initial mode without persistence, use `persist={false}` with `defaultMode="light"`, `"dark"` or `"system"`.
- The main stylesheet includes utilities, shared styles and font faces. The `rahino-ui` root class disables synthetic font styles. Check global styles and font loading during integration.
- The standalone `fonts.css` entry is for applications that only need font registration. Avoid importing it alongside the full stylesheet.

## Public imports

Append the following paths to `@rahinoco/ui`. Use the package root for shared components, hooks and theme APIs.

| Path | Purpose |
| --- | --- |
| [Component entries](docs/architecture/components.md) | Individual React imports using the shared stylesheet |
| `/styles.css` | Main compiled stylesheet |
| `/fonts.css` | Standalone font registration |
| `/sidebar`, `/sidebar.css` | Sidebar components and standalone styles |
| `/charts`, `/charts-v2` | Chart components and helpers |
| `/foundations` | Foundation values, formatting and contrast utilities |
| `/color-resolver` | Color resolution and appearance preferences |
| `/inventory` | Component inventory |
| `/docs` | Documentation pages and API descriptions |

Avoid deep imports from `src` or `dist`. Internal file names can change between builds.

## Develop and verify

Use Node.js 22.18 or later in the Node 22 series and npm. From the library checkout, run these commands in order.

```sh
npm ci
npm run typecheck
npm run test:foundations
npm run test:color-resolver
npm run build
npm run test:registry
npm run test:api
npm run test:package
# With Playwright and Chromium available
npm run test:product
npm run test:fields
```

The build checks token freshness, compiles JavaScript and CSS, and generates declarations. The package check creates a local archive and tests all public imports in a temporary Vite project using installed dependencies. It does not publish anything.

For component review, check out `rahino-ui-frontend` beside `rahino-ui`. Run `npm ci` and `npm run dev` in the frontend directory. Update the showcase and [usage guides](https://github.com/rahinoco/rahino-ui/tree/main/docs) with component changes. Review keyboard navigation, responsive layouts, RTL, both themes and interaction states before approval.

Read the [Foundation guides](docs/foundation/README.md). Edit foundation sources in `src/foundations/canonical/master-tokens/`. Run `npm run tokens:build` after source changes and `npm run tokens:check` to validate the generated files. Review known contrast findings separately.

## Releases and upgrades

Follow the [versioning policy](https://github.com/rahinoco/rahino-ui/blob/main/VERSIONING.md). Test a prerelease in a consuming product before stable publication. Review the changelog for migration steps and verify the product build before merging an upgrade. To roll back, restore the previous tested manifest and lockfile together and run `npm ci`.

## License and distribution

The package is marked `UNLICENSED`. No public license is granted. The current build includes IRANYekanX and Roboto Condensed font assets. Redistribution of these fonts in this public npm package is approved. Separate use remains subject to their respective licenses.
