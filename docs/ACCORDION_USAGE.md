# Accordion

Use Accordion for related sections people can scan by heading and open as needed. Use the default `single` mode for support answers or a focused review. Use `multiple` for independent details users may want to see together, such as warehouse preparation and delivery coordination. Keep information required for the current task visible on the page.

```tsx
import { Accordion, AccordionItem } from '@rahinoco/rahino-ui';

<Accordion mode="multiple" defaultExpandedIds={['warehouse']} headingLevel={3}>
  <AccordionItem value="warehouse" label="آماده‌سازی در انبار">
    بسته‌بندی انجام شده است.
  </AccordionItem>
  <AccordionItem value="delivery" label="هماهنگی تحویل">
    زمان تحویل در جزئیات سفارش ثبت شده است.
  </AccordionItem>
</Accordion>
```

- Start closed by default, or pass `defaultExpandedIds` to open relevant items initially. Pass `expandedIds` and `onExpandedChange` to own the state in the parent. Both modes allow closing every item. Use stable, unique item values.
- Use the default `solid` variant for standalone items. Use `variant="plain"` to show the surrounding surface through the accordion, with feedback on the header during interaction.
- Use `variant="veil"` with `veil={{ background: 'controlled', environment }}` on a backdrop where you have checked text, control, and focus contrast. Supply the active `VeilEnvironment` for the surface. Choose `background: 'unknown'` if the backdrop varies unpredictably. The Veil resolver picks the opaque fallback for unknown backdrops, higher contrast, reduced transparency, forced colors, or unavailable backdrop blur.
- Set `headingLevel` to fit the document outline. Keep labels short and place links and form controls inside the panel. Add `region` selectively for substantial panels that benefit from a named landmark.
- Use `disabled` when an item needs to remain visible and is temporarily unavailable. Explain the reason in visible copy. Collapsing keeps panel content mounted and makes it inert, so local form state survives reopening. If a form needs to exclude collapsed fields from validation or submission, manage that in the form.
- Enter and Space toggle the focused header. Tab and Shift+Tab follow document order. Up and Down wrap between enabled headers in the same accordion, and Home and End go to the first and last enabled headers. The layout inherits direction, so the chevron stays at inline-end and points down or up in both directions. The OS reduced-motion preference is honored, and `reduceMotion` can also be set explicitly.

## Design decisions

The [Data Table disclosure](../src/components/DataTable/DataTable.tsx) supplied the vertical chevron, surface relationship and natural-height reveal. The accordion heading contains a native disclosure button styled by the Accordion recipe and reuses the vertical chevron. Its panel animates on the foundation feedback duration and standard easing, and expanded content stays mounted so controls can keep their state. The Veil variant uses the shared level 400 VeilPanel without lift.

The [showcase](/components/accordion) covers all three variants, both expansion modes, disabled and interactive states, RTL/LTR, light and dark appearance, and the reduced-transparency fallback. Design approval is pending before product adoption.

## Reference review

| Reference | Pattern reviewed and Rahino decision |
| --- | --- |
| [IBM Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/accordion/guidelines) | Offers layout and icon alignment choices. Its default end chevron and down/up states align with the existing Rahino disclosure. |
| [Microsoft Fluent 2](https://fluent2.microsoft.design/components/web/react/core/accordion/usage) | Starts closed, defaults to one open section and allows multiple when appropriate. Rahino offers both and uses a consistent chevron position. |
| [Adobe Spectrum](https://opensource.adobe.com/spectrum-web-components/components/accordion/) | Supports single and multiple expansion, per-item disabling, configurable heading levels and keyboard navigation. Rahino uses these behaviors with a single size. |
| [GOV.UK](https://design-system.service.gov.uk/components/accordion/) | Supports initial and remembered expansion and advises against hiding essential content or disabling sections. Rahino makes initial expansion explicit and reserves disabled for visible temporary unavailability. |
| [Scottish Government Design System](https://designsystem.gov.scot/components/accordion) | Supports multiple open sections and an open/close-all control. Rahino supports comparing panels and leaves bulk controls to page composition. |
| [Radix Primitives](https://www.radix-ui.com/primitives/docs/components/accordion) | Provides controlled and uncontrolled state, vertical arrow navigation and animated content height. Rahino uses these interactions with vertical layout. |

Sonnat, another existing Rahino reference, documents product-derived row patterns. Its public catalog provided local context for promoting the Data Table disclosure, with no accordion guidance found. The heading and toggle relationships follow the WAI-ARIA pattern, including selective named regions. [Sonnat row patterns](https://www.sonnat.design/components/divar/rows-introduction) · [WAI-ARIA Accordion pattern](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/)
