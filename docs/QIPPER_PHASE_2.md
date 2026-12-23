# Qipper phase 2 · integration notes

Baseline @rahinoco/ui 0.1.0, library ec306a5, showcase ea13cd6. Target release 0.2.0. FilterCard also supports environments without FontFaceSet. The product test checks mount, cleanup and loadingdone remeasurement. Do not remove product adapters until a tested upgrade is pinned.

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

## Review a63f166 v2 · 0.2.0

The first ten items above were reported against npm 0.1.0. Run npm run build, npm run test:product and npm run test:fields from the library. Browser evidence below uses Chromium 151.0.7922.34 with React 19. The supplied field-probe was run against the saved pre-change build and the updated dist with only module paths adapted.

### 11. Numeric fields and human-readable time

| Case | 0.1.0 | Working build |
| --- | --- | --- |
| Date and time in the provided probe | 1405/10/02 12:30 and 12:30 | ۱۴۰۵/۱۰/۰۲ ۱۲:۳۰ and ۱۲:۳۰ |
| Ordinary Input with textScript only | Native text | Same native text. Opt into numericMode to use the new contract |
| Native NumberInput and Persian digits | Browser rejects them | Native mode unchanged. Use exact for localized decimal drafts |
| OTP, segmented dates and times | Local display | Preserved. Explicit numerals override inherited digits |
| Editing 23 in the middle | No shared localized editor | Insert 1 then 2 to get ۲۱۲۳, ASCII 2123, caret 3 |

```tsx
<NumeralsProvider numerals="arabext">
  <Input numericMode="decimal" name="amount" value={amount} onValueChange={setAmount} />
  <Input type="tel" numericMode="digits" name="mobile" defaultValue="0912" />
  <NumberInput exact value={stock} onValueChange={setStock} onStep={stepStock} />
  <TimePicker value={time} onChange={setTime} />
  <DatePicker value={day} numerals="latn" />
</NumeralsProvider>
```

The provider controls numeric editors, picker displays, OTP, segmented fields, date/time wheels and Jalali calendar digits. arabext is the default. Explicit numerals wins over textScript and inherited preferences. The provider does not change application language, arbitrary labels, business data or global DOM. Pass numerals="latn" for Latin OTP in an English view. Use ordinary text for identifiers and international phone formats with spaces. Textarea preserves original code points and uses the font's ss01 feature where available.

Use string values and onValueChange for numeric drafts. Native onChange still receives the actual editor event and may see uncommitted text. Never submit that event as a normalized quantity. Mixed Persian, Arabic and ASCII digits, minus and decimal signs normalize without floating point conversion. Group separators reject the edit. Empty strings, signs, trailing decimal points and zeros are drafts, not proof of business validity. Validate initial values and completed quantities in the product. A single hidden successful control provides the ASCII value under name. Disabled inputs are excluded. Uncontrolled reset restores defaultValue, controlled reset belongs to the form owner. Test form serialization before retiring ReceiptLineCard and finance adapters.

### 12. Active field visibility

The dialog listens once on its root. The active scrollport is selected from the focused field's ancestors. At short heights the whole dialog content scrolls. Its existing safe-area padding stays in effect. For ordinary pages attach useFocusedFieldVisibility(scrollRootRef, { top: stickyHeaderRef, bottom: actionBarRef }) to the actual scroll container. Reserve enough trailing scroll space in the page for covered fields.

With the supplied 390 × 844 to 390 × 440 probe, the active input previously stayed at y=587–627 outside the body (88–372) until typing. It now sits at y=306–346 before typing and stays there after input. The separate visual-only test overrides visualViewport.height and dispatches resize with the layout unchanged. The tests also exercise Tab, multiline caret visibility and a search field with an error. Neither simulation opens a physical keyboard.

Pending device validation: iOS Safari and Android Chrome, Persian and Latin keyboards, regular and modal forms, keyboard Next/Previous, zoom, autofill, actual IME, and screen reader feedback. Product integration and lockfile changes follow prerelease testing.
