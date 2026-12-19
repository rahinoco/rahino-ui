export { cn } from '@/lib/cn';
export * from './components/Cascader';
export {
  Sidebar, type SidebarGroupParent, type SidebarHubParent, type SidebarItem, type SidebarLink, type SidebarProps,
} from '@/components/Sidebar';
export { FIELD } from '@/tokens/fieldTokens';
export { useMediaQuery } from '@/hooks/useMediaQuery';
export { useScrollbarHover } from '@/hooks/useScrollbarHover';
export {
  formatMoney,
  formatMoneyCompact,
  formatMoneyWithLabel,
  type MoneyInput,
} from '@/utils/currency';
export {
  formatJalaliDate,
  formatJalaliDateShort,
  formatJalaliDateTime,
  formatJalaliTime,
} from '@/utils/date';
export { hasWesternDigits, toPersianDigits } from '@/utils/persianDigits';
export {
  applyDocumentTheme,
  getSystemTheme,
  persistAppearance,
  readPersistedAppearance,
  resolveTheme,
  ThemeProvider,
  UI_PRODUCTS,
  UI_STORAGE_KEY,
  useOptionalTheme,
  useTheme,
  type PersistedAppearance,
  type ThemeContextValue,
  type ThemeProviderProps,
  type UiBrand,
  type UiProduct,
  type UiTheme,
  type UiThemeMode,
} from '@/theme';

export { default as AppearanceControls } from '@/components/AppearanceControls';
export { default as AuthShell, type AuthShellProps } from '@/components/AuthShell';
export {
  default as Badge, BadgeStack, BADGE_PLACEMENTS,
  type BadgeProps, type BadgeAppearance, type BadgeColor, type BadgeShape, type BadgeSize,
  type BadgePlacement, type BadgeOverlap, type BadgeOffset, type BadgeStackProps,
} from '@/components/Badge';
export { Breadcrumb, type BreadcrumbLink, type BreadcrumbGroup, type BreadcrumbProps, type BreadcrumbSize, type BreadcrumbTrailProps } from '@/components/Breadcrumb';
export {
  Chart, type ChartColorSlot, type ChartCurve, type ChartDomain, type ChartLabels,
  type ChartLegend, type ChartPalette, type ChartPoint, type ChartProps, type ChartSeries,
} from '@/components/Chart';
export { default as Button, type ButtonProps } from '@/components/Button';
export { Accordion, AccordionItem, type AccordionMode, type AccordionVariant, type AccordionProps, type AccordionItemProps } from '@/components/Accordion';
export type { ButtonAppearance, ButtonIntent, ButtonSize, ButtonRadius } from '@/components/Button';
export { ButtonGroup, type ButtonGroupProps, type ButtonGroupCommand, type ButtonGroupLayout, type ButtonGroupRows, type ResponsiveButtonGroupProps } from '@/components/ButtonGroup';
export { default as IconButton, type IconButtonProps } from '@/components/IconButton';
export { SpecialDeleteButton, type SpecialDeleteButtonProps } from '@/components/SpecialDeleteButton';
export { default as ToggleButton, type ToggleButtonProps } from '@/components/ToggleButton';
export { Tooltip, TooltipPopup, TOOLTIP_PLACEMENTS, type TooltipPlacement, type TooltipProps } from '@/components/Tooltip';
export {
  ActionMenu, type ActionMenuProps, type ActionMenuTriggerProps, type ActionMenuEntry,
  type ActionMenuAction, type ActionMenuGroup, type ActionMenuSubmenu,
} from '@/components/ActionMenu';
export { ACTION_MENU_PLACEMENTS, type ActionMenuPlacement, type ActionMenuAlignment } from '@/components/actionMenuPosition';
export {
  Avatar, AvatarLabel, AvatarGroup,
  type AvatarSize, type AvatarFallbackTone, type AvatarProps, type AvatarLabelProps, type AvatarGroupMember, type AvatarGroupProps,
} from '@/components/Avatar';
export {
  FloatingActionBar,
  FloatingActionBarGroup,
  FloatingActionBarText,
  type FloatingActionBarGroupProps,
  type FloatingActionBarProps,
} from '@/components/FloatingActionBar';
export { Pill, PillLabel, PillGroup, type PillProps, type PillGroupProps, type PillGroupOption, type PillSize } from '@/components/Pill';
export { SegmentedControl, type SegmentedControlProps, type SegmentedControlOption } from '@/components/SegmentedControl';
export {
  default as Card, CARD_SPOTLIGHT_INTENSITIES, CARD_SPOTLIGHT_RADII,
  type CardProps, type CardSpotlightProps, type CardSpotlightColor,
} from '@/components/Card';
export { default as Checkbox, type CheckboxProps, type CheckboxType } from '@/components/Checkbox';
export { Toggle, type ToggleProps, type ToggleSize, type ToggleVariant } from '@/components/Toggle';
export { default as ConfirmationModal, type ConfirmationModalProps } from '@/components/ConfirmationModal';
export {
  DataEmptyState,
  DataErrorState,
  DataLoadingState,
  type DataEmptyStateProps,
  type DataErrorStateProps,
  type DataLoadingStateProps,
} from '@/components/DataState';
export {
  Calendar,
  CalendarDayButton,
  type CalendarCaptionLayout,
  type CalendarDateRange,
  type CalendarMatcher,
  type CalendarProps,
  type CalendarSystem,
} from '@/components/Calendar';
export { default as DatePicker, type DatePickerChangePayload, type DatePickerProps } from '@/components/DatePicker';
export { default as DateTimePicker, type DateTimePickerProps } from '@/components/DateTimePicker';
export { DefinitionRow, SpecRow, type DefinitionRowProps, type SpecRowProps } from '@/components/DefinitionRow';
export { default as ErrorBoundary, type ErrorBoundaryProps } from '@/components/ErrorBoundary';
export {
  default as FormField,
  FieldError,
  FieldLabel,
  FormRow,
  type FieldErrorProps,
  type FieldLabelProps,
  type FormFieldProps,
  type FormRowProps,
} from '@/components/FormField';
export { InlineNotice, type InlineNoticeProps } from '@/components/InlineNotice';
export { Toast, type ToastCountdownTone, type ToastProps, type ToastVariant } from '@/components/Toast';
export { ToastViewport, type ToastEntry, type ToastViewportProps } from '@/components/ToastViewport';
export { default as Input, type InputProps } from '@/components/Input';
export { default as NumberInput, type NumberInputProps } from '@/components/NumberInput';
export { default as OtpInput, type OtpInputProps } from '@/components/OtpInput';
export {
  DrillDownList,
  MetricCard,
  MetricCardGrid,
  METRIC_TONE,
  normalizeMetricTone,
  type DrillDownItem,
  type MetricCardGridProps,
  type MetricCardHeader,
  type MetricCardPeriod,
  type MetricCardProps,
  type MetricCardSize,
  type MetricLayout,
  type MetricTone,
} from '@/components/MetricCard';
export {
  ChoiceTile,
  default as Modal,
  ModalFormCard,
  type ChoiceTileProps,
  type ModalFormCardProps,
  type ModalProps,
  type ModalSize,
} from '@/components/Modal';
export { default as PageHeader, type PageHeaderProps } from '@/components/PageHeader';
export {
  CircularProgress, CircularProgressStatus, LinearProgress,
  type CircularProgressProps, type CircularProgressStatusProps, type LinearProgressProps,
  type ProgressSize, type ProgressStatus,
} from '@/components/Progress';
export { ProgressState, type ProgressStateProps, type ProgressStateStatus, type ProgressStateVariant } from '@/components/ProgressState';
export {
  Slider, type SliderAppearance, type SliderColor, type SliderOrientation, type SliderProps,
  type SliderRangeValue, type SliderSelection, type SliderSize, type SliderTick,
} from '@/components/Slider';
export {
  ProgressStepper, type ProgressStepperCurrentStatus, type ProgressStepperProps, type ProgressStepperStep,
  type ProgressStepperStatusDisplay, type ProgressStepperStatusPlacement, type ProgressStepperVariant,
} from '@/components/ProgressStepper';
export {
  VerticalStepper,
  type VerticalStepperChecklistStep,
  type VerticalStepperChecklistSubstep,
  type VerticalStepperIndicator,
  type VerticalStepperProps,
  type VerticalStepperStatus,
  type VerticalStepperStep,
  type VerticalStepperSubstep,
  type VerticalStepperSubstepStatus,
} from '@/components/VerticalStepper';
export {
  default as PageShell,
  SurfacePanel,
  type PageShellProps,
  type SurfacePanelProps,
} from '@/components/PageShell';
export { default as RadioGroup, RadioPills, type RadioGroupProps, type RadioOption, type RadioPillsProps } from '@/components/RadioGroup';
export { Radio, type RadioProps, type RadioVariant } from '@/components/Radio';
export { default as SectionHeader, type SectionHeaderProps } from '@/components/SectionHeader';
export { HorizontalAnimatedChevron, VerticalAnimatedChevron, type AnimatedChevronProps } from '@/components/AnimatedChevron';
export {
  default as Select, SelectFilterGroup, type SelectFilterGroupProps, type SelectOption, type SelectProps,
} from '@/components/Select';
export { FileUpload, FileUploadModal, type FileUploadLabels, type FileUploadProps, type FileUploadModalProps, type FileUploadVariant } from '@/components/FileUpload';
export {
  useFileUpload, type UseFileUploadOptions, type FileUploadController, type FileUploadEntry,
  type FileUploadHandler, type FileUploadMode, type FileUploadRejection, type FileUploadStatus,
} from '@/components/useFileUpload';
export { default as Search, type SearchOption, type SearchProps } from '@/components/Search';
export { SegmentedPills, type PillOption, type SegmentedPillsProps } from '@/components/SegmentedPills';
export { default as StatCard } from '@/components/StatCard';
export {
  default as Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  type TableColumn,
  type TableProps,
} from '@/components/Table';
export {
  default as Tabs,
  SegmentedTabs,
  UnderlineTabs,
  type TabItem,
  type TabsProps,
  type UnderlineTabsProps,
} from '@/components/Tabs';
export { default as Textarea, type TextareaProps } from '@/components/Textarea';
export { default as TimePicker, type TimePickerProps } from '@/components/TimePicker';
export {
  DATA_TABLE_PAGE_SIZES,
  DATA_TABLE_VARIANT,
  DataTable,
  DateCell,
  NumberCell,
  PersonCell,
  QipperTable,
  exportTableCsv,
  MoneyCell,
  MonoIdCell,
  PrimarySecondaryCell,
  RowActionCell,
  TextCell,
  TypeBadgeCell,
  type DataTableColumn,
  type DataTableFeatures,
  type DataTableFilter,
  type DataTableLayout,
  type DataTableProps,
  type DataTableQuery,
  type DataTableRowKey,
  type DataTableSelection,
  type DataTableVariant,
} from '@/components/DataTable';
export { SubTable, SubTableList, type SubTableListProps, type SubTableProps } from '@/components/SubTable';

export {
  INVENTORY,
  inventoryByCategory,
  inventoryByStatus,
  NOT_FOR_SHARED_SYSTEM,
  type InventoryCategory,
  type InventoryItem,
  type InventoryPresence,
  type InventoryStatus,
} from '@/inventory/catalog';
export { inventoryWithQippo } from '@/inventory/withQippo';
export { DECISIONS, getDecision, type DecisionOutcome, type DecisionStatus, type DesignDecision } from '@/decisions';
export { RELEASE, RELEASE_NOTE } from '@/contracts/release';
export { anchorsOf, pageByPath, type ContractBlock, type ContractPage, type ContractSection } from '@/contracts/blocks';
export { BUTTON_LIMITS, BUTTON_PROPS, CONFIRMATION_PROPS, MODAL_LIMITS, MODAL_PROPS } from '@/contracts/componentApi';
export { BUTTON_DOC_PAGE, COMPONENT_DOC_PAGES, COMPONENT_INDEX_PAGE, DIALOG_DOC_PAGE } from '@/contracts/componentGuide';
export { CONTENT_PAGES } from '@/content/pages';
export { DEVELOP_PAGES } from '@/development/guide';
export { GOVERNANCE_PAGES } from '@/governance/guide';
export {
  COMPARISON_REGISTRY,
  comparisonReviewQueue,
  getComparison,
  type ComparisonEntry,
  type ComparisonPresence,
  type ComparisonSourceId,
  type ComparisonSourceMeta,
  type SourceAvailability,
} from '@/comparison/registry';
export {
  QIPPO_CATALOG,
  QIPPO_REVIEW_FIRST,
  getQippoComponent,
  qippoByPresence,
  type QippoComponentRef,
  type QippoConfidence,
  type QippoPresence,
} from '@/qippo/catalog';
export { QIPPO_FIGMA, QIPPO_KIT_SECTIONS, qippoFigmaUrl } from '@/qippo/figma';
export { VeilPanel } from '@/foundations/VeilPanel';
export {
  CONTROL_SIZE,
  CONTRAST_REFERENCE,
  DENSITY,
  FONT_FAMILY,
  FONT_FILES,
  FOUNDATION_MANIFEST,
  INK,
  LIFT,
  MOTION_DURATION,
  MOTION_EASING,
  RADIUS,
  SPACE_REF,
  SPACE_ROLE,
  STATUS,
  SURFACE,
  TYPE_ROLES,
  VEIL_TIER,
  contrastRatio,
  formatGrouped,
  formatMoneyDisplay,
  formatPercent,
  liftShadow,
  readVeilEnvironment,
  resolveVeil,
  type TypeRole,
  type VeilEnvironment,
  type VeilRequest,
  type VeilResolution,
} from '@/foundations';
export { QIPPO_OBSERVED_TOKENS } from '@/qippo/tokens';
export {
  QippoSelect,
  type QippoSelectOption,
  type QippoSelectProps,
  type QippoSelectSize,
} from '@/qippo/Select';
export { QippoInput, type QippoInputProps, type QippoInputSize } from '@/qippo/Input';
export {
  QippoCheckbox,
  type QippoCheckboxProps,
  type QippoCheckboxType,
} from '@/qippo/Checkbox';
export {
  QippoRadio,
  type QippoRadioOption,
  type QippoRadioProps,
  type QippoRadioType,
} from '@/qippo/Radio';
export { QippoSwitch, type QippoSwitchProps, type QippoSwitchSize } from '@/qippo/Switch';
export { QippoTabs, type QippoTabItem, type QippoTabsProps } from '@/qippo/Tabs';
export {
  QippoSegmented,
  type QippoSegmentedOption,
  type QippoSegmentedProps,
  type QippoSegmentedSize,
} from '@/qippo/Segmented';
export {
  QippoAvatar,
  type QippoAvatarProps,
  type QippoAvatarSize,
  type QippoAvatarType,
} from '@/qippo/Avatar';
export { QippoCard, type QippoCardProps } from '@/qippo/Card';
export { QippoOtp, type QippoOtpProps, type QippoOtpTone } from '@/qippo/Otp';
export {
  QippoSnackbar,
  type QippoSnackbarProps,
  type QippoSnackbarTone,
} from '@/qippo/Snackbar';
export {
  RahinoInput,
  RahinoSelect,
  type RahinoInputProps,
  type RahinoSelectOption,
  type RahinoSelectProps,
} from '@/rahino';

export { BORDER_WIDTH, FOCUS_RING_GEOMETRY, DURATION, EASING, SCALE, TRANSLATION, FULL_RADIUS_CSS, SHADOW, SPACE, SPACING, VEIL, BREAKPOINTS, PAGE_GRID, PAGE_MAX_WIDTH, LINE_HEIGHT, TEXT_LAYOUT, TYPOGRAPHY, TYPOGRAPHY_BY_SCRIPT, REFERENCE, FOUNDATION_GUIDES, resolveContext } from '@/foundations';
export { ACTION_BRAND_BG, ACTION_BRAND_FG, BRAND, DATA_CATEGORICAL_TOKENS, DATA_SEQUENTIAL_TOKENS, DATA_DIVERGING_TOKENS, DATA_CATEGORICAL, DATA_SEQUENTIAL, DATA_DIVERGING, DATA_ON_FILL, EDGE, FOCUS_RING, HIGH_CONTRAST, INTERACTION, INTERACTION_SELECTED_SURFACE, LINK_FG, SCRIM } from '@/foundations/color';
export type { TypographyRole, TypographyStyle, TypographyProfile, FoundationSettings, FoundationEnvironment } from '@/foundations';

export { resolveColorContext, resolveColor, applyColorPreferences, FOUNDATION_CONTRAST_REVIEW } from '@/foundations';
export type { ColorTokenName, ColorPreferences, ColorEnvironment, ColorContext, ColorPreferenceController } from '@/foundations';

export { FOUNDATION_INTERACTION_CONTRAST_REVIEW } from '@/foundations';
export { ICONOGRAPHY } from '@/foundations';
export { FIELD_WIDTH, TOUCH_TARGET } from '@/foundations';
export { DateField, type DateFieldProps, type DateFieldFormat } from './components/DateField';
export { TimeField, type TimeFieldProps } from './components/TimeField';
export { WheelPicker, DateWheelPicker, TimeWheelPicker, type WheelPickerProps, type WheelColumn, type WheelOption, type DateWheelPickerProps, type TimeWheelPickerProps } from './components/WheelPicker';
export { type TimeValue, type DateParts, type DateTimeNumerals, dateParts, dateFromParts, daysInMonth, dateWithin, normalizeDigits, displayDigits, validTime } from './utils/dateTime';
