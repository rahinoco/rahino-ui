# RDS Versioning Policy

`@rahinoco/rahino-ui` is an independent npm package for Qipper, Qippo and other Rahino products.
Components, tokens, foundations, themes, styles and utilities share one [SemVer](https://semver.org/) version: `MAJOR.MINOR.PATCH`.
Version numbers communicate consumer impact, not development effort or commit count.
## Version increments

| Increment | Decision criteria | Examples |
| --- | --- | --- |
| MAJOR | Backward-incompatible change | Removed prop/token, incompatible redesign, changed default or layout contract |
| MINOR | Backward-compatible addition or enhancement | New component, optional variant, token, compatible visual improvement, deprecation |
| PATCH | Backward-compatible correction | Bug fix, RTL fix, incorrect animation or approved-design correction |
| NONE | No distributed package or public contract change | Docs, showcase-only changes, development tooling |

- Assess public exports, types, props, tokens (names, values and semantics), CSS, themes, behavior, layout, accessibility and RTL.
- Visual and behavioral changes can be breaking without an API change. If consumers must adapt to preserve the supported contract, classify as breaking.
- Compare all changes against the last release; choose the highest applicable increment and reset lower digits.

## Before 1.0.0

- Nothing has been released yet. Keep `0.1.0` until the first intentional release; do not bump for ongoing work.
- After the first release, use PATCH for compatible fixes and MINOR for additions or breaking changes; explicitly document breaks.
- Release `1.0.0` when the public contract is defined, approved and ready for stability guarantees.

## Release process

- Develop in RDS; use the component showcase for review. Validate builds, types, tokens, interactions, responsiveness, RTL, light/dark modes and visual regressions.
- For consumer-facing changes, publish a prerelease (e.g. `0.2.0-beta.1`, npm tag `beta`), then test it in an actual consuming product before stable publication.
- On approval, synchronize `package.json` and `package-lock.json`, update `CHANGELOG.md` (including migration notes for breaks), validate and create the matching Git tag `v<version>`.
- Publish immutable versions through the approved npm-compatible registry; keep prereleases off `latest`. Never reuse a released version or move its tag.

## Consumer upgrades

- Products consume RDS as a dependency, not copied source. Pin exact versions and commit lockfiles.
- Publishing RDS must not automatically upgrade products. Each product upgrades independently after testing and approval.
- If an upgrade fails, restore the previous tested dependency version and lockfile.

## Agent rules
- Before versioning, inspect release history and cumulative changes; report baseline, proposed version, increment, rationale and breaking changes. Escalate uncertainty to the owner.
- Never bump, tag, publish or upgrade consumers without explicit authorization. Implementation, component approval, package release and product adoption are separate decisions.
