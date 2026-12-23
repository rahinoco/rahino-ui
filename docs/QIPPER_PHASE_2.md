# Qipper phase 2 · integration notes

Baseline @rahinoco/ui 0.1.0, library ec306a5, showcase ea13cd6. All entries below are unreleased. The version in the development manifest is the baseline. Do not remove product adapters until a tested upgrade is pinned.

Run npm run build followed by npm run test:product for the independent React 19 browser fixture. It reads dist/index.js and dist/styles.css. Use RAHINO_PLAYWRIGHT_PATH for an external Playwright installation. Review /components/sidebar and /components/floating-panel in the sibling site.

| Component | Consumer contract | Independent browser case |
| --- | --- | --- |
| Sidebar | Pass surface="transparent" on desktop and footerLinks={[{ id, icon, label, href }]}. Omit unauthorized links. Map child routes to the fixed link currentId. Keep onNavigate and action for navigation and sign-out. | Fixed position on scroll, transparent surface, compact tooltip and Tab to exit |
| Modal | Set returnFocusRef to the intended destination. Native focus restoration remains the fallback. | Explicit target, disabled fallback and nested Escape |
| Button | aria-labelledby takes precedence over aria-label, then visible text. | Exact names including loading and icon |
| MetricCard | Use onClick on the card and independent controls in details. | Plain, tabIndex=0 and -1 parents, inner action, Enter and Space |
| FilterCard | Hover, keyboard focus or tapping a clipped title reveals it. Tap elsewhere on the card to select. | Two 192px variants, mixed script, touch without selection |
| DataTable | Set responsiveMode="priority" and minWidth in CSS pixels. Omitted priority or 'always' keeps a column essential. Larger numeric priority survives longer, ties drop from the end. Manual hiding still wins. hideBelow applies in default mode. | Seven tracks, one-pixel thresholds, selection, sorting, saved sizing and essential overflow |
| FloatingPanel | Use a button trigger, label, optional header/footer and children. Compose FloatingPanelItem with href or onClick, icon, description, time, unread and a sibling secondaryAction. Account, permissions, empty and loading content belong to the product. | Escape, exit transition with inert content, reopen, switch and outside focus |
| DatePicker | Persian digits by default. Pass textScript="latin" for the previous visual format. onChange.display and iso retain their contracts. | Date with time, ISO date-only string, new selection and ASCII payload |
| SegmentedControl | In tabs mode set orientation="vertical". Give each option a tabId and panelId and keep the external role=tabpanel mounted with aria-labelledby=tabId and hidden when inactive. | Seven narrow RTL tabs, disabled skip, arrows, Home and End |
| NumberInput | Set exact, value, textScript="fa", onValueChange and onStep(direction, decimal). Store the ASCII draft unchanged. Handle bounds, incomplete drafts and decimal arithmetic in the consumer. Native onChange describes the visible editor. | Persian initial value, mixed digits, trailing decimal, large exact step in both directions and form serialization |

For inventory keep name and stock essential, then assign code 5, location 4, unit 3, threshold 2 and part 1. In location mode make location essential too. Include all optional fields in renderExpandedRow. Width changes do not update the persisted layout.

After prerelease validation, check Qipper's route permissions and mobile navigation, modal-focus.spec.ts, row actions, dashboard and open panels. Retire each workaround separately after its product checks pass. No changes to the product or its lockfile are part of this batch.
