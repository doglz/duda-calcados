import { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  Heart,
  MessageCircle,
  Ruler,
  Star,
  X,
} from 'lucide-react';
import {
  Product,
  STORE_INFO,
  buildWhatsAppUrl,
  formatBRL,
  getDiscountPercent,
} from '../data/products';

interface ProductDetailModalProps {
  product: Product | null;
  initialColorIndex: number;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (productId: string) => void;
  onAddToBag: (product: Product, size: number, colorwayName: string, image: string) => void;
  onOpenBag: () => void;
}

const SIZE_GUIDE_CM: { br: number; cm: string }[] = [
  { br: 34, cm: '22,5 cm' },
  { br: 35, cm: '23,0 cm' },
  { br: 36, cm: '24,0 cm' },
  { br: 37, cm: '24,5 cm' },
  { br: 38, cm: '25,0 cm' },
  { br: 39, cm: '26,0 cm' },
  { br: 40, cm: '26,5 cm' },
  { br: 41, cm: '27,5 cm' },
  { br: 42, cm: '28,0 cm' },
  { br: 43, cm: '28,5 cm' },
];

export function ProductDetailModal({
  product,
  initialColorIndex,
  isFavorite,
  onClose,
  onToggleFavorite,
  onAddToBag,
  onOpenBag,
}: ProductDetailModalProps) {
  const [colorIdx, setColorIdx] = useState(initialColorIndex);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [showFitTip, setShowFitTip] = useState(true);
  const [openDisclosure, setOpenDisclosure] = useState<string | null>('details');

  useEffect(() => {
    setColorIdx(initialColorIndex);
    setSelectedSize(null);
    setSizeError(false);
    setAddedFeedback(false);
    setShowSizeGuide(false);
    setShowFitTip(true);
    setOpenDisclosure('details');
  }, [product, initialColorIndex]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeColor = product.colorways[colorIdx] ?? product.colorways[0];
  const discount = getDiscountPercent(product.price, product.originalPrice);

  const handleAdd = () => {
    if (selectedSize === null) {
      setSizeError(true);
      const sizeSection = document.getElementById('pdp-size-selector');
      sizeSection?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSizeError(false);
    onAddToBag(product, selectedSize, activeColor.name, activeColor.image);
    setAddedFeedback(true);
  };

  const whatsappProductUrl = buildWhatsAppUrl(
    `Olá Duda Calçados! Tenho interesse no *${product.name}* (${activeColor.name})${
      selectedSize ? `, tamanho *${selectedSize}*` : ''
    } — ${formatBRL(product.price)}${
      product.comboEligible ? ' (Promoção 2 por R$ 100)' : ''
    }. Tem disponível na loja?`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-0 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="relative flex h-[100dvh] w-full max-w-[1120px] flex-col bg-white sm:h-auto sm:max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Nike-style Top Bar (< Back + Logo + Close/Favorite) */}
        <div className="flex items-center justify-between border-b border-[#e5e5e5] bg-white px-4 py-3 sm:hidden">
          <button
            type="button"
            onClick={onClose}
            aria-label="Voltar"
            className="btn-icon-circular -ml-2 hover:bg-[#f5f5f5]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <img
            src="/images/logo-duda.png"
            alt="Duda Calçados"
            className="h-7 w-auto object-contain"
          />
          <button
            type="button"
            onClick={() => onToggleFavorite(product.id)}
            aria-label={isFavorite ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
            className="btn-icon-circular -mr-2 hover:bg-[#f5f5f5]"
          >
            <Heart
              className="h-5 w-5"
              strokeWidth={1.8}
              fill={isFavorite ? '#111111' : 'none'}
            />
          </button>
        </div>

        {/* Desktop Close Control */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes do produto"
          className="btn-icon-circular absolute right-4 top-4 z-20 hidden bg-[#f5f5f5] hover:bg-[#e5e5e5] sm:inline-flex"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto pb-28 sm:pb-10">
          <div className="grid grid-cols-1 items-start gap-6 p-0 sm:p-10 lg:grid-cols-12 lg:gap-8">
            {/* Gallery: Mobile full-bleed square + horizontal thumbnail strip below (Nike.com.br pattern) */}
            <div className="flex flex-col gap-3 lg:sticky lg:top-6 lg:col-span-7 lg:flex-row">
              {/* Desktop Vertical Thumbnail Rail */}
              <div className="hidden w-[76px] shrink-0 flex-col gap-2 lg:flex">
                {product.colorways.map((cw, idx) => (
                  <button
                    key={cw.name}
                    type="button"
                    onClick={() => setColorIdx(idx)}
                    aria-label={`Visualizar cor ${cw.name}`}
                    className={`aspect-square w-full cursor-pointer overflow-hidden bg-[#f5f5f5] ${
                      idx === colorIdx
                        ? 'ring-2 ring-[#111111]'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={cw.image}
                      alt={cw.name}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>

              {/* Primary 1:1 Studio Image */}
              <div className="relative aspect-square w-full flex-1 overflow-hidden bg-[#f5f5f5]">
                <img
                  src={activeColor.image}
                  alt={`${product.name} — ${activeColor.name}`}
                  className="h-full w-full object-contain object-center"
                />
                {product.badge && (
                  <span className="absolute left-4 top-4 inline-flex items-center rounded-[30px] border border-[#cacacb] bg-white px-3 py-1 text-[12px] font-medium text-[#111111]">
                    {product.badge}
                  </span>
                )}
                {/* Nike-style Floating Fit Pill on Image (dismissible) */}
                {showFitTip && (
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-[8px] bg-white/95 px-3.5 py-2.5 text-[13px] text-[#111111] sm:inset-x-4 sm:bottom-4">
                    <span>Fôrma padrão BR · Cor: {activeColor.name}</span>
                    <button
                      type="button"
                      onClick={() => setShowFitTip(false)}
                      aria-label="Fechar dica"
                      className="cursor-pointer p-0.5 text-[#707072] hover:text-[#111111]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile Horizontal Colorway Thumbnail Strip (identical to Nike mobile PDP) */}
              <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 lg:hidden">
                {product.colorways.map((cw, idx) => (
                  <button
                    key={cw.name}
                    type="button"
                    onClick={() => setColorIdx(idx)}
                    aria-label={`Cor ${cw.name}`}
                    className={`aspect-square w-[74px] shrink-0 cursor-pointer overflow-hidden bg-[#f5f5f5] ${
                      idx === colorIdx
                        ? 'border-2 border-[#111111]'
                        : 'border border-transparent opacity-80'
                    }`}
                  >
                    <img
                      src={cw.image}
                      alt={cw.name}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Right / Below PDP Details Column */}
            <div className="flex flex-col px-4 sm:px-0 lg:col-span-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-[24px] font-medium leading-[1.2] text-[#111111] sm:text-[32px]">
                    {product.name}
                  </h2>
                  <p className="mt-1 text-[15px] font-medium text-[#707072]">
                    {product.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(product.id)}
                  aria-label={isFavorite ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
                  className="btn-icon-circular hidden shrink-0 bg-[#f5f5f5] hover:bg-[#e5e5e5] sm:inline-flex"
                >
                  <Heart
                    className="h-5 w-5"
                    strokeWidth={1.8}
                    fill={isFavorite ? '#111111' : 'none'}
                  />
                </button>
              </div>

              {/* Price */}
              <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
                {product.comboEligible ? (
                  <>
                    <span className="text-[22px] font-medium leading-[1.2] text-[#111111] sm:text-[24px]">
                      {formatBRL(product.price)}
                    </span>
                    <span className="text-[15px] font-medium text-[#d30005]">
                      ou 2 pares por R$ 100,00
                    </span>
                  </>
                ) : discount && product.originalPrice ? (
                  <>
                    <span className="text-[22px] font-medium leading-[1.2] text-[#d30005] sm:text-[24px]">
                      {formatBRL(product.price)}
                    </span>
                    <span className="text-[15px] font-medium text-[#707072] line-through">
                      {formatBRL(product.originalPrice)}
                    </span>
                    <span className="text-[14px] font-medium text-[#d30005]">
                      {discount}% off
                    </span>
                  </>
                ) : (
                  <span className="text-[22px] font-medium leading-[1.2] text-[#111111] sm:text-[24px]">
                    {formatBRL(product.price)}
                  </span>
                )}
              </div>
              <p className="mt-1 text-[13px] font-medium text-[#007d48]">
                {product.comboEligible
                  ? 'Desconto de R$ 20 automático ao adicionar 2 pares no carrinho'
                  : `Disponível no ${STORE_INFO.address} · PIX e Cartão`}
              </p>

              {/* Size Section (matching Nike mobile "Tamanho + Tabela de medidas + Acerte o tamanho") */}
              <div id="pdp-size-selector" className="mt-6">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[16px] font-medium ${
                      sizeError ? 'text-[#d30005]' : 'text-[#111111]'
                    }`}
                  >
                    {sizeError ? 'Selecione um tamanho' : 'Tamanho'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSizeGuide((v) => !v)}
                    className="cursor-pointer text-[14px] font-medium text-[#111111] underline underline-offset-4"
                  >
                    Tabela de medidas
                  </button>
                </div>

                {/* Nike-style "Acerte o tamanho" soft-cloud callout box */}
                <div className="mt-3 flex items-start gap-3 bg-[#f5f5f5] p-3.5 text-[13px] leading-[1.5] text-[#39393b]">
                  <Ruler className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" strokeWidth={1.8} />
                  <div>
                    <p className="font-medium text-[#111111]">Acerte o tamanho:</p>
                    <p>
                      Fôrma padrão brasileira. Se ficar em dúvida, peça o vídeo do modelo no WhatsApp.
                    </p>
                  </div>
                </div>

                {/* Expandable BR Size Table */}
                {showSizeGuide && (
                  <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 border border-[#cacacb] p-3 text-[13px]">
                    {SIZE_GUIDE_CM.map((row) => (
                      <div
                        key={row.br}
                        className="flex justify-between border-b border-[#e5e5e5] py-1"
                      >
                        <span className="font-medium text-[#111111]">BR {row.br}</span>
                        <span className="text-[#707072]">{row.cm}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* BR Size Buttons */}
                <div className="mt-3 grid grid-cols-5 gap-2">
                  {product.sizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setSelectedSize(size);
                          setSizeError(false);
                          setAddedFeedback(false);
                        }}
                        className={`h-12 cursor-pointer border text-[15px] font-medium transition-colors ${
                          active
                            ? 'border-[#111111] bg-[#111111] text-white'
                            : 'border-[#cacacb] bg-white text-[#111111] hover:border-[#111111]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Desktop CTAs (Mobile uses sticky bottom pill bar just like Nike.com.br) */}
              <div className="mt-6 hidden flex-col gap-3 sm:flex">
                {addedFeedback ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenBag();
                    }}
                    className="btn-primary w-full"
                  >
                    <Check className="h-5 w-5" />
                    <span>Ver no Carrinho</span>
                  </button>
                ) : (
                  <button type="button" onClick={handleAdd} className="btn-primary w-full">
                    Adicionar ao carrinho
                  </button>
                )}
                <a
                  href={whatsappProductUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary w-full"
                >
                  <MessageCircle className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  <span>Pedir direto no WhatsApp</span>
                </a>
              </div>

              {/* Description */}
              <p className="mt-6 text-[15px] font-normal leading-[1.5] text-[#39393b]">
                {product.description}
              </p>

              {/* Stacked PDP Disclosure Rows */}
              <div className="mt-6 border-t border-[#cacacb]">
                <div className="border-b border-[#cacacb]">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDisclosure(openDisclosure === 'details' ? null : 'details')
                    }
                    className="flex w-full cursor-pointer items-center justify-between py-5 text-left text-[15px] font-medium text-[#111111]"
                  >
                    <span>Detalhes do Produto</span>
                    <ChevronDown
                      className={`h-5 w-5 transition-transform ${
                        openDisclosure === 'details' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openDisclosure === 'details' && (
                    <ul className="mb-5 list-disc space-y-2 pl-5 text-[14px] leading-[1.6] text-[#39393b]">
                      {product.details.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                      <li className="text-[#707072]">Referência: {product.sku}</li>
                    </ul>
                  )}
                </div>

                <div className="border-b border-[#cacacb]">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDisclosure(openDisclosure === 'shipping' ? null : 'shipping')
                    }
                    className="flex w-full cursor-pointer items-center justify-between py-5 text-left text-[15px] font-medium text-[#111111]"
                  >
                    <span>Retirada na Loja e Entrega</span>
                    <ChevronDown
                      className={`h-5 w-5 transition-transform ${
                        openDisclosure === 'shipping' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openDisclosure === 'shipping' && (
                    <div className="mb-5 space-y-2 text-[14px] leading-[1.6] text-[#39393b]">
                      <p>
                        Retire pessoalmente no <strong>{STORE_INFO.address}</strong> ({STORE_INFO.hours}).
                      </p>
                      <p>
                        Combine entrega rápida em Rio das Ostras e região direto pelo WhatsApp {STORE_INFO.whatsappDisplay}.
                      </p>
                    </div>
                  )}
                </div>

                <div className="border-b border-[#cacacb]">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDisclosure(openDisclosure === 'reviews' ? null : 'reviews')
                    }
                    className="flex w-full cursor-pointer items-center justify-between py-5 text-left text-[15px] font-medium text-[#111111]"
                  >
                    <span className="flex items-center gap-2">
                      <span>Avaliações ({product.reviewCount})</span>
                      <span className="inline-flex items-center gap-1 text-[14px] text-[#707072]">
                        <Star className="h-3.5 w-3.5 fill-[#b89042] text-[#b89042]" />
                        {product.rating.toFixed(1)}
                      </span>
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 transition-transform ${
                        openDisclosure === 'reviews' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openDisclosure === 'reviews' && (
                    <div className="mb-5 space-y-2 text-[14px] leading-[1.6] text-[#39393b]">
                      <p className="font-medium text-[#111111]">
                        {STORE_INFO.yearsText} entregando qualidade e preço baixo.
                      </p>
                      <p>
                        "Comprei 2 pares no combo e amei! Super confortável e atendimento nota 10 no Feirão." — Camila R., Rio das Ostras
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Floating Bottom Black Pill Bar (Nike.com.br PDP signature) */}
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#e5e5e5] bg-white px-4 py-3 sm:hidden">
          {addedFeedback ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenBag();
              }}
              className="btn-primary w-full"
            >
              <Check className="h-5 w-5" />
              <span>Ver no Carrinho</span>
            </button>
          ) : (
            <button type="button" onClick={handleAdd} className="btn-primary w-full">
              Adicionar ao carrinho
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
