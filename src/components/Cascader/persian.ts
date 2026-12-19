import type { CascaderLabels } from './cascader-types';

const number = (n: number) => n.toLocaleString('fa-IR');
const items = (n: number) => number(n) + ' مورد';

export const CASCADER_LABELS_FA: CascaderLabels = {
  search: (name) => (name ? 'جستجو در ' + name : 'جستجو'),
  back: 'بازگشت',
  loading: 'در حال دریافت',
  loadingMore: 'در حال دریافت موارد بیشتر',
  loadMore: 'نمایش بیشتر',
  error: 'دریافت فهرست ممکن نشد.',
  retry: 'تلاش دوباره',
  empty: 'نتیجه‌ای پیدا نشد.',
  selectedCount: (n) => items(n) + ' انتخاب شده',
  breadcrumbLabel: 'مسیر',
  chipsLabel: 'انتخاب‌ها',
  removeChip: (label) => 'حذف ' + label,
  pathSeparator: '/',
  rootLevel: 'سطح اول',
  itemCount: items,
  branchAffordance: 'زیرمجموعه',
  selectedState: 'انتخاب شده',
  partiallySelectedState: 'انتخاب بخشی از موارد',
  columnsLabel: 'سطح‌ها',
  actionsLabel: 'عملیات',
  submenuAffordance: 'باز کردن منو',
  panelLabel: 'گزینه‌ها',
  keyboardHint: (mode, dir) => {
    const [next, back] = dir === 'rtl' ? ['چپ', 'راست'] : ['راست', 'چپ'];
    return (
      'کلید ' +
      next +
      ' برای باز کردن ' +
      (mode === 'columns' ? 'ستون بعد' : 'شاخه') +
      ' و کلید ' +
      back +
      (mode === 'tree' ? ' برای بستن شاخه' : ' برای بازگشت')
    );
  },
  rootAnnouncement: (n) => 'سطح اول، ' + items(n),
  expandedAnnouncement: (label, n) => label + ' باز شد، ' + items(n),
  collapsedAnnouncement: (label) => label + ' بسته شد',
  levelAnnouncement: (label, depth, n) => label + '، سطح ' + number(depth) + '، ' + items(n),
  resultsAnnouncement: (n) => number(n) + ' نتیجه',
  maxReachedAnnouncement: (n) => 'حداکثر ' + items(n) + ' قابل انتخاب است.',
  cascadeAnnouncement: (label, n, selected) =>
    label + ' و ' + items(n) + (selected ? ' انتخاب شدند' : ' از انتخاب خارج شدند'),
  searchingAnnouncement: 'در حال جستجو',
};
