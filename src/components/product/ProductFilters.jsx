import { X } from 'lucide-react';
import Button from '../common/Button';

const PRICE_RANGES = [
  { label: 'Under 500', min: '', max: '500' },
  { label: '500 - 1500', min: '500', max: '1500' },
  { label: '1500 - 3000', min: '1500', max: '3000' },
  { label: 'Over 3000', min: '3000', max: '' },
];

const ITEM_BASE =
  'w-full rounded-lg px-3 py-2 text-left text-sm transition-colors';
const ITEM_IDLE =
  'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800';
const ITEM_ACTIVE =
  'bg-primary-50 font-semibold text-primary-700 dark:bg-primary-900/40 dark:text-primary-200';

function FilterGroup({ title, children }) {
  return (
    <section className="border-t border-slate-100 pt-5 first:border-0 first:pt-0 dark:border-slate-800">
      <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {title}
      </h4>
      {children}
    </section>
  );
}

export default function ProductFilters({
  filters,
  categories = [],
  brands = [],
  onChange,
  onReset,
  onClose,
}) {
  const hasFilters = Boolean(
  filters.query ||
  filters.category ||
  filters.brand ||
  filters.minPrice !== '' ||
  filters.maxPrice !== '' ||
  filters.sort
);

  return (
    <aside className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Filters</h3>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <FilterGroup title="Category">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onChange({ category: '' })}
            className={`${ITEM_BASE} ${filters.category === '' ? ITEM_ACTIVE : ITEM_IDLE}`}
          >
            All categories
          </button>
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => onChange({ category })}
              className={`${ITEM_BASE} ${filters.category === category ? ITEM_ACTIVE : ITEM_IDLE}`}
            >
              {category}
            </button>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Brand">
        <div className="max-h-56 space-y-1 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => onChange({ brand: '' })}
            className={`${ITEM_BASE} ${filters.brand === '' ? ITEM_ACTIVE : ITEM_IDLE}`}
          >
            All brands
          </button>
          {brands.map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() => onChange({ brand })}
              className={`${ITEM_BASE} ${filters.brand === brand ? ITEM_ACTIVE : ITEM_IDLE}`}
            >
              {brand}
            </button>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Price range">
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            inputMode="numeric"
            placeholder="Min"
            value={filters.minPrice}
            onChange={(event) => onChange({ minPrice: event.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <span className="text-sm text-slate-400">to</span>
          <input
            type="number"
            min="0"
            inputMode="numeric"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(event) => onChange({ maxPrice: event.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {PRICE_RANGES.map((range) => {
            const active =
              filters.minPrice === range.min && filters.maxPrice === range.max;

            return (
              <button
                key={range.label}
                type="button"
                onClick={() => onChange({ minPrice: range.min, maxPrice: range.max })}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/40 dark:text-primary-200'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      <Button variant="outline" fullWidth onClick={onReset} disabled={!hasFilters}>
        Clear filters
      </Button>
    </aside>
  );
}
