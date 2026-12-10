# Avatar and Avatar Group

Status is proposed for design review. The frontend showcase is available at `/components/avatar` and `/components/avatar-group`.

## Reference patterns

- The internal Qippo Avatar snapshot uses six circular footprints and offers photo, initials, and icon treatments. Qipper records a product-level `PersianAvatar` in the dashboard. Rahino keeps Qippo’s footprints and binds the recipe to shared Rahino typography, spacing, and colors. [Qippo Avatar](../src/qippo/Avatar.tsx) · [Qippo recipe](../src/qippo/qippo.css) · [Qipper inventory](../src/inventory/catalog.ts)
- Fluent uses circular individual avatars and compact overlapping groups with an exact hidden count. Its base avatars are static. [Fluent Avatar](https://fluent2.microsoft.design/components/web/react/core/avatar/usage) · [Fluent Avatar Group](https://fluent2.microsoft.design/components/web/react/core/avatargroup/usage)
- Atlassian documents a `+N` summary and recommends a descriptive list label and an accessible name for each identity. [Atlassian Avatar Group](https://atlassian.design/components/avatar-group/usage)

## Size, typography, and spacing

| Size | Diameter | Initial | Name | Secondary | Name gap | Group overlap |
| --- | ---: | --- | --- | --- | ---: | ---: |
| `xs` | 24 px | `caption-sm` | `label-sm` | `caption-sm` | 6 px | 6 px |
| `sm` | 32 px | `caption-sm` | `label-sm` | `caption-sm` | 8 px | 6 px |
| `md` (default) | 40 px | `label-sm` | `label-md` | `caption-sm` | 8 px | 8 px |
| `lg` | 48 px | `title-sm` | `title-sm` | `caption-md` | 12 px | 8 px |
| `xl` | 56 px | `title-md` | `title-md` | `caption-md` | 12 px | 12 px |
| `2xl` | 64 px | `heading-section` | `title-md` | `caption-md` | 12 px | 12 px |

- `Avatar` crops a photo to a circle and displays the first Unicode letter of the name during loading, on failure, or when the source is omitted. Latin initials use a single uppercase letter when available. Non-letter prefixes are skipped. Names without a letter use the person icon. The fallback uses `surface.sunken` and `ink.primary` in both themes.
- `AvatarLabel` places the avatar at inline start and centers it vertically against the text block. Names and secondary text wrap independently. The lines use their role line heights with zero extra space between them. Names use `ink.primary` and secondary text uses `ink.secondary`.
- `AvatarGroup` shows members in supplied order. The first is at inline start and paints above later members. A 2 px `surface.base` ring separates touching faces. The count sits 4 px beyond the last visible member and widens as needed. Its type is at least `label-sm` in size. The layout mirrors with inherited direction and wraps when needed.

## Use cases and accessibility

- Use `Avatar` in an assignee cell or account header. Its accessible name is the full name across photo and fallback states. Set `decorative` when adjacent content already provides the identity. Supply `unknownLabel` when the default Persian label needs localization.
- Use `AvatarLabel` for a person row in a directory or account menu. Add `secondaryText` for a role or team. The avatar is decorative and assistive technology reads the visible identity once.
- Use `AvatarGroup` to summarize collaborators or assignees. Provide a descriptive `label` and stable member IDs. `maxVisible` defaults to three and counts people before the separate overflow marker. Set it to zero for a count-only summary. A group with zero members renders nothing. The count is static and announced as additional people. Set `locale="en"` for English count text and digits. Direction comes from the surrounding layout.

```tsx
<Avatar name="مریم احمدی" src={photo} />
<AvatarLabel name="Leila Farahani" secondaryText="Product designer" size="lg" />
<AvatarGroup members={members} size="sm" maxVisible={3} label="اعضای تیم" />
```
