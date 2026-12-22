# Component registry

Canonical data lives in `src/registry/catalog.ts` (imported by the docs workbench).

Do not add empty component files to satisfy this list.

Use the [catalog](../src/registry/catalog.ts) for current records and the [main entry](../src/index.ts) for runtime exports. Component folders own their metadata. The catalog aggregates these records with foundation and planning entries. Use the inventory subpath for tooling.

## Approval

An approved record needs a reviewer, revision, review evidence, accessibility sign-off and coverage of every declared state. Reviewers must check the state list against the actual API and verify the evidence. A successful build alone grants no approval. Reset the status to needs-review when the approved scope changes.

Run npm run build followed by npm run test:registry to verify records and source paths.
