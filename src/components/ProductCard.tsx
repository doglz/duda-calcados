import { useState } from 'react';
import { Heart } from 'lucide-react';
import { Product, formatBRL, getDiscountPercent } from '../data/products';

interface ProductCardProps {
  product: Product;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onSelect: (product: Product, colorwayIndex: number) => void;
}

export function ProductCard({
  product,
  isFavorite,
  onToggleFavorite,
  onSelect,
}: ProductCardProps) {
  const [activeColorIdx, setActiveColorIdx] = useState(0);
  const currentColorway = product.colorways[activeColorIdx] ?? product.colorways[0];
  const discount = getDiscountPercent(product.price, product.originalPrice);

  return (
    <article className="group flex flex-col bg-white rounded-none p-0">
      {/* Studio 1:1 Image on Soft Cloud (#f5f5f5), zero radius, zero padding */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#f5f5f5] rounded-none">
        <button
          type="button"
          onClick={() => onSelect(product, activeColorIdx)}
          className="block h-full w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-inset"
          aria-label={`Ver detalhes de ${product.name}`}
        >
          <img
            src={currentColorway.image}
            alt={`${product.name} — ${currentColorway.name}`}
            loading="lazy"
            className="h-full w-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        </button>

        {/* Top-left Promo Badge ({component.badge-promo}) — compact on mobile, never collides with wishlist heart */}
        {product.badge && (
          <span
            className={`pointer-events-none absolute left-2 top-2 inline-flex items-center gap-1 rounded-[30px] border bg-white/95 px-2.5 py-0.5 text-[10px] font-medium leading-[1.4] text-[#111111] sm:left-3 sm:top-3 sm:gap-1.5 sm:px-3 sm:py-1 sm:text-[12px] sm:leading-[1.5] ${
              product.badge === 'Mais Pedido' || product.badge === 'Sucesso no Insta'
                ? 'border-[#d4b06a]'
                : 'border-[#cacacb]'
            }`}
          >
            {(product.badge === 'Mais Pedido' || product.badge === 'Sucesso no Insta') && (
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#b89042]" />
            )}
            <span className="whitespace-nowrap">{product.badge}</span>
          </span>
        )}

        {/* Bottom-right Circular Wishlist Button ({component.button-icon-circular}) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(product.id);
          }}
          aria-label={isFavorite ? `Remover ${product.name} dos favoritos` : `Favoritar ${product.name}`}
          className="btn-icon-circular absolute bottom-2 right-2 !h-8 !w-8 bg-white/90 hover:bg-white sm:bottom-2.5 sm:right-2.5 sm:!h-9 sm:!w-9"
        >
          <Heart
            className="h-4 w-4 sm:h-[18px] sm:w-[18px]"
            strokeWidth={1.8}
            fill={isFavorite ? '#111111' : 'none'}
          />
        </button>
      </div>

      {/* Metadata stack directly below with 8px ({spacing.sm}) rhythm */}
      <div className="flex flex-col gap-2 pt-3 pb-2">
        {/* Swatch Dot Row ({component.swatch-dot} / {component.swatch-dot-active}) */}
        <div className="flex items-center gap-2.5 py-1 pl-1.5" role="group" aria-label="Cores disponíveis">
          {product.colorways.map((cw, idx) => {
            const isActive = idx === activeColorIdx;
            return (
              <button
                key={cw.name}
                type="button"
                onClick={() => setActiveColorIdx(idx)}
                title={cw.name}
                aria-label={`Cor ${cw.name}`}
                aria-pressed={isActive}
                style={{ backgroundColor: cw.hex }}
                className={`swatch-dot ${isActive ? 'swatch-dot-active' : ''}`}
              />
            );
          })}
          <span className="ml-1 text-[12px] font-medium text-[#707072]">
            {product.colorways.length} {product.colorways.length === 1 ? 'cor' : 'cores'}
          </span>
        </div>

        {/* Name & Subtitle */}
        <button
          type="button"
          onClick={() => onSelect(product, activeColorIdx)}
          className="flex flex-col items-start text-left cursor-pointer"
        >
          <h3 className="text-[16px] font-medium leading-[1.5] text-[#111111]">
            {product.name}
          </h3>
          <p className="text-[14px] font-medium leading-[1.5] text-[#707072]">
            {product.subtitle}
          </p>
        </button>

        {/* Price Row — Sale / Combo signaling uses #d30005 text only, zero badge background */}
        <div className="flex flex-wrap items-baseline gap-2 pt-0.5">
          {product.comboEligible ? (
            <>
              <span className="text-[16px] font-medium leading-[1.5] text-[#111111]">
                {formatBRL(product.price)}
              </span>
              <span className="text-[14px] font-medium leading-[1.5] text-[#d30005]">
                ou 2 por R$ 100
              </span>
            </>
          ) : discount && product.originalPrice ? (
            <>
              <span className="text-[16px] font-medium leading-[1.5] text-[#d30005]">
                {formatBRL(product.price)}
              </span>
              <span className="text-[14px] font-medium leading-[1.5] text-[#707072] line-through">
                {formatBRL(product.originalPrice)}
              </span>
              <span className="text-[14px] font-medium leading-[1.5] text-[#d30005]">
                {discount}% off
              </span>
            </>
          ) : (
            <span className="text-[16px] font-medium leading-[1.5] text-[#111111]">
              {formatBRL(product.price)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
