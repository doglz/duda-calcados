import { useState } from 'react';
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { Product } from '../data/products';
import { ProductCard } from './ProductCard';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'sale';

export interface CatalogFilters {
  brand: 'Todas' | 'Nike' | 'Adidas';
  category: string;
  gender: string;
  size: number | null;
  onlySale: boolean;
  onlyCombo: boolean;
}

interface CatalogSectionProps {
  products: Product[];
  filters: CatalogFilters;
  sortBy: SortOption;
  searchQuery: string;
  favorites: string[];
  onChangeFilters: (next: CatalogFilters) => void;
  onChangeSort: (next: SortOption) => void;
  onClearSearch: () => void;
  onToggleFavorite: (productId: string) => void;
  onSelectProduct: (product: Product, colorwayIndex: number) => void;
}

const BRANDS: ('Todas' | 'Nike' | 'Adidas')[] = ['Todas', 'Nike', 'Adidas'];
const CATEGORIES = ['Todos', 'Streetwear', 'Esportivo', 'Casual'];
const GENDERS = ['Todos', 'Feminino', 'Masculino', 'Unissex'];
const SIZES = [34, 35, 36, 37, 38, 39, 40, 41, 42, 43];
const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'featured', label: 'Destaques' },
  { value: 'price-asc', label: 'Menor Preço' },
  { value: 'price-desc', label: 'Maior Preço' },
  { value: 'sale', label: 'Ofertas & Combo' },
];

export function CatalogSection({
  products,
  filters,
  sortBy,
  searchQuery,
  favorites,
  onChangeFilters,
  onChangeSort,
  onClearSearch,
  onToggleFavorite,
  onSelectProduct,
}: CatalogSectionProps) {
  const [showSidebar, setShowSidebar] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [sortMenuOpen, setSortMenuOpen] = useState(false);

  const activeSortLabel =
    SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label ?? 'Destaques';

  const activeFilterCount =
    (filters.brand !== 'Todas' ? 1 : 0) +
    (filters.category !== 'Todos' ? 1 : 0) +
    (filters.gender !== 'Todos' ? 1 : 0) +
    (filters.size !== null ? 1 : 0) +
    (filters.onlySale ? 1 : 0) +
    (filters.onlyCombo ? 1 : 0);

  const hasActiveFilter = activeFilterCount > 0 || searchQuery.trim().length > 0;

  const resetAllFilters = () => {
    onChangeFilters({
      brand: 'Todas',
      category: 'Todos',
      gender: 'Todos',
      size: null,
      onlySale: false,
      onlyCombo: false,
    });
    onClearSearch();
  };

  const breadcrumbLabel = filters.onlyCombo
    ? 'Combo 2 por R$ 100'
    : filters.brand !== 'Todas'
      ? `Tênis ${filters.brand}`
      : filters.onlySale
        ? 'Ofertas'
        : filters.gender !== 'Todos'
          ? filters.gender
          : filters.category !== 'Todos'
            ? filters.category
            : 'Todos os Tênis';

  const filterSidebarContent = (
    <div className="flex flex-col">
      {/* Brand Group (Nike / Adidas) */}
      <div className="border-b border-[#cacacb] pb-5">
        <h3 className="mb-3 text-[16px] font-medium leading-[1.5] text-[#111111]">
          Marca
        </h3>
        <div className="flex flex-col items-start gap-2">
          {BRANDS.map((brand) => {
            const active = filters.brand === brand;
            return (
              <button
                key={brand}
                type="button"
                onClick={() => onChangeFilters({ ...filters, brand })}
                className={`cursor-pointer text-[14px] font-medium leading-[1.5] transition-colors ${
                  active
                    ? 'text-[#111111] underline underline-offset-4'
                    : 'text-[#707072] hover:text-[#111111]'
                }`}
              >
                {brand === 'Todas' ? 'Todas as Marcas' : brand}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Group */}
      <div className="border-b border-[#cacacb] py-5">
        <h3 className="mb-3 text-[16px] font-medium leading-[1.5] text-[#111111]">
          Estilo
        </h3>
        <div className="flex flex-col items-start gap-2">
          {CATEGORIES.map((cat) => {
            const active = filters.category === cat && !filters.onlyCombo;
            return (
              <button
                key={cat}
                type="button"
                onClick={() =>
                  onChangeFilters({ ...filters, category: cat, onlyCombo: false })
                }
                className={`cursor-pointer text-[14px] font-medium leading-[1.5] transition-colors ${
                  active
                    ? 'text-[#111111] underline underline-offset-4'
                    : 'text-[#707072] hover:text-[#111111]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Gender Group */}
      <div className="border-b border-[#cacacb] py-5">
        <h3 className="mb-3 text-[16px] font-medium leading-[1.5] text-[#111111]">
          Gênero
        </h3>
        <div className="flex flex-col items-start gap-2">
          {GENDERS.map((g) => {
            const active = filters.gender === g;
            return (
              <button
                key={g}
                type="button"
                onClick={() => onChangeFilters({ ...filters, gender: g })}
                className={`cursor-pointer text-[14px] font-medium leading-[1.5] transition-colors ${
                  active
                    ? 'text-[#111111] underline underline-offset-4'
                    : 'text-[#707072] hover:text-[#111111]'
                }`}
              >
                {g}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size Grid BR */}
      <div className="border-b border-[#cacacb] py-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[16px] font-medium leading-[1.5] text-[#111111]">
            Numeração (BR)
          </h3>
          {filters.size !== null && (
            <button
              type="button"
              onClick={() => onChangeFilters({ ...filters, size: null })}
              className="cursor-pointer text-[12px] font-medium text-[#707072] underline"
            >
              Limpar
            </button>
          )}
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {SIZES.map((s) => {
            const active = filters.size === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() =>
                  onChangeFilters({ ...filters, size: active ? null : s })
                }
                className={`h-10 cursor-pointer border text-[14px] font-medium transition-colors ${
                  active
                    ? 'border-[#111111] bg-[#111111] text-white'
                    : 'border-[#cacacb] bg-white text-[#111111] hover:border-[#111111]'
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Promo & Combo Toggles */}
      <div className="flex flex-col gap-3 py-5">
        <h3 className="text-[16px] font-medium leading-[1.5] text-[#111111]">
          Promoções
        </h3>
        <label className="flex cursor-pointer items-center gap-2.5 text-[14px] font-medium text-[#111111]">
          <input
            type="checkbox"
            checked={filters.onlyCombo}
            onChange={(e) =>
              onChangeFilters({ ...filters, onlyCombo: e.target.checked })
            }
            className="h-4 w-4 accent-[#111111]"
          />
          <span className="text-[#d30005]">Combo 2 por R$ 100</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-[14px] font-medium text-[#111111]">
          <input
            type="checkbox"
            checked={filters.onlySale}
            onChange={(e) =>
              onChangeFilters({ ...filters, onlySale: e.target.checked })
            }
            className="h-4 w-4 accent-[#111111]"
          />
          <span>Apenas com Desconto</span>
        </label>
      </div>
    </div>
  );

  return (
    <section id="catalogo" className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
      {/* Compact Non-Sticky Catalog Header */}
      <div className="border-b border-[#e5e5e5] pb-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-[22px] font-medium leading-[1.2] text-[#111111] sm:text-[32px]">
              {breadcrumbLabel}{' '}
              <span className="text-[16px] font-normal text-[#707072] sm:text-[22px]">
                ({products.length})
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => setShowSidebar((v) => !v)}
              className="hidden cursor-pointer items-center gap-2 text-[15px] font-medium text-[#111111] hover:text-[#707072] lg:inline-flex"
            >
              <span>{showSidebar ? 'Ocultar Filtros' : 'Mostrar Filtros'}</span>
              <SlidersHorizontal className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[30px] border border-[#cacacb] bg-white px-3.5 text-[13px] font-medium text-[#111111] lg:hidden"
            >
              <span>Filtros{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setSortMenuOpen((v) => !v)}
                aria-haspopup="listbox"
                aria-expanded={sortMenuOpen}
                className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-medium text-[#111111] hover:text-[#707072] sm:text-[15px]"
              >
                <span className="hidden sm:inline">Ordenar:</span>
                <span>{activeSortLabel}</span>
                <ChevronDown
                  className={`h-4 w-4 text-[#111111] transition-transform ${
                    sortMenuOpen ? 'rotate-180' : ''
                  }`}
                  strokeWidth={2}
                />
              </button>
              {sortMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setSortMenuOpen(false)}
                  />
                  <div
                    role="listbox"
                    className="absolute right-0 top-full z-30 mt-2 w-48 border border-[#cacacb] bg-white py-1"
                  >
                    {SORT_OPTIONS.map((opt) => {
                      const active = opt.value === sortBy;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => {
                            onChangeSort(opt.value);
                            setSortMenuOpen(false);
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left text-[14px] font-medium transition-colors ${
                            active
                              ? 'bg-[#f5f5f5] text-[#111111]'
                              : 'text-[#707072] hover:bg-[#f5f5f5] hover:text-[#111111]'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {active && <span className="h-1.5 w-1.5 rounded-full bg-[#111111]" />}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Single-Line Horizontal Scrollable Tabs (Todos · Nike · Adidas · Streetwear · Esportivo · 2 por R$ 100) */}
        <div className="no-scrollbar mt-3 -mx-4 flex items-center gap-5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <button
            type="button"
            onClick={() =>
              onChangeFilters({
                ...filters,
                brand: 'Todas',
                category: 'Todos',
                onlyCombo: false,
              })
            }
            className={`relative shrink-0 cursor-pointer pb-2 text-[14px] font-medium whitespace-nowrap transition-colors ${
              filters.brand === 'Todas' && filters.category === 'Todos' && !filters.onlyCombo
                ? 'text-[#111111]'
                : 'text-[#707072] hover:text-[#111111]'
            }`}
          >
            Todos
            {filters.brand === 'Todas' && filters.category === 'Todos' && !filters.onlyCombo && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#b89042]" />
            )}
          </button>

          {(['Nike', 'Adidas'] as const).map((brand) => {
            const isActive = filters.brand === brand && !filters.onlyCombo;
            return (
              <button
                key={brand}
                type="button"
                onClick={() =>
                  onChangeFilters({
                    ...filters,
                    brand,
                    category: 'Todos',
                    onlyCombo: false,
                  })
                }
                className={`relative shrink-0 cursor-pointer pb-2 text-[14px] font-medium whitespace-nowrap transition-colors ${
                  isActive ? 'text-[#111111]' : 'text-[#707072] hover:text-[#111111]'
                }`}
              >
                {brand}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#b89042]" />
                )}
              </button>
            );
          })}

          {(['Streetwear', 'Esportivo'] as const).map((cat) => {
            const isActive =
              filters.brand === 'Todas' && filters.category === cat && !filters.onlyCombo;
            return (
              <button
                key={cat}
                type="button"
                onClick={() =>
                  onChangeFilters({
                    ...filters,
                    brand: 'Todas',
                    category: cat,
                    onlyCombo: false,
                  })
                }
                className={`relative shrink-0 cursor-pointer pb-2 text-[14px] font-medium whitespace-nowrap transition-colors ${
                  isActive ? 'text-[#111111]' : 'text-[#707072] hover:text-[#111111]'
                }`}
              >
                {cat}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#b89042]" />
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() =>
              onChangeFilters({
                ...filters,
                brand: 'Todas',
                category: 'Todos',
                onlyCombo: !filters.onlyCombo,
              })
            }
            className={`relative shrink-0 cursor-pointer pb-2 text-[14px] font-medium whitespace-nowrap transition-colors ${
              filters.onlyCombo ? 'text-[#d30005]' : 'text-[#d30005]/85 hover:text-[#d30005]'
            }`}
          >
            2 por R$ 100
            {filters.onlyCombo && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#d30005]" />
            )}
          </button>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="shrink-0 cursor-pointer pb-2 text-[13px] font-medium whitespace-nowrap text-[#707072] underline underline-offset-4 hover:text-[#111111]"
            >
              Limpar
            </button>
          )}
        </div>
      </div>

      {/* Main PLP Body */}
      <div className="mt-6 flex items-start gap-8">
        {showSidebar && (
          <aside className="sticky top-[116px] hidden w-[220px] shrink-0 lg:block">
            {filterSidebarContent}
          </aside>
        )}

        <div className="min-w-0 flex-1">
          {products.length === 0 ? (
            <div className="flex flex-col items-start justify-center border border-[#cacacb] bg-[#f5f5f5] p-10">
              <p className="text-[20px] font-medium text-[#111111]">
                Nenhum tênis encontrado para esta combinação.
              </p>
              <p className="mt-2 text-[16px] text-[#707072]">
                Tente remover um filtro ou chamar a gente no WhatsApp para consultar o estoque da loja física.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="btn-primary mt-6"
              >
                Ver Todos os Tênis
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-2 gap-x-2 gap-y-8 ${
                showSidebar ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
              }`}
            >
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isFavorite={favorites.includes(product.id)}
                  onToggleFavorite={onToggleFavorite}
                  onSelect={onSelectProduct}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Full-Screen Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 ml-auto flex h-full w-full max-w-[360px] flex-col bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#cacacb] pb-4">
              <h3 className="text-[20px] font-medium text-[#111111]">Filtros</h3>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Fechar filtros"
                className="btn-icon-circular bg-[#f5f5f5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 flex-1 overflow-y-auto pr-1">
              {filterSidebarContent}
            </div>
            <div className="mt-4 flex gap-3 border-t border-[#cacacb] pt-4">
              <button
                type="button"
                onClick={resetAllFilters}
                className="btn-secondary flex-1"
              >
                Limpar
              </button>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="btn-primary flex-1"
              >
                Ver ({products.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
