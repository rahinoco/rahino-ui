import type { InventoryItem } from '../../registry/types';

export const avatarMetadata = {
  id: 'avatar',
  name: 'Avatar',
  category: 'data-display',
  status: 'needs-review',
  qipperSource: 'src/widgets/dashboard/components/PersianAvatar.tsx',
  exportName: 'Avatar',
  extractedPath: 'src/components/Avatar/Avatar.tsx',
  variants: ['photo', 'initial', 'unnamed', 'with name', 'with name and secondary text'],
  states: ['loading image', 'loaded image', 'failed image', 'no image'],
  designDecisionsNeeded: ['Owner approval of the Avatar recipe and states'],
  notes: 'Standalone and labeled identity for lists, account summaries and profiles. See docs/AVATAR_USAGE.md.',
} satisfies InventoryItem;

export const avatarGroupMetadata = {
  id: 'avatar-group',
  name: 'Avatar Group',
  category: 'data-display',
  status: 'needs-review',
  exportName: 'AvatarGroup',
  extractedPath: 'src/components/Avatar/Avatar.tsx',
  variants: ['overlapping stack', 'stack with overflow', 'overflow only'],
  states: ['empty', 'single member', 'all members visible', 'overflow'],
  designDecisionsNeeded: ['Owner approval of the Avatar Group recipe and states'],
  notes: 'Compact summaries of team members, collaborators and assignees. See docs/AVATAR_USAGE.md.',
} satisfies InventoryItem;
