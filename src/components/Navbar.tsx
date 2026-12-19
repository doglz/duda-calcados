import { useState } from 'react';
import { Heart, Instagram, Menu, MessageCircle, Search, ShoppingBag, X } from 'lucide-react';
import { STORE_INFO, buildWhatsAppUrl } from '../data/products';

export type NavSection = 'novidades' | 'combo' | 'nike' | 'adidas' | 'esportivo' | 'loja';

interface NavbarProps {
  activeNav: NavSection;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSelectNav: (section: NavSection) => void;
  onOpenBag: () => void;
  onOpenFavorites: () => void;
  onOpenStoreInfo: () => void;
  bagCount: number;
  favoriteCount: number;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'novidades', label: 'Novidades' },
  { id: 'combo', label: '2 por R$ 100' },
  { id: 'nike', label: 'Nike' },
  { id: 'adidas', label: 'Adidas' },
  { id: 'esportivo', label: 'Esportivo' },
  { id: 'loja', label: 'Nossa Loja' },
];

export function Navbar({
  activeNav,
  searchQuery,
  onSearchChange,
  onSelectNav,
  onOpenBag,
  onOpenFavorites,
  onOpenStoreInfo,
  bagCount,
  favoriteCount,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const handleNavClick = (id: NavSection) => {
    onSelectNav(id);
    setMobileMenuOpen(false);
  };

  const whatsappDirectUrl = buildWhatsAppUrl(
    'Olá Duda Calçados! Vim pelo site e gostaria de ver os tênis disponíveis.'
  );

  return (
    <header className="sticky top-0 z-40 w-full border-t-2 border-[#c6a15b] bg-white">
      {/* Utility Bar ({component.utility-bar}) — 36px, #f5f5f5 */}
      <div className="w-full bg-[#f5f5f5]">
        <div className="mx-auto flex h-[36px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-12">
          <span className="truncate text-[12px] font-medium text-[#111111]">
            {STORE_INFO.address} · {STORE_INFO.hours}
          </span>
          <nav
            aria-label="Utilidades"
            className="hidden items-center gap-3 text-[12px] font-medium text-[#111111] md:flex"
          >
            <a
              href={STORE_INFO.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#707072]"
            >
              <Instagram className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>{STORE_INFO.instagramHandle}</span>
            </a>
            <span aria-hidden="true" className="text-[#cacacb]">
              |
            </span>
            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#707072]"
            >
              WhatsApp {STORE_INFO.whatsappDisplay}
            </a>
            <span aria-hidden="true" className="text-[#cacacb]">
              |
            </span>
            <button
              type="button"
              onClick={onOpenStoreInfo}
              className="cursor-pointer hover:text-[#707072]"
            >
              Como Chegar
            </button>
          </nav>
        </div>
      </div>

      {/* Primary Nav ({component.primary-nav}) — 60px, #ffffff, inset hairline bottom */}
      <div className="w-full bg-white elevation-sticky">
        <div className="mx-auto flex h-[60px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-12">
          {/* Mobile Hamburger (Left) */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu"
              className="btn-icon-circular -ml-2 hover:bg-[#f5f5f5]"
            >
              <Menu className="h-5 w-5" strokeWidth={1.8} />
            </button>
          </div>

          {/* Duda Calçados Logo (Transparent PNG) */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('novidades');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex shrink-0 items-center focus:outline-none"
            aria-label="Duda Calçados — Página Inicial"
          >
            <img
              src="/images/logo-duda.png"
              alt="Duda Calçados"
              className="h-9 w-auto object-contain sm:h-10"
            />
          </a>

          {/* Desktop Centered Nav Row */}
          <nav
            aria-label="Navegação principal"
            className="hidden h-full items-center gap-6 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative flex h-full cursor-pointer items-center text-[15px] font-medium leading-[1.5] transition-colors xl:text-[16px] ${
                    item.id === 'combo'
                      ? 'text-[#d30005] hover:text-[#780700]'
                      : isActive
                        ? 'text-[#111111]'
                        : 'text-[#111111] hover:text-[#707072]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className={`absolute bottom-0 left-0 right-0 h-[2px] ${
                        item.id === 'combo' ? 'bg-[#d30005]' : 'bg-[#b89042]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Cluster: Search Pill + Wishlist + Shopping Bag */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Desktop Search Pill */}
            <div className="search-pill-input hidden h-[40px] w-[180px] items-center px-3.5 md:flex xl:w-[215px]">
              <Search className="h-[18px] w-[18px] shrink-0 text-[#111111]" strokeWidth={1.8} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar Nike, Adidas..."
                aria-label="Buscar calçados"
                className="ml-2 w-full bg-transparent text-[15px] font-normal text-[#111111] placeholder-[#707072] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Limpar busca"
                  className="ml-1 cursor-pointer text-[#707072] hover:text-[#111111]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Mobile Search Icon Button */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Buscar calçados"
              className="btn-icon-circular hover:bg-[#f5f5f5] md:hidden"
            >
              <Search className="h-5 w-5" strokeWidth={1.8} />
            </button>

            {/* Wishlist Circular Icon */}
            <button
              type="button"
              onClick={onOpenFavorites}
              aria-label={`Favoritos (${favoriteCount})`}
              className="btn-icon-circular relative hover:bg-[#f5f5f5]"
            >
              <Heart className="h-5 w-5" strokeWidth={1.8} />
              {favoriteCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#111111] px-1 text-[10px] font-semibold leading-none text-white">
                  {favoriteCount}
                </span>
              )}
            </button>

            {/* Bag Circular Icon */}
            <button
              type="button"
              onClick={onOpenBag}
              aria-label={`Sacola (${bagCount})`}
              className="btn-icon-circular relative hover:bg-[#f5f5f5]"
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={1.8} />
              {bagCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#111111] px-1 text-[10px] font-semibold leading-none text-white">
                  {bagCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Expanded Full-Width Search Pill Overlay */}
        {mobileSearchOpen && (
          <div className="border-t border-[#e5e5e5] bg-white px-4 py-3 md:hidden">
            <div className="search-pill-input flex h-[42px] w-full items-center px-4">
              <Search className="h-[18px] w-[18px] shrink-0 text-[#111111]" strokeWidth={1.8} />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar Nike, Adidas, Dunk, Campus..."
                aria-label="Buscar calçados"
                className="ml-2.5 w-full bg-transparent text-[16px] text-[#111111] placeholder-[#707072] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Limpar busca"
                  className="ml-2 cursor-pointer text-[#707072]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Full-Height Left Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-[300px] max-w-[85vw] flex-col bg-white px-6 py-5">
            <div className="flex items-center justify-between border-b border-[#e5e5e5] pb-4">
              <img
                src="/images/logo-duda.png"
                alt="Duda Calçados"
                className="h-8 w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fechar menu"
                className="btn-icon-circular bg-[#f5f5f5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 flex flex-col">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center justify-between border-b border-[#e5e5e5] py-5 text-left text-[20px] font-medium ${
                    item.id === 'combo' ? 'text-[#d30005]' : 'text-[#111111]'
                  }`}
                >
                  <span>{item.label}</span>
                  {activeNav === item.id && (
                    <span className="h-2 w-2 rounded-full bg-[#b89042]" />
                  )}
                </button>
              ))}
            </nav>
            <div className="mt-auto space-y-3 pt-6">
              <p className="text-[13px] text-[#707072]">
                {STORE_INFO.address} · {STORE_INFO.hours}
              </p>
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary w-full px-5 text-[15px]"
              >
                <MessageCircle className="h-[18px] w-[18px] shrink-0" strokeWidth={1.8} />
                <span>Chamar no WhatsApp</span>
              </a>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
