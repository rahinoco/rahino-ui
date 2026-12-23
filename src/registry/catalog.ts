import { accordionMetadata } from '../components/Accordion/Accordion.meta';
import { floatingPanelMetadata } from '../components/FloatingPanel/FloatingPanel.meta';
import { actionMenuMetadata } from '../components/ActionMenu/ActionMenu.meta';
import { animatedChevronMetadata } from '../components/AnimatedChevron/AnimatedChevron.meta';
import { avatarGroupMetadata } from '../components/Avatar/Avatar.meta';
import { avatarMetadata } from '../components/Avatar/Avatar.meta';
import { badgeMetadata } from '../components/Badge/Badge.meta';
import { breadcrumbMetadata } from '../components/Breadcrumb/Breadcrumb.meta';
import { buttonGroupMetadata } from '../components/ButtonGroup/ButtonGroup.meta';
import { buttonMetadata } from '../components/Button/Button.meta';
import { calendarMetadata } from '../components/Calendar/Calendar.meta';
import { cardMetadata } from '../components/Card/Card.meta';
import { cascaderMetadata } from '../components/Cascader/Cascader.meta';
import { chartMetadata } from '../components/Chart/Chart.meta';
import { checkboxMetadata } from '../components/Checkbox/Checkbox.meta';
import { confirmationMetadata } from '../components/ConfirmationModal/ConfirmationModal.meta';
import { dataTableMetadata } from '../components/DataTable/DataTable.meta';
import { dateFieldMetadata } from '../components/DateField/DateField.meta';
import { datePickerMetadata } from '../components/DatePicker/DatePicker.meta';
import { dialogMetadata } from '../components/Modal/Modal.meta';
import { errorStateMetadata } from '../components/ErrorBoundary/ErrorBoundary.meta';
import { fileUploadMetadata } from '../components/FileUpload/FileUpload.meta';
import { filterCardMetadata } from '../components/FilterCard/FilterCard.meta';
import { floatingActionBarMetadata } from '../components/FloatingActionBar/FloatingActionBar.meta';
import { gridMetadata } from '../components/MetricCard/MetricCard.meta';
import { iconButtonMetadata } from '../components/IconButton/IconButton.meta';
import { inputMetadata } from '../components/Input/Input.meta';
import { metricCardMetadata } from '../components/MetricCard/MetricCard.meta';
import { navigationMenuMetadata } from '../components/Sidebar/Sidebar.meta';
import { numberInputMetadata } from '../components/NumberInput/NumberInput.meta';
import { otpInputMetadata } from '../components/OtpInput/OtpInput.meta';
import { paginationMetadata } from '../components/DataTable/DataTable.meta';
import { pillMetadata } from '../components/Pill/Pill.meta';
import { progressMetadata } from '../components/Progress/Progress.meta';
import { progressStateMetadata } from '../components/ProgressState/ProgressState.meta';
import { progressStepperMetadata } from '../components/ProgressStepper/ProgressStepper.meta';
import { radioMetadata } from '../components/Radio/Radio.meta';
import { scrollbarMetadata } from '../components/Scrollbar/Scrollbar.meta';
import { searchMetadata } from '../components/Search/Search.meta';
import { segmentedControlMetadata } from '../components/SegmentedControl/SegmentedControl.meta';
import { selectMetadata } from '../components/Select/Select.meta';
import { sliderMetadata } from '../components/Slider/Slider.meta';
import { specialDeleteButtonMetadata } from '../components/SpecialDeleteButton/SpecialDeleteButton.meta';
import { statCardMetadata } from '../components/StatCard/StatCard.meta';
import { subTableMetadata } from '../components/SubTable/SubTable.meta';
import { switchMetadata } from '../components/Toggle/Toggle.meta';
import { textareaMetadata } from '../components/Textarea/Textarea.meta';
import { timeFieldMetadata } from '../components/TimeField/TimeField.meta';
import { timePickerMetadata } from '../components/TimePicker/TimePicker.meta';
import { toastMetadata } from '../components/Toast/Toast.meta';
import { toastViewportMetadata } from '../components/ToastViewport/ToastViewport.meta';
import { toggleButtonMetadata } from '../components/ToggleButton/ToggleButton.meta';
import { tooltipMetadata } from '../components/Tooltip/Tooltip.meta';
import { verticalStepperMetadata } from '../components/VerticalStepper/VerticalStepper.meta';
import { wheelPickerMetadata } from '../components/WheelPicker/WheelPicker.meta';
import type { InventoryCategory, InventoryItem, InventoryStatus } from './types';
export type { ComponentApproval, InventoryCategory, InventoryItem, InventoryStatus } from './types';

export function isApproved(item: InventoryItem): boolean {
  const review = item.approval;
  return Boolean(item.status === 'approved' && review?.accessibility === true &&
    review.reviewer.trim() && review.revision.trim() && review.evidence.trim() &&
    item.states?.length && item.states.every(state => review.states.includes(state)));
}

export const INVENTORY: InventoryItem[] = [
  pillMetadata,
  segmentedControlMetadata,
  // Foundations
  {
    id: 'color',
    name: 'Color',
    category: 'foundation',
    status: 'existing',
    extractedPath: 'docs/foundation/Color.md',
  },
  {
    id: 'typography',
    name: 'Typography',
    category: 'foundation',
    status: 'existing',
    extractedPath: 'docs/foundation/Typography.md',
  },
  {
    id: 'spacing',
    name: 'Spacing',
    category: 'foundation',
    status: 'existing',
    extractedPath: 'docs/foundation/Spacing.md',
  },
  {
    id: 'sizing',
    name: 'Sizing',
    category: 'foundation',
    status: 'existing',
    extractedPath: 'docs/foundation/Layout.md',
  },
  {
    id: 'radius',
    name: 'Border Radius',
    category: 'foundation',
    status: 'existing',
    extractedPath: 'docs/foundation/Radius.md',
  },
  {
    id: 'borders',
    name: 'Borders',
    category: 'foundation',
    status: 'existing',
    extractedPath: 'docs/foundation/Border.md',
  },
  {
    id: 'elevation',
    name: 'Shadows / Elevation',
    category: 'foundation',
    status: 'existing',
    extractedPath: 'docs/foundation/Veil & Shadow.md',
  },
  {
    id: 'motion',
    name: 'Motion',
    category: 'foundation',
    status: 'existing',
    extractedPath: 'docs/foundation/Motion.md',
  },
  {
    id: 'icons',
    name: 'Icons',
    category: 'foundation',
    status: 'existing',
    extractedPath: 'docs/foundation/Icons.md',
  },
  {
    id: 'breakpoints',
    name: 'Breakpoints',
    category: 'foundation',
    status: 'existing',
    extractedPath: 'src/styles/index.css',
  },
  {
    id: 'z-index',
    name: 'Z-index',
    category: 'foundation',
    status: 'missing',
    notes: 'Hardcoded z-[100], z-[220], z-[80] in overlays. No token scale.',
  },
  {
    id: 'accessibility',
    name: 'Accessibility',
    category: 'foundation',
    status: 'needs-review',
    notes: 'Some roles/labels exist; focus rings are ad hoc. Needs a11y pass.',
  },
  {
    id: 'rtl',
    name: 'RTL / Direction',
    category: 'foundation',
    status: 'extracted',
    notes: 'Default RTL. Input supports dir=ltr for credentials. Physical left/right still used in several fields.',
    knownIssues: ['Select chevron uses left-0 rather than logical start/end'],
  },

  // Primitives — extracted
  buttonMetadata,
  animatedChevronMetadata,
  toggleButtonMetadata,
  specialDeleteButtonMetadata,
  progressStateMetadata,
  progressStepperMetadata,
  toastViewportMetadata,
  buttonGroupMetadata,
  iconButtonMetadata,
  {
    id: 'link',
    name: 'Link',
    category: 'primitive',
    status: 'missing',
  },
  {
    id: 'text',
    name: 'Text',
    category: 'primitive',
    status: 'missing',
  },
  {
    id: 'heading',
    name: 'Heading',
    category: 'primitive',
    status: 'missing',
  },
  inputMetadata,
  numberInputMetadata,
  otpInputMetadata,
  textareaMetadata,
  {
    id: 'input-group',
    name: 'Input Group',
    category: 'primitive',
    status: 'existing',
    notes: 'Input has icon + endAdornment, not a general InputGroup primitive.',
    qipperSource: 'src/shared/ui/Input.tsx',
  },
  checkboxMetadata,
  radioMetadata,
  switchMetadata,
  sliderMetadata,
  cascaderMetadata,
  selectMetadata,
  {
    id: 'combobox',
    name: 'Combobox',
    category: 'primitive',
    status: 'existing',
    notes: 'Select now supports editable combobox/listbox behavior; arbitrary text and creation are excluded. Manual assistive-technology review pending.',
  },
  {
    id: 'autocomplete',
    name: 'Autocomplete',
    category: 'primitive',
    status: 'missing',
  },

  // Feedback
  {
    id: 'alert',
    name: 'Alert',
    category: 'feedback',
    status: 'missing',
  },
  toastMetadata,
  {
    id: 'notification',
    name: 'Notification',
    category: 'feedback',
    status: 'existing',
    qipperSource: 'src/widgets/layout/header/NotificationDrawer.tsx',
    notes: 'Lives in widgets (out of Phase 1 extract scope).',
  },
  progressMetadata,
  {
    id: 'spinner',
    name: 'Spinner',
    category: 'feedback',
    status: 'existing',
    notes: 'Inline SVG in Button loading + lucide Loader2 in DataFeedback.',
  },
  {
    id: 'skeleton',
    name: 'Skeleton',
    category: 'feedback',
    status: 'missing',
  },
  badgeMetadata,
  {
    id: 'status-indicator',
    name: 'Status Indicator',
    category: 'feedback',
    status: 'existing',
    qipperSource: 'src/features/tasks/components/task-details/StatusBadge.tsx',
    productSpecific: true,
    notes: 'Hardcoded TaskStatus enum. Do not extract until a tokenized status map exists.',
  },

  // Overlays
  floatingActionBarMetadata,
  dialogMetadata,
  {
    id: 'drawer',
    name: 'Drawer',
    category: 'overlay',
    status: 'existing',
    qipperSource: 'src/widgets/layout/header/NotificationDrawer.tsx',
    notes: 'Widget-level; not extracted.',
  },
  {
    id: 'popover',
    name: 'Popover',
    category: 'overlay',
    status: 'existing',
    notes: 'Ad hoc popovers in Select, TimePicker, DataTable column menu.',
  },
  tooltipMetadata,
  actionMenuMetadata,
  floatingPanelMetadata,
  {
    id: 'dropdown-menu',
    name: 'Dropdown Menu',
    category: 'overlay',
    status: 'existing',
    qipperSource: 'src/widgets/layout/header/HeaderProfileDropdown.tsx',
    notes: 'Product chrome, not extracted.',
  },
  {
    id: 'context-menu',
    name: 'Context Menu',
    category: 'overlay',
    status: 'missing',
  },
  {
    id: 'command-menu',
    name: 'Command Menu',
    category: 'overlay',
    status: 'existing',
    qipperSource: 'src/widgets/layout/header/CommandPalette.tsx',
    notes: 'Widget-level command palette. Out of Phase 1 extract scope.',
  },

  // Navigation
  breadcrumbMetadata,
  paginationMetadata,
  navigationMenuMetadata,
  {
    id: 'stepper',
    name: 'Stepper',
    category: 'navigation',
    status: 'existing',
    qipperSource: 'src/features/finance/components/create-ledger/CreateLedgerStepIndicator.tsx',
    productSpecific: true,
    notes: 'Fixed 4-step finance wizard. Do not extract.',
  },
  verticalStepperMetadata,

  // Data display
  chartMetadata,
  cardMetadata,
  avatarMetadata,
  avatarGroupMetadata,
  scrollbarMetadata,
  filterCardMetadata,
  dataTableMetadata,
  subTableMetadata,
  {
    id: 'list',
    name: 'List',
    category: 'data-display',
    status: 'missing',
  },
  accordionMetadata,
  {
    id: 'separator',
    name: 'Separator',
    category: 'data-display',
    status: 'missing',
  },
  metricCardMetadata,
  statCardMetadata,

  // Layout
  {
    id: 'container',
    name: 'Container',
    category: 'layout',
    status: 'existing',
    notes: '.container-xl utility in Qipper CSS; not a React primitive.',
  },
  {
    id: 'stack',
    name: 'Stack',
    category: 'layout',
    status: 'missing',
  },
  {
    id: 'flex',
    name: 'Flex',
    category: 'layout',
    status: 'missing',
  },
  gridMetadata,
  {
    id: 'divider',
    name: 'Divider',
    category: 'layout',
    status: 'missing',
  },

  // Specialized
  datePickerMetadata,
  dateFieldMetadata,
  timeFieldMetadata,
  wheelPickerMetadata,
  calendarMetadata,
  {
    id: 'date-range-picker',
    name: 'Date Range Picker',
    category: 'specialized',
    status: 'missing',
  },
  timePickerMetadata,
  fileUploadMetadata,
  searchMetadata,
  errorStateMetadata,
  confirmationMetadata,

  // Explicitly NOT in shared DS (Qipper product)
  {
    id: 'qipper-logo',
    name: 'Qipper Logo',
    category: 'specialized',
    status: 'existing',
    qipperSource: 'src/shared/ui/QipperLogo.tsx',
    productSpecific: true,
    notes: 'Product wordmark. Not extracted into rahino-ui.',
  },
  {
    id: 'eldora-devices',
    name: 'Device frames (Eldora UI)',
    category: 'specialized',
    status: 'existing',
    qipperSource: 'src/shared/ui/eldoraui/',
    productSpecific: true,
    notes: 'Login marketing mockups. Not a DS primitive.',
  },
  {
    id: 'app-chrome',
    name: 'App chrome (Sidebar, Header, Mobile nav)',
    category: 'layout',
    status: 'existing',
    qipperSource: 'src/widgets/layout/',
    productSpecific: true,
    notes: 'Out of Phase 1 source folders. Documented for later reconciliation.',
  },
];

export const NOT_FOR_SHARED_SYSTEM = INVENTORY.filter((item) => item.productSpecific);

export function inventoryByCategory(category: InventoryCategory) {
  return INVENTORY.filter((item) => item.category === category);
}

export function inventoryByStatus(status: InventoryStatus) {
  return INVENTORY.filter((item) => item.status === status);
}

export { CHART_INVENTORY } from './charts';
