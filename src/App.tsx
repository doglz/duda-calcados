import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Instagram,
  MapPin,
  MessageCircle,
  X,
} from 'lucide-react';
import { Navbar, NavSection } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import { CatalogFilters, CatalogSection, SortOption } from './components/CatalogSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { BagDrawer, BagItem } from './components/BagDrawer';
import {
  FAQ_ITEMS,
  PRODUCTS,
  Product,
  STORE_INFO,
  buildWhatsAppUrl,
  formatBRL,
  getDiscountPercent,
} from './data/products';

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('novidades');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [filters, setFilters] = useState<CatalogFilters>({
    brand: 'Todas',
    category: 'Todos',
    gender: 'Todos',
    size: null,
    onlySale: false,
    onlyCombo: false,
  });

  const [selectedProduct, setSelectedProduct] = useState<{
    product: Product;
    colorIndex: number;
  } | null>(null);
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([
    'nike-dunk-azul',
    'adidas-campus-verde',
  ]);
  const [drawerMode, setDrawerMode] = useState<'bag' | 'favorites' | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [storeInfoOpen, setStoreInfoOpen] = useState(false);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openComboCatalog = () => {
    setActiveNav('combo');
    setFilters({
      brand: 'Todas',
      category: 'Todos',
      gender: 'Todos',
      size: null,
      onlySale: false,
      onlyCombo: true,
    });
    scrollToSection('catalogo');
  };

  const handleSelectNav = (section: NavSection) => {
    setActiveNav(section);
    if (section === 'loja') {
      scrollToSection('loja');
      return;
    }

    if (section === 'novidades') {
      setFilters({
        brand: 'Todas',
        category: 'Todos',
        gender: 'Todos',
        size: null,
        onlySale: false,
        onlyCombo: false,
      });
      return;
    }

    if (section === 'combo') {
      openComboCatalog();
      return;
    }

    if (section === 'nike') {
      setFilters({
        brand: 'Nike',
        category: 'Todos',
        gender: 'Todos',
        size: null,
        onlySale: false,
        onlyCombo: false,
      });
    } else if (section === 'adidas') {
      setFilters({
        brand: 'Adidas',
        category: 'Todos',
        gender: 'Todos',
        size: null,
        onlySale: false,
        onlyCombo: false,
      });
    } else if (section === 'esportivo') {
      setFilters({
        brand: 'Todas',
        category: 'Esportivo',
        gender: 'Todos',
        size: null,
        onlySale: false,
        onlyCombo: false,
      });
    }
    scrollToSection('catalogo');
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim().length > 0) {
      const cat = document.getElementById('catalogo');
      if (cat && window.scrollY < 400) {
        cat.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      if (filters.brand !== 'Todas' && p.brand !== filters.brand) return false;
      if (filters.category !== 'Todos' && p.category !== filters.category) return false;
      if (filters.gender !== 'Todos' && p.gender !== filters.gender && p.gender !== 'Unissex') {
        return false;
      }
      if (filters.size !== null && !p.sizes.includes(filters.size)) return false;
      if (filters.onlySale && !p.originalPrice && !p.comboEligible) return false;
      if (filters.onlyCombo && !p.comboEligible) return false;
      if (q) {
        const hay =
          `${p.brand} ${p.name} ${p.subtitle} ${p.category} ${p.gender} ${p.description} ${p.badge ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    if (sortBy === 'sale') {
      sorted.sort((a, b) => {
        const scoreA = a.comboEligible ? 100 : (getDiscountPercent(a.price, a.originalPrice) ?? 0);
        const scoreB = b.comboEligible ? 100 : (getDiscountPercent(b.price, b.originalPrice) ?? 0);
        return scoreB - scoreA;
      });
    }
    return sorted;
  }, [filters, searchQuery, sortBy]);

  const trendingProducts = useMemo(() => PRODUCTS.filter((p) => p.featured), []);
  const favoriteProducts = useMemo(
    () => PRODUCTS.filter((p) => favorites.includes(p.id)),
    [favorites]
  );

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleAddToBag = (
    product: Product,
    size: number,
    colorwayName: string,
    image: string
  ) => {
    const key = `${product.id}-${size}-${colorwayName}`;
    setBagItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { key, product, size, colorwayName, image, quantity: 1 }];
    });
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const handleRemoveBagItem = (key: string) => {
    setBagItems((prev) => prev.filter((i) => i.key !== key));
  };

  const totalBagCount = bagItems.reduce((sum, i) => sum + i.quantity, 0);

  const generalWhatsAppUrl = buildWhatsAppUrl(
    'Olá Duda Calçados! Vim pelo site e quero saber sobre os tênis disponíveis.'
  );

  // Only products that actually qualify for "1 por R$ 60 · 2 por R$ 100"
  const comboSpotlightProducts: Product[] = PRODUCTS.filter((p) => p.comboEligible).slice(0, 4);

  return (
    <div id="top" className="min-h-screen bg-white text-[#111111]">
      {/* Navigation */}
      <Navbar
        activeNav={activeNav}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onSelectNav={handleSelectNav}
        onOpenBag={() => setDrawerMode('bag')}
        onOpenFavorites={() => setDrawerMode('favorites')}
        onOpenStoreInfo={() => setStoreInfoOpen(true)}
        bagCount={totalBagCount}
        favoriteCount={favorites.length}
      />

      <main className="space-y-12 pb-16">
        {/* 1. EDITORIAL CAMPAIGN HERO ({component.campaign-tile} + {typography.display-campaign}) */}
        <section className="mx-auto max-w-[1440px] px-0 lg:px-12">
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#111111] sm:aspect-[16/10] lg:aspect-[16/8.6]">
            <img
              src="/images/hero-campaign.jpg"
              alt="Duda Calçados — Qualidade e Preço Baixo no Feirão de Rio das Ostras"
              className="h-full w-full object-cover object-center"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent lg:bg-gradient-to-r lg:from-black/80 lg:via-black/30 lg:to-transparent" />

            {/* Lower-left Editorial Lockup */}
            <div className="absolute inset-x-0 bottom-0 flex flex-col items-start justify-end p-6 sm:p-10 lg:inset-y-0 lg:max-w-[58%] lg:justify-end lg:p-12">
              <p className="mb-3 text-[13px] font-medium text-[#d4b06a]">
                {STORE_INFO.yearsText} · {STORE_INFO.address}
              </p>
              <h1 className="type-display-campaign text-[54px] text-white sm:text-[72px] lg:text-[96px]">
                QUALIDADE E
                <br />
                PREÇO BAIXO
              </h1>
              <p className="mt-4 max-w-[46ch] text-[16px] font-normal leading-[1.5] text-white/90">
                Tênis streetwear, esportivos e combos a partir de R$ 60. Peça pelo WhatsApp ou venha experimentar no Feirão de Rio das Ostras.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={openComboCatalog}
                  className="btn-on-image"
                >
                  Ver Combo 2 por R$ 100
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('catalogo')}
                  className="inline-flex h-[44px] cursor-pointer items-center rounded-[30px] border border-white/50 px-6 text-[16px] font-medium text-white transition-colors hover:border-white hover:bg-white/10"
                >
                  Explorar Catálogo
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 1b. COMBO STRIP — surfaces the offer early (most visitors are on mobile) */}
        <section className="mx-auto -mt-6 max-w-[1440px] px-4 sm:px-6 lg:px-12">
          <button
            type="button"
            onClick={openComboCatalog}
            className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-[18px] bg-[#f5f5f5] px-5 py-4 text-left transition-colors hover:bg-[#ededed] active:bg-[#e5e5e5]"
          >
            <span className="min-w-0">
              <span className="type-display-campaign block text-[30px] leading-none text-[#111111] sm:text-[34px]">
                2 por R$ 100
              </span>
              <span className="mt-1 block text-[13px] font-medium text-[#d30005]">
                ou 1 por R$ 60 · combine modelos e números
              </span>
            </span>
            <span className="inline-flex h-[40px] shrink-0 items-center gap-1 rounded-[30px] bg-[#111111] px-4 text-[14px] font-medium text-white">
              <span className="hidden sm:inline">Montar combo</span>
              <span className="sm:hidden">Ver</span>
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>
        </section>

        {/* 2. MAIS PEDIDOS NO INSTAGRAM — 4-up Studio Product Row */}
        <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-[24px] font-medium leading-[1.2] text-[#111111] sm:text-[32px]">
                Mais Pedidos no Instagram
              </h2>
              <p className="mt-1 text-[14px] font-medium text-[#707072]">
                Os modelos que esgotam primeiro no {STORE_INFO.instagramHandle}
              </p>
            </div>
            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={() => scrollToSection('catalogo')}
                className="mr-2 cursor-pointer text-[16px] font-medium text-[#111111] underline underline-offset-4"
              >
                Ver Todos
              </button>
              <button
                type="button"
                aria-label="Anterior"
                onClick={() => {
                  const row = document.getElementById('trending-rail');
                  row?.scrollBy({ left: -340, behavior: 'smooth' });
                }}
                className="btn-icon-circular bg-[#f5f5f5] hover:bg-[#e5e5e5]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Próximo"
                onClick={() => {
                  const row = document.getElementById('trending-rail');
                  row?.scrollBy({ left: 340, behavior: 'smooth' });
                }}
                className="btn-icon-circular bg-[#f5f5f5] hover:bg-[#e5e5e5]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div
            id="trending-rail"
            className="no-scrollbar flex gap-2 overflow-x-auto pb-2 lg:grid lg:grid-cols-4 lg:overflow-visible"
          >
            {trendingProducts.map((product) => (
              <div
                key={product.id}
                className="w-[78vw] shrink-0 sm:w-[44vw] lg:w-auto"
              >
                <ProductCard
                  product={product}
                  isFavorite={favorites.includes(product.id)}
                  onToggleFavorite={toggleFavorite}
                  onSelect={(p, idx) => setSelectedProduct({ product: p, colorIndex: idx })}
                />
              </div>
            ))}
          </div>
        </section>

        {/* 3. 2-UP EDITORIAL CAMPAIGN SPLIT (Streetwear & Plataforma / Esportivo & Combo) */}
        <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
          <h2 className="mb-6 text-[24px] font-medium leading-[1.2] text-[#111111] sm:text-[32px]">
            Compre por Estilo
          </h2>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {/* Tile Left: Streetwear & Plataforma */}
            <div className="group relative aspect-[4/5] w-full overflow-hidden bg-[#111111]">
              <img
                src="/images/campaign-feminino.jpg"
                alt="Streetwear e Plataforma Duda Calçados"
                loading="lazy"
                className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 sm:bottom-8 sm:left-8">
                <p className="text-[14px] font-medium text-white/85">
                  Campus, Forum & Grand Court
                </p>
                <h3 className="mt-1 text-[24px] font-medium leading-[1.2] text-white sm:text-[28px]">
                  Coleção Adidas
                </h3>
                <button
                  type="button"
                  onClick={() => handleSelectNav('adidas')}
                  className="btn-on-image mt-4"
                >
                  Ver Adidas
                </button>
              </div>
            </div>

            {/* Tile Right: Coleção Nike */}
            <div className="group relative aspect-[4/5] w-full overflow-hidden bg-[#111111]">
              <img
                src="/images/campaign-masculino.jpg"
                alt="Coleção Nike Duda Calçados"
                loading="lazy"
                className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 sm:bottom-8 sm:left-8">
                <p className="text-[14px] font-medium text-white/85">
                  Dunk, Air Max & Esportivos a partir de R$ 60
                </p>
                <h3 className="mt-1 text-[24px] font-medium leading-[1.2] text-white sm:text-[28px]">
                  Coleção Nike
                </h3>
                <button
                  type="button"
                  onClick={() => handleSelectNav('nike')}
                  className="btn-on-image mt-4"
                >
                  Ver Nike
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 4. FULL CATALOG PLP (Filter Sidebar + Sort + Responsive Grid) */}
        <CatalogSection
          products={filteredProducts}
          filters={filters}
          sortBy={sortBy}
          searchQuery={searchQuery}
          favorites={favorites}
          onChangeFilters={setFilters}
          onChangeSort={setSortBy}
          onClearSearch={() => setSearchQuery('')}
          onToggleFavorite={toggleFavorite}
          onSelectProduct={(p, idx) => setSelectedProduct({ product: p, colorIndex: idx })}
        />

        {/* 5. EDITORIAL PROMO BLOCK — 1 POR R$ 60 · 2 POR R$ 100 (Nike Monolith + Subtle Gold Hairline) */}
        <section className="mx-auto max-w-[1440px] px-0 lg:px-12">
          <div className="grid grid-cols-1 border-t-2 border-[#c6a15b] bg-[#111111] text-white lg:grid-cols-12">
            <div className="flex flex-col justify-between p-6 sm:p-12 lg:col-span-6 lg:p-14">
              <div className="flex items-center">
                <img
                  src="/images/logo-duda-white.png"
                  alt="Duda Calçados"
                  className="h-8 w-auto object-contain sm:h-10"
                />
              </div>

              <div className="mt-8 sm:my-10">
                <p className="mb-3 text-[13px] font-medium text-[#d4b06a]">
                  Promoção Oficial · Estilo, Conforto e Preço Baixo
                </p>
                <h2 className="type-display-campaign text-[54px] text-white sm:text-[72px] lg:text-[88px]">
                  1 POR R$ 60
                  <br />
                  2 POR R$ 100
                </h2>
                <p className="mt-4 max-w-[44ch] text-[16px] leading-[1.5] text-[#9e9ea0]">
                  Coloque 2 pares da seleção promocional na sacola e o desconto de R$ 20 entra automaticamente. Você pode combinar modelos e numerações diferentes!
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={openComboCatalog}
                    className="btn-on-image"
                  >
                    Montar Meu Combo
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      'Olá Duda Calçados! Quero aproveitar a promoção de 2 tênis por R$ 100!'
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-[44px] items-center gap-2 rounded-[30px] border border-[#4b4b4d] px-6 text-[15px] font-medium text-white transition-colors hover:border-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Pedir no WhatsApp</span>
                  </a>
                </div>
              </div>

            </div>

            <div className="grid grid-cols-2 gap-[1.5px] bg-[#c6a15b] p-[1.5px] lg:col-span-6">
              {comboSpotlightProducts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedProduct({ product: item, colorIndex: 0 })}
                  className="group flex w-full cursor-pointer flex-col overflow-hidden bg-white text-left"
                >
                  <div className="aspect-square w-full overflow-hidden bg-[#f5f5f5]">
                    <img
                      src={item.colorways[0].image}
                      alt={item.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="flex flex-col gap-0.5 border-t border-[#e2cfa4] bg-white px-2.5 py-2 sm:px-3.5 sm:py-2.5">
                    <span className="truncate text-[12px] font-medium text-[#111111] sm:text-[13px]">
                      {item.name}
                    </span>
                    <span className="text-[11px] font-medium text-[#d30005] sm:text-[12px]">
                      {formatBRL(item.price)} · 2 por R$ 100
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 6. NOSSA LOJA FÍSICA & INSTAGRAM (@duda.calcadosro) */}
        <section id="loja" className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
          <div className="mb-5">
            <h2 className="text-[24px] font-medium leading-[1.2] text-[#111111] sm:text-[32px]">
              Visite a Duda Calçados
            </h2>
            <p className="mt-1 text-[15px] text-[#707072] sm:text-[16px]">
              {STORE_INFO.yearsText} entregando qualidade e preço baixo em Rio das Ostras.
            </p>
          </div>

          {/* Light contact list: compact rows on mobile, 3 columns on desktop */}
          <div className="grid grid-cols-1 divide-y divide-[#e5e5e5] border-y border-[#e5e5e5] md:grid-cols-3 md:divide-x md:divide-y-0">
            {[
              {
                href: STORE_INFO.mapsUrl,
                Icon: MapPin,
                title: 'Como chegar ao Feirão',
                text: STORE_INFO.hours,
              },
              {
                href: generalWhatsAppUrl,
                Icon: MessageCircle,
                title: 'Chamar no WhatsApp',
                text: STORE_INFO.whatsappDisplay,
              },
              {
                href: STORE_INFO.instagramUrl,
                Icon: Instagram,
                title: `Seguir ${STORE_INFO.instagramHandle}`,
                text: 'Reposições toda semana',
              },
            ].map(({ href, Icon, title, text }) => (
              <a
                key={title}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="group flex min-h-[72px] items-center gap-4 py-4 transition-colors active:bg-[#f5f5f5] md:px-6 md:py-6 md:first:pl-0 md:hover:bg-[#fafafa]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f5f5f5] text-[#111111]">
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-medium leading-[1.4] text-[#111111]">
                    {title}
                  </span>
                  <span className="block text-[14px] leading-[1.4] text-[#707072]">
                    {text}
                  </span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-[#9e9ea0] transition-transform group-hover:translate-x-0.5" />
              </a>
            ))}
          </div>
        </section>

        {/* 7. PERGUNTAS FREQUENTES ({component.faq-row}) */}
        <section id="ajuda" className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
          <h2 className="mb-6 text-[24px] font-medium leading-[1.2] text-[#111111] sm:text-[32px]">
            Perguntas Frequentes
          </h2>
          <div className="border-t border-[#cacacb]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.question} className="border-b border-[#cacacb]">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between py-6 text-left text-[16px] font-medium leading-[1.75] text-[#111111]"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mb-6 max-w-[72ch] text-[15px] leading-[1.6] text-[#39393b]">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* 8. FOOTER ({component.footer}) */}
      <footer className="border-t border-[#cacacb] bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-12">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {/* Column 1 */}
            <div>
              <h3 className="text-[16px] font-medium leading-[1.5] text-[#111111]">
                Loja Física
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14px] font-medium text-[#707072]">
                <li>{STORE_INFO.address}</li>
                <li>{STORE_INFO.hours}</li>
                <li>
                  <a
                    href={STORE_INFO.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#111111] underline underline-offset-4"
                  >
                    Ver no Google Maps
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 2 */}
            <div>
              <h3 className="text-[16px] font-medium leading-[1.5] text-[#111111]">
                Atendimento
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14px] font-medium text-[#707072]">
                <li>
                  <a
                    href={generalWhatsAppUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#111111]"
                  >
                    WhatsApp {STORE_INFO.whatsappDisplay}
                  </a>
                </li>
                <li>
                  <a
                    href={STORE_INFO.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#111111]"
                  >
                    Instagram {STORE_INFO.instagramHandle}
                  </a>
                </li>
                <li>
                  <a href="#ajuda" className="hover:text-[#111111]">
                    Dúvidas e Trocas
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3 */}
            <div>
              <h3 className="text-[16px] font-medium leading-[1.5] text-[#111111]">
                Categorias
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14px] font-medium text-[#707072]">
                <li>
                  <button
                    type="button"
                    onClick={openComboCatalog}
                    className="cursor-pointer text-[#d30005] hover:text-[#780700]"
                  >
                    Combo 2 por R$ 100
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectNav('nike')}
                    className="cursor-pointer hover:text-[#111111]"
                  >
                    Tênis Nike (6)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectNav('adidas')}
                    className="cursor-pointer hover:text-[#111111]"
                  >
                    Tênis Adidas (4)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectNav('esportivo')}
                    className="cursor-pointer hover:text-[#111111]"
                  >
                    Esportivo & Corrida
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 4 */}
            <div>
              <h3 className="text-[16px] font-medium leading-[1.5] text-[#111111]">
                Marca
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14px] font-medium text-[#707072]">
                <li>{STORE_INFO.yearsText} de história</li>
                <li className="text-[#111111]">
                  Estilo <span className="text-[#b89042]">•</span> Conforto{' '}
                  <span className="text-[#b89042]">•</span> Atitude
                </li>
                <li>
                  <a
                    href="/images/logo-duda.png"
                    download="logo-duda-calcados-dourada.png"
                    className="inline-flex items-center gap-1.5 hover:text-[#111111]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#b89042]" />
                    Baixar Logo Dourada (PNG)
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Legal / Utility Fine Print */}
          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#cacacb] pt-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <img
                src="/images/logo-duda.png"
                alt="Duda Calçados"
                className="h-7 w-auto object-contain"
              />
              <span className="text-[11px] font-medium text-[#707072]">
                © 2026 Duda Calçados · Rio das Ostras, RJ.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[11px] font-medium text-[#707072]">
              <span>{STORE_INFO.instagramHandle}</span>
              <span>{STORE_INFO.whatsappDisplay}</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Pill — WhatsApp green, full label on every screen */}
      <a
        href={generalWhatsAppUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="Falar com a Duda Calçados no WhatsApp"
        className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 inline-flex h-10 items-center gap-1.5 rounded-full bg-[#1fa855] px-4 text-[14px] font-medium text-white shadow-[0_2px_8px_rgba(0,0,0,0.15)] transition-[background-color,transform] hover:bg-[#188f47] active:scale-95 sm:right-5 sm:bottom-5"
      >
        <MessageCircle className="h-4 w-4" strokeWidth={2} />
        <span>WhatsApp</span>
      </a>

      {/* PDP Modal */}
      <ProductDetailModal
        product={selectedProduct?.product ?? null}
        initialColorIndex={selectedProduct?.colorIndex ?? 0}
        isFavorite={
          selectedProduct ? favorites.includes(selectedProduct.product.id) : false
        }
        onClose={() => setSelectedProduct(null)}
        onToggleFavorite={toggleFavorite}
        onAddToBag={handleAddToBag}
        onOpenBag={() => setDrawerMode('bag')}
      />

      {/* Shopping Bag / Favorites Drawer (Nike.com.br/carrinho architecture + Aproveite também) */}
      <BagDrawer
        mode={drawerMode}
        items={bagItems}
        allProducts={PRODUCTS}
        favoriteProducts={favoriteProducts}
        onClose={() => setDrawerMode(null)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveBagItem}
        onClearBag={() => setBagItems([])}
        onQuickAdd={handleAddToBag}
        onSelectFavorite={(p) => setSelectedProduct({ product: p, colorIndex: 0 })}
        onRemoveFavorite={toggleFavorite}
        onBrowseCombo={openComboCatalog}
      />

      {/* Store Location Modal */}
      {storeInfoOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setStoreInfoOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Localização Duda Calçados"
        >
          <div
            className="w-full max-w-[460px] bg-white p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <img
                src="/images/logo-duda.png"
                alt="Duda Calçados"
                className="h-9 w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setStoreInfoOpen(false)}
                aria-label="Fechar"
                className="btn-icon-circular bg-[#f5f5f5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <h3 className="mt-6 text-[24px] font-medium leading-[1.2] text-[#111111]">
              {STORE_INFO.address}
            </h3>
            <p className="mt-2 text-[15px] leading-[1.5] text-[#707072]">
              {STORE_INFO.yearsText} entregando qualidade e preço baixo em Rio das Ostras.
            </p>
            <div className="mt-5 space-y-3 border-t border-b border-[#cacacb] py-4 text-[14px] text-[#39393b]">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
                <span>{STORE_INFO.address}</span>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
                <span>{STORE_INFO.hours}</span>
              </div>
              <div className="flex items-start gap-3">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
                <span>WhatsApp: {STORE_INFO.whatsappDisplay}</span>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <a
                href={STORE_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary flex-1"
              >
                Abrir no Mapa
              </a>
              <a
                href={generalWhatsAppUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary flex-1"
              >
                Chamar WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
