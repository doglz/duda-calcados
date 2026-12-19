import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  Copy,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { Product, STORE_INFO, buildWhatsAppUrl, formatBRL } from '../data/products';

export interface BagItem {
  key: string;
  product: Product;
  size: number;
  colorwayName: string;
  image: string;
  quantity: number;
}

type CheckoutStep = 'cart' | 'review' | 'whatsapp';

// One 6-point polygon per step so the browser can interpolate the arrow shape between steps.
const STEP_HIGHLIGHT_CLIP = [
  'polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%, 0 50%)',
  'polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%, 12px 50%)',
  'polygon(0 0, calc(100% - 12px) 0, calc(100% - 12px) 50%, calc(100% - 12px) 100%, 0 100%, 12px 50%)',
];

interface BagDrawerProps {
  mode: 'bag' | 'favorites' | null;
  items: BagItem[];
  allProducts: Product[];
  favoriteProducts: Product[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
  onQuickAdd: (product: Product, size: number, colorwayName: string, image: string) => void;
  onSelectFavorite: (product: Product) => void;
  onRemoveFavorite: (productId: string) => void;
  onBrowseCombo: () => void;
}

export function BagDrawer({
  mode,
  items,
  allProducts,
  favoriteProducts,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
  onQuickAdd,
  onSelectFavorite,
  onRemoveFavorite,
  onBrowseCombo,
}: BagDrawerProps) {
  const [step, setStep] = useState<CheckoutStep>('cart');
  const [showReservationNotice, setShowReservationNotice] = useState(true);
  const [deliveryMethod, setDeliveryMethod] = useState<'pickup' | 'delivery'>('pickup');
  const [paymentMethod, setPaymentMethod] = useState<'PIX' | 'Cartão' | 'Na loja'>('PIX');
  const [cep, setCep] = useState('');
  const [cepFeedback, setCepFeedback] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; percent: number } | null>(
    null
  );
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [pickingSizeForId, setPickingSizeForId] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const scrollBodyRef = useRef<HTMLDivElement>(null);

  // Reset step to cart when drawer closes or cart becomes empty (except while on final whatsapp step)
  useEffect(() => {
    if (!mode) {
      setStep('cart');
      setCopiedSummary(false);
    }
  }, [mode]);

  useEffect(() => {
    if (items.length === 0 && step === 'review') {
      setStep('cart');
    }
  }, [items.length, step]);

  const STEP_ORDER: CheckoutStep[] = ['cart', 'review', 'whatsapp'];
  const [stepDirection, setStepDirection] = useState<'forward' | 'back'>('forward');

  const goToStep = (next: CheckoutStep) => {
    setStepDirection(STEP_ORDER.indexOf(next) >= STEP_ORDER.indexOf(step) ? 'forward' : 'back');
    setStep(next);
    scrollBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  // Automatic Combo 2 por R$ 100 calculation
  const comboUnitCount = items.reduce(
    (sum, item) => sum + (item.product.comboEligible ? item.quantity : 0),
    0
  );
  const completedCombos = Math.floor(comboUnitCount / 2);
  const comboDiscount = completedCombos * 20;
  const needsOneMoreForCombo = comboUnitCount % 2 === 1;

  const afterCombo = Math.max(0, subtotal - comboDiscount);
  const couponDiscount = appliedCoupon
    ? Math.round(afterCombo * (appliedCoupon.percent / 100) * 100) / 100
    : 0;
  const total = Math.max(0, afterCombo - couponDiscount);

  // Smart "Aproveite também" suggestions
  const suggestions = useMemo(() => {
    const inBagIds = new Set(items.map((i) => i.product.id));
    const candidates = allProducts.filter((p) => !inBagIds.has(p.id));
    const pool = candidates.length >= 3 ? candidates : allProducts;
    return [...pool]
      .sort((a, b) => {
        if (needsOneMoreForCombo) {
          if (a.comboEligible && !b.comboEligible) return -1;
          if (!a.comboEligible && b.comboEligible) return 1;
        }
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      })
      .slice(0, 6);
  }, [allProducts, items, needsOneMoreForCombo]);

  if (!mode) return null;

  const handleCalculateCep = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = cep.replace(/\D/g, '');
    if (digits.length < 8) {
      setCepFeedback('Digite um CEP válido com 8 números.');
      return;
    }
    setDeliveryMethod('delivery');
    setCepFeedback(
      `CEP ${digits.slice(0, 5)}-${digits.slice(5, 8)}: entrega combinada direto no WhatsApp ou retirada grátis no Feirão de Rio das Ostras.`
    );
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    if (code === 'PRIMEIRACOMPRA' || code === 'DUDA5' || code === 'DUDA10') {
      const percent = code === 'DUDA10' ? 10 : 5;
      setAppliedCoupon({ code, percent });
      setCouponFeedback(`Cupom ${code} aplicado (${percent}% de desconto)!`);
    } else {
      setAppliedCoupon(null);
      setCouponFeedback('Cupom inválido. Experimente PRIMEIRACOMPRA para 5% off.');
    }
  };

  const buildOrderMessage = () => {
    const lines = [
      customerName.trim()
        ? `Olá Duda Calçados! Me chamo *${customerName.trim()}* e finalizei meu pedido pelo site:`
        : 'Olá Duda Calçados! Finalizei meu pedido pelo site:',
      '',
      ...items.map(
        (item) =>
          `• ${item.quantity}x *${item.product.name}* (Cor: ${item.colorwayName} · Tam. ${item.size}) — ${formatBRL(
            item.product.price * item.quantity
          )}`
      ),
      '',
    ];
    if (comboDiscount > 0) {
      lines.push(
        `Desconto Combo 2 por R$ 100 (${completedCombos}x): -${formatBRL(comboDiscount)}`
      );
    }
    if (appliedCoupon && couponDiscount > 0) {
      lines.push(
        `Cupom ${appliedCoupon.code} (${appliedCoupon.percent}%): -${formatBRL(couponDiscount)}`
      );
    }
    lines.push(`*Total da compra: ${formatBRL(total)}*`);
    lines.push(`Pagamento: ${paymentMethod}`);
    lines.push(
      deliveryMethod === 'pickup'
        ? `Recebimento: Retirar na loja (${STORE_INFO.address})`
        : `Recebimento: Entrega${cep ? ` (CEP ${cep})` : ' (a combinar)'}`
    );
    if (orderNotes.trim()) {
      lines.push(`Observação: ${orderNotes.trim()}`);
    }
    return lines.join('\n');
  };

  const orderMessageText = buildOrderMessage();
  const whatsappCheckoutUrl = buildWhatsAppUrl(orderMessageText);
  const whatsappHelpUrl = buildWhatsAppUrl(
    'Olá Duda Calçados! Preciso de ajuda com o meu carrinho no site.'
  );

  const handleBack = () => {
    if (mode === 'bag' && step === 'review') {
      goToStep('cart');
      return;
    }
    if (mode === 'bag' && step === 'whatsapp') {
      goToStep('review');
      return;
    }
    onClose();
  };

  const handleSendToWhatsApp = () => {
    window.open(whatsappCheckoutUrl, '_blank', 'noopener,noreferrer');
    goToStep('whatsapp');
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(orderMessageText);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      setCopiedSummary(false);
    }
  };

  const stepIndex = step === 'cart' ? 1 : step === 'review' ? 2 : 3;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'bag' ? 'Meu Carrinho' : 'Meus Favoritos'}
    >
      <aside
        className="flex h-[100dvh] w-full flex-col bg-white sm:max-w-[480px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Nike-Style Minimal Header: < Back + Centered Logo */}
        <div className="relative flex h-[56px] shrink-0 items-center justify-center border-b border-[#e5e5e5] bg-white px-4">
          <button
            type="button"
            onClick={handleBack}
            aria-label={step === 'cart' ? 'Fechar' : 'Voltar etapa'}
            className="btn-icon-circular absolute left-2 hover:bg-[#f5f5f5]"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={1.8} />
          </button>
          <img
            src="/images/logo-duda.png"
            alt="Duda Calçados"
            className="h-7 w-auto object-contain"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="btn-icon-circular absolute right-2 hidden hover:bg-[#f5f5f5] sm:inline-flex"
          >
            <X className="h-5 w-5" strokeWidth={1.8} />
          </button>
        </div>

        {/* Chevron 3-Step Bar (Cart Mode Only): a sliding white arrow marks the active step */}
        {mode === 'bag' && (
          <div className="relative grid shrink-0 grid-cols-3 overflow-hidden bg-[#e5e5e5] text-[13px] font-medium">
            {/* Chevron separators keep the arrow language on inactive steps too */}
            {[1, 2].map((i) => (
              <svg
                key={i}
                aria-hidden="true"
                viewBox="0 0 12 44"
                preserveAspectRatio="none"
                className="pointer-events-none absolute top-0 h-full w-3"
                style={{ left: `calc(${i} * 100% / 3)` }}
              >
                <polyline
                  points="0,0 12,22 0,44"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            ))}

            {/* Sliding highlight (same 6-point polygon in every step so clip-path animates) */}
            <span
              aria-hidden="true"
              className="checkout-step-highlight pointer-events-none absolute inset-y-0 bg-white"
              style={{
                left: `calc(${stepIndex - 1} * 100% / 3)`,
                width: 'calc(100% / 3 + 12px)',
                clipPath: STEP_HIGHLIGHT_CLIP[stepIndex - 1],
              }}
            />

            {(
              [
                { key: 'cart', label: 'Carrinho', n: 1 },
                { key: 'review', label: 'Revisão', n: 2 },
                { key: 'whatsapp', label: 'WhatsApp', n: 3 },
              ] as const
            ).map(({ key, label, n }) => {
              const isActive = stepIndex === n;
              const isDone = stepIndex > n || (n === 3 && stepIndex === 3);
              const canGo =
                key === 'cart' || (key === 'review' && items.length > 0) || isActive;
              return (
                <button
                  key={key}
                  type="button"
                  disabled={!canGo}
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => canGo && !isActive && goToStep(key)}
                  className={`relative z-[1] flex items-center justify-center gap-1.5 py-3 pl-2 transition-colors duration-300 ${
                    isActive || isDone ? 'text-[#111111]' : 'text-[#707072]'
                  } ${
                    canGo && !isActive
                      ? 'cursor-pointer hover:text-[#111111]'
                      : canGo
                        ? 'cursor-default'
                        : 'cursor-not-allowed'
                  }`}
                >
                  <span
                    key={isDone ? 'done' : 'todo'}
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold text-white transition-colors duration-300 ${
                      isDone ? 'animate-badge-pop bg-[#007d48]' : isActive ? 'bg-[#111111]' : 'bg-[#9e9ea0]'
                    }`}
                  >
                    {isDone ? <Check className="h-3 w-3" strokeWidth={2.5} /> : n}
                  </span>
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Scrollable Body */}
        <div
          key={mode === 'bag' ? step : 'favorites'}
          ref={scrollBodyRef}
          className={`flex-1 overflow-y-auto px-5 py-5 ${
            mode === 'bag'
              ? stepDirection === 'forward'
                ? 'animate-step-forward'
                : 'animate-step-back'
              : ''
          }`}
        >
          {mode === 'favorites' ? (
            <>
              <h2 className="mb-4 text-[20px] font-medium text-[#111111]">
                Favoritos ({favoriteProducts.length})
              </h2>
              {favoriteProducts.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-[16px] font-medium text-[#111111]">
                    Sua lista de favoritos está vazia.
                  </p>
                  <p className="mt-2 text-[14px] text-[#707072]">
                    Toque no coração em qualquer calçado para salvar aqui.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#e5e5e5]">
                  {favoriteProducts.map((product) => (
                    <div key={product.id} className="flex gap-4 py-4 first:pt-0">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectFavorite(product);
                        }}
                        className="h-24 w-24 shrink-0 cursor-pointer bg-[#f5f5f5]"
                      >
                        <img
                          src={product.colorways[0].image}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      </button>
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <p className="text-[15px] font-medium text-[#111111]">
                            {product.name}
                          </p>
                          <p className="text-[13px] text-[#707072]">{product.subtitle}</p>
                          <p className="mt-1 text-[15px] font-medium text-[#111111]">
                            {formatBRL(product.price)}
                            {product.comboEligible && (
                              <span className="ml-2 text-[13px] text-[#d30005]">
                                2 por R$ 100
                              </span>
                            )}
                          </p>
                        </div>
                        <div className="mt-2 flex items-center gap-4">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectFavorite(product);
                            }}
                            className="cursor-pointer text-[13px] font-medium text-[#111111] underline underline-offset-4"
                          >
                            Escolher tamanho
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveFavorite(product.id)}
                            className="cursor-pointer text-[13px] text-[#707072] hover:text-[#111111]"
                          >
                            Remover
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : step === 'cart' ? (
            /* ==================== STEP 1: CARRINHO ==================== */
            <>
              {items.length > 0 && showReservationNotice && (
                <div className="mb-5 flex items-start justify-between gap-3 rounded-[8px] bg-[#f5f5f5] p-4">
                  <div className="text-[13px] leading-[1.45] text-[#111111]">
                    <p className="font-semibold">
                      Os produtos no carrinho não estão reservados.
                    </p>
                    <p className="text-[#39393b]">
                      Finalize seu pedido no WhatsApp antes que o estoque acabe.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowReservationNotice(false)}
                    aria-label="Fechar aviso"
                    className="cursor-pointer p-0.5 text-[#39393b] hover:text-[#111111]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {items.length === 0 ? (
                <div className="flex flex-col items-center py-10 text-center">
                  <ShoppingBag className="h-10 w-10 text-[#9e9ea0]" strokeWidth={1.5} />
                  <p className="mt-4 text-[18px] font-medium text-[#111111]">
                    Seu carrinho está vazio.
                  </p>
                  <p className="mt-1 max-w-[30ch] text-[14px] text-[#707072]">
                    Escolha seus calçados abaixo ou monte seu Combo 2 por R$ 100.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onBrowseCombo();
                    }}
                    className="btn-primary mt-5"
                  >
                    Ver Combo 2 por R$ 100
                  </button>
                </div>
              ) : (
                <>
                  {needsOneMoreForCombo && (
                    <div className="mb-5 border-l-2 border-[#d30005] bg-[#f5f5f5] px-4 py-3 text-[13px] text-[#111111]">
                      <span className="font-semibold text-[#d30005]">Dica:</span> adicione +1 tênis da seleção abaixo e leve os{' '}
                      <strong>2 por R$ 100,00</strong>!
                    </div>
                  )}

                  {/* Cart Item List */}
                  <div className="divide-y divide-[#e5e5e5]">
                    {items.map((item) => (
                      <div key={item.key} className="py-5 first:pt-0">
                        <div className="flex gap-4">
                          <div className="flex w-[104px] shrink-0 flex-col items-center gap-3">
                            <div className="aspect-square w-[104px] overflow-hidden bg-[#f5f5f5]">
                              <img
                                src={item.image}
                                alt={item.product.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="flex w-full items-center justify-between">
                              <button
                                type="button"
                                onClick={() =>
                                  item.quantity === 1
                                    ? onRemoveItem(item.key)
                                    : onUpdateQty(item.key, -1)
                                }
                                aria-label={
                                  item.quantity === 1
                                    ? 'Remover item'
                                    : 'Diminuir quantidade'
                                }
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#f5f5f5] text-[#111111] hover:bg-[#e5e5e5]"
                              >
                                {item.quantity === 1 ? (
                                  <Trash2 className="h-4 w-4" strokeWidth={1.7} />
                                ) : (
                                  <Minus className="h-4 w-4" strokeWidth={1.8} />
                                )}
                              </button>
                              <span className="text-[14px] font-medium text-[#111111]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                aria-label="Aumentar quantidade"
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#f5f5f5] text-[#111111] hover:bg-[#e5e5e5]"
                              >
                                <Plus className="h-4 w-4" strokeWidth={1.8} />
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-1 flex-col">
                            <p className="text-[15px] font-medium leading-[1.35] text-[#111111]">
                              {item.product.name}
                            </p>
                            <p className="mt-1.5 text-[13px] text-[#707072]">
                              Cor: {item.colorwayName}
                            </p>
                            <p className="text-[13px] text-[#707072]">
                              Tamanho: {item.size}
                            </p>
                            <div className="mt-3">
                              <p className="text-[15px] font-semibold text-[#111111]">
                                {formatBRL(item.product.price * item.quantity)}
                              </p>
                              {item.product.comboEligible ? (
                                <p className="mt-0.5 text-[13px] font-medium text-[#007d48]">
                                  Participa do Combo 2 por R$ 100
                                </p>
                              ) : (
                                <p className="mt-0.5 text-[13px] text-[#707072]">
                                  no PIX ou Cartão
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Entrega ou retirada */}
                  <div className="mt-6 border-t border-[#e5e5e5] pt-6">
                    <h3 className="text-[18px] font-semibold text-[#111111]">
                      Entrega ou retirada
                    </h3>
                    <div className="mt-3 grid grid-cols-2 items-start gap-2">
                      {(
                        [
                          { value: 'pickup', title: 'Retirar no Feirão', note: 'Grátis' },
                          { value: 'delivery', title: 'Receber em casa', note: null },
                        ] as const
                      ).map((opt) => {
                        const active = deliveryMethod === opt.value;
                        return (
                          <div key={opt.value} className="flex flex-col items-center">
                            <button
                              type="button"
                              aria-pressed={active}
                              onClick={() => setDeliveryMethod(opt.value)}
                              className={`h-10 w-full cursor-pointer whitespace-nowrap rounded-[30px] px-3 text-[13px] font-medium transition-colors ${
                                active
                                  ? 'bg-[#111111] text-white'
                                  : 'border border-[#cacacb] bg-white text-[#111111] hover:border-[#111111]'
                              }`}
                            >
                              {opt.title}
                            </button>
                            {opt.note && (
                              <span className="mt-1 text-[11px] font-medium text-[#007d48]">
                                {opt.note}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {deliveryMethod === 'delivery' ? (
                      <form onSubmit={handleCalculateCep} className="mt-3">
                        <div className="flex h-[52px] items-center gap-2 rounded-[10px] border border-[#707072] bg-white pl-4 pr-2 focus-within:border-[#111111]">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={cep}
                            onChange={(e) => setCep(e.target.value)}
                            placeholder="Seu CEP (00000-000)"
                            maxLength={9}
                            aria-label="CEP para entrega"
                            className="min-w-0 flex-1 bg-transparent text-[15px] text-[#111111] placeholder-[#707072] focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="h-9 shrink-0 cursor-pointer rounded-[30px] border border-[#cacacb] bg-white px-5 text-[14px] font-medium text-[#111111] hover:border-[#111111]"
                          >
                            Calcular
                          </button>
                        </div>
                        {cepFeedback && (
                          <p className="mt-2 text-[12px] font-medium text-[#007d48]">
                            {cepFeedback}
                          </p>
                        )}
                      </form>
                    ) : (
                      <p className="mt-2.5 text-[13px] text-[#707072]">
                        Retire em <strong>{STORE_INFO.address}</strong> ({STORE_INFO.hours}).
                      </p>
                    )}
                  </div>

                  {/* Cupom de desconto */}
                  <div className="mt-6">
                    <h3 className="text-[18px] font-semibold text-[#111111]">
                      Cupom de desconto
                    </h3>
                    <form onSubmit={handleApplyCoupon} className="mt-3">
                      <div className="flex h-[52px] items-center gap-2 rounded-[10px] border border-[#707072] bg-white pl-4 pr-2 focus-within:border-[#111111]">
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="Código do cupom"
                          aria-label="Cupom de desconto"
                          autoCapitalize="characters"
                          className="min-w-0 flex-1 bg-transparent text-[14px] text-[#111111] placeholder-[#707072] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="h-9 shrink-0 cursor-pointer rounded-[30px] border border-[#cacacb] bg-white px-5 text-[14px] font-medium text-[#111111] hover:border-[#111111]"
                        >
                          Aplicar
                        </button>
                      </div>
                      {couponFeedback && (
                        <p
                          className={`mt-2 text-[12px] font-medium ${
                            appliedCoupon ? 'text-[#007d48]' : 'text-[#d30005]'
                          }`}
                        >
                          {couponFeedback}
                        </p>
                      )}
                    </form>
                    <div className="mt-3 flex items-start gap-2 text-[13px] text-[#707072]">
                      <Tag className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
                      <p>
                        <strong className="text-[#111111]">Promoção ativa:</strong> leve 2 pares da linha Combo por{' '}
                        <strong className="text-[#111111]">R$ 100,00</strong> automaticamente.
                      </p>
                    </div>
                  </div>

                  {/* Resumo + Continuar para Revisão */}
                  <div className="mt-7 border-t border-[#e5e5e5] pt-6">
                    <h3 className="text-[20px] font-semibold text-[#111111]">Resumo</h3>

                    <div className="mt-4 space-y-2.5 text-[14px]">
                      <div className="flex justify-between text-[#39393b]">
                        <span>Valor dos produtos</span>
                        <span>{formatBRL(subtotal)}</span>
                      </div>

                      {comboDiscount > 0 && (
                        <div className="flex justify-between font-medium text-[#007d48]">
                          <span>Desconto Combo (2 por R$ 100)</span>
                          <span>- {formatBRL(comboDiscount)}</span>
                        </div>
                      )}

                      {couponDiscount > 0 && appliedCoupon && (
                        <div className="flex justify-between font-medium text-[#007d48]">
                          <span>Cupom {appliedCoupon.code}</span>
                          <span>- {formatBRL(couponDiscount)}</span>
                        </div>
                      )}

                      <div className="flex items-start justify-between border-t border-[#e5e5e5] pt-4">
                        <span className="text-[16px] font-semibold text-[#111111]">
                          Total da compra
                        </span>
                        <div className="text-right">
                          <p className="text-[16px] font-semibold text-[#111111]">
                            {formatBRL(total)}
                          </p>
                          <p className="text-[12px] text-[#707072]">
                            no PIX, cartão ou na loja
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Advances to Step 2: Revisão (exactly like Nike's "Continuar") */}
                    <button
                      type="button"
                      onClick={() => goToStep('review')}
                      className="btn-primary mt-6 w-full"
                    >
                      Continuar
                    </button>
                  </div>
                </>
              )}

              {/* Aproveite também */}
              <div className="mt-10 border-t border-[#e5e5e5] pt-7">
                <h3 className="text-[20px] font-medium text-[#111111]">
                  Aproveite também
                </h3>
                <div className="no-scrollbar mt-4 -mx-5 flex gap-3 overflow-x-auto px-5 pb-2">
                  {suggestions.map((item) => {
                    const isPicking = pickingSizeForId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="flex w-[168px] shrink-0 flex-col justify-between"
                      >
                        <div>
                          <div className="relative aspect-square w-full overflow-hidden bg-[#f5f5f5]">
                            <img
                              src={item.colorways[0].image}
                              alt={item.name}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                            {item.comboEligible && (
                              <span className="absolute left-2 top-2 rounded-[30px] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#d30005]">
                                2 por R$ 100
                              </span>
                            )}
                          </div>
                          <p className="mt-2.5 line-clamp-2 text-[14px] font-semibold leading-[1.3] text-[#111111]">
                            {item.name}
                          </p>
                          <p className="mt-1 text-[13px] text-[#39393b]">
                            <strong className="text-[#111111]">
                              {formatBRL(item.price)}
                            </strong>{' '}
                            {item.comboEligible ? '· Combo' : 'no Pix'}
                          </p>
                        </div>

                        {isPicking ? (
                          <div className="mt-3 rounded-[10px] border border-[#111111] bg-white p-2">
                            <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-[#111111]">
                              <span>Qual número?</span>
                              <button
                                type="button"
                                onClick={() => setPickingSizeForId(null)}
                                aria-label="Cancelar"
                                className="cursor-pointer text-[#707072]"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <div className="grid grid-cols-3 gap-1">
                              {item.sizes.slice(0, 6).map((sz) => (
                                <button
                                  key={sz}
                                  type="button"
                                  onClick={() => {
                                    onQuickAdd(
                                      item,
                                      sz,
                                      item.colorways[0].name,
                                      item.colorways[0].image
                                    );
                                    setPickingSizeForId(null);
                                  }}
                                  className="h-7 cursor-pointer border border-[#cacacb] text-[12px] font-medium text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-white"
                                >
                                  {sz}
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPickingSizeForId(item.id)}
                            className="mt-3 h-9 w-full cursor-pointer rounded-[30px] border border-[#111111] bg-white text-[14px] font-medium text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
                          >
                            Adicionar
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 pb-4 text-center">
                <a
                  href={whatsappHelpUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[14px] font-medium text-[#111111] underline underline-offset-4 hover:text-[#707072]"
                >
                  Precisa de ajuda? Fale no WhatsApp
                </a>
              </div>
            </>
          ) : step === 'review' ? (
            /* ==================== STEP 2: REVISÃO DO PEDIDO ==================== */
            <div className="flex flex-col">
              <div className="flex items-center justify-between">
                <h2 className="text-[22px] font-semibold text-[#111111]">
                  Revisão do pedido
                </h2>
                <button
                  type="button"
                  onClick={() => goToStep('cart')}
                  className="cursor-pointer text-[13px] font-medium text-[#707072] underline underline-offset-4 hover:text-[#111111]"
                >
                  Editar carrinho
                </button>
              </div>
              <p className="mt-1 text-[14px] text-[#707072]">
                Confira seus itens e escolha como prefere pagar antes de enviar para o WhatsApp da loja.
              </p>

              {/* Compact Order Items Review */}
              <div className="mt-5 divide-y divide-[#e5e5e5] border-t border-b border-[#e5e5e5]">
                {items.map((item) => (
                  <div key={item.key} className="flex items-center gap-3.5 py-3.5">
                    <div className="h-16 w-16 shrink-0 bg-[#f5f5f5]">
                      <img
                        src={item.image}
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium text-[#111111]">
                        {item.quantity}x {item.product.name}
                      </p>
                      <p className="text-[12px] text-[#707072]">
                        Cor: {item.colorwayName} · Tam. {item.size}
                      </p>
                    </div>
                    <span className="text-[14px] font-semibold text-[#111111]">
                      {formatBRL(item.product.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Delivery / Pickup Summary Box */}
              <div className="mt-5 flex items-start justify-between gap-3 bg-[#f5f5f5] p-4">
                <div className="flex items-start gap-3">
                  {deliveryMethod === 'pickup' ? (
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
                  ) : (
                    <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
                  )}
                  <div className="text-[13px] leading-[1.45]">
                    <p className="font-semibold text-[#111111]">
                      {deliveryMethod === 'pickup'
                        ? 'Retirada no Feirão de Rio das Ostras'
                        : 'Entrega a combinar no WhatsApp'}
                    </p>
                    <p className="text-[#707072]">
                      {deliveryMethod === 'pickup'
                        ? `${STORE_INFO.hours} · Grátis`
                        : cep
                          ? `CEP informado: ${cep}`
                          : 'Informe seu bairro/endereço ao finalizar no WhatsApp'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDeliveryMethod((m) => (m === 'pickup' ? 'delivery' : 'pickup'))
                  }
                  className="shrink-0 cursor-pointer text-[12px] font-medium text-[#111111] underline underline-offset-4"
                >
                  Trocar
                </button>
              </div>

              {/* Customer Info + Payment Method */}
              <div className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="review-customer-name"
                    className="block text-[14px] font-medium text-[#111111]"
                  >
                    Seu nome
                  </label>
                  <input
                    id="review-customer-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ex: Maria Silva (opcional)"
                    className="mt-1.5 h-[46px] w-full rounded-[10px] border border-[#707072] bg-white px-3.5 text-[14px] text-[#111111] placeholder-[#707072] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block text-[14px] font-medium text-[#111111]">
                    Forma de pagamento
                  </span>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(['PIX', 'Cartão', 'Na loja'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`h-10 cursor-pointer rounded-[30px] text-[13px] font-medium transition-colors ${
                          paymentMethod === method
                            ? 'bg-[#111111] text-white'
                            : 'border border-[#cacacb] bg-white text-[#111111] hover:border-[#111111]'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-order-notes"
                    className="block text-[14px] font-medium text-[#111111]"
                  >
                    Observação (opcional)
                  </label>
                  <input
                    id="review-order-notes"
                    type="text"
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder="Ex: Passo às 15h para retirar / quero ver vídeo no pé"
                    className="mt-1.5 h-[46px] w-full rounded-[10px] border border-[#cacacb] bg-white px-3.5 text-[14px] text-[#111111] placeholder-[#707072] focus:border-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              {/* Final Summary */}
              <div className="mt-6 border-t border-[#e5e5e5] pt-5">
                <div className="space-y-2 text-[14px]">
                  <div className="flex justify-between text-[#39393b]">
                    <span>Valor dos produtos</span>
                    <span>{formatBRL(subtotal)}</span>
                  </div>
                  {comboDiscount > 0 && (
                    <div className="flex justify-between font-medium text-[#007d48]">
                      <span>Desconto Combo (2 por R$ 100)</span>
                      <span>- {formatBRL(comboDiscount)}</span>
                    </div>
                  )}
                  {couponDiscount > 0 && appliedCoupon && (
                    <div className="flex justify-between font-medium text-[#007d48]">
                      <span>Cupom {appliedCoupon.code}</span>
                      <span>- {formatBRL(couponDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-[#e5e5e5] pt-3 text-[16px] font-semibold text-[#111111]">
                    <span>Total da compra</span>
                    <span>{formatBRL(total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSendToWhatsApp}
                  className="btn-primary mt-6 w-full"
                >
                  <MessageCircle className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  <span>Enviar Pedido no WhatsApp</span>
                </button>
                <p className="mt-2.5 text-center text-[12px] text-[#707072]">
                  Você será redirecionado para o WhatsApp {STORE_INFO.whatsappDisplay}
                </p>
              </div>
            </div>
          ) : (
            /* ==================== STEP 3: WHATSAPP CONFIRMATION ==================== */
            <div className="flex flex-col py-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#007d48] text-white">
                <Check className="h-6 w-6" strokeWidth={2.4} />
              </div>

              <h2 className="mt-5 text-[24px] font-semibold leading-[1.2] text-[#111111]">
                Pedido pronto no WhatsApp!
              </h2>
              <p className="mt-2 text-[15px] leading-[1.5] text-[#39393b]">
                Abrimos o WhatsApp da <strong>Duda Calçados ({STORE_INFO.whatsappDisplay})</strong> com todos os itens do seu pedido montados. É só tocar em <strong>Enviar</strong> lá no chat.
              </p>

              {/* Message Preview Card */}
              <div className="mt-6 rounded-[10px] border border-[#e5e5e5] bg-[#f5f5f5] p-4">
                <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-[#707072]">
                  Resumo enviado
                </p>
                <pre className="whitespace-pre-wrap font-sans text-[13px] leading-[1.5] text-[#111111]">
                  {orderMessageText}
                </pre>
              </div>

              <div className="mt-6 flex flex-col gap-3">
                <a
                  href={whatsappCheckoutUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary w-full"
                >
                  <MessageCircle className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  <span>Abrir WhatsApp novamente</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="btn-secondary w-full"
                >
                  {copiedSummary ? (
                    <>
                      <Check className="h-4 w-4 text-[#007d48]" />
                      <span>Resumo copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copiar resumo do pedido</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClearBag();
                    setStep('cart');
                    onClose();
                  }}
                  className="mt-2 cursor-pointer py-2 text-center text-[14px] font-medium text-[#707072] underline underline-offset-4 hover:text-[#111111]"
                >
                  Limpar carrinho e voltar à loja
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
