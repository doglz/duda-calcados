export const STORE_INFO = {
  name: 'Duda Calçados',
  tagline: 'Entregamos qualidade e preço baixo',
  yearsText: 'Há mais de 10 anos',
  instagramHandle: '@duda.calcadosro',
  instagramUrl: 'https://www.instagram.com/duda.calcadosro/',
  whatsappDigits: '5522998814024',
  whatsappDisplay: '(22) 99881-4024',
  address: 'Feirão de Rio das Ostras — RJ',
  hours: 'Seg a Sáb · 10:00 às 18:30',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Feirao+de+Rio+das+Ostras+RJ',
} as const;

export interface Colorway {
  name: string;
  hex: string;
  image: string;
}

export interface Product {
  id: string;
  brand: 'Nike' | 'Adidas';
  name: string;
  subtitle: string;
  category: 'Streetwear' | 'Esportivo' | 'Casual';
  gender: 'Feminino' | 'Masculino' | 'Unissex';
  price: number;
  originalPrice?: number;
  comboEligible?: boolean;
  badge?: string;
  featured?: boolean;
  rating: number;
  reviewCount: number;
  sizes: number[];
  colorways: Colorway[];
  description: string;
  details: string[];
  sku: string;
}

export const PRODUCTS: Product[] = [
  // ==================== 6 MODELOS NIKE ====================
  {
    id: 'nike-dunk-azul',
    brand: 'Nike',
    name: 'Nike Dunk Low Branco & Azul',
    subtitle: 'Nike · Streetwear Unissex',
    category: 'Streetwear',
    gender: 'Unissex',
    price: 139.9,
    originalPrice: 169.9,
    badge: 'Mais Pedido',
    featured: true,
    rating: 4.9,
    reviewCount: 218,
    sizes: [34, 35, 36, 37, 38, 39, 40, 41, 42, 43],
    colorways: [
      { name: 'Branco / Azul Royal', hex: '#2642a8', image: '/images/nike-dunk-azul.jpg' },
      { name: 'Preto / Branco', hex: '#111111', image: '/images/nike-airmax-90.jpg' },
      { name: 'Branco / Preto', hex: '#f2f2f2', image: '/images/nike-airmax-dn.jpg' },
    ],
    description:
      'Ícone do streetwear com cabedal branco limpo e Swoosh azul royal marcante. Vai com jeans, cargo ou alfaiataria com conforto para o dia inteiro.',
    details: [
      'Cabedal macio de fácil limpeza com perfurações frontais respiráveis',
      'Solado reto de borracha bicolor com ótima aderência urbana',
      'Colarinho acolchoado confortável no tornozelo',
      'Disponível no Feirão de Rio das Ostras e envio via WhatsApp',
    ],
    sku: 'NK-DK-001',
  },
  {
    id: 'nike-airmax-90',
    brand: 'Nike',
    name: 'Nike Air Max 90 Preto & Branco',
    subtitle: 'Nike · Streetwear Clássico Unissex',
    category: 'Streetwear',
    gender: 'Unissex',
    price: 149.9,
    originalPrice: 189.9,
    badge: 'Clássico',
    featured: true,
    rating: 4.9,
    reviewCount: 174,
    sizes: [36, 37, 38, 39, 40, 41, 42, 43],
    colorways: [
      { name: 'Preto / Branco', hex: '#111111', image: '/images/nike-airmax-90.jpg' },
      { name: 'Branco / Preto', hex: '#f2f2f2', image: '/images/nike-airmax-dn.jpg' },
      { name: 'Branco / Azul Royal', hex: '#2642a8', image: '/images/nike-dunk-azul.jpg' },
    ],
    description:
      'Visual atemporal em preto fosco com Swoosh branco e cápsula de amortecimento aparente no calcanhar. Presença forte em qualquer produção.',
    details: [
      'Combinação de malha respirável e recortes estruturados em preto',
      'Entressola com janela de ar visível para maciez na pisada',
      'Solado waffle de alta durabilidade',
      'Fôrma padrão brasileira (BR 36 ao 43)',
    ],
    sku: 'NK-AM90-002',
  },
  {
    id: 'nike-airmax-dn',
    brand: 'Nike',
    name: 'Nike Air Max Dn Branco & Preto',
    subtitle: 'Nike · Streetwear Performance Unissex',
    category: 'Streetwear',
    gender: 'Unissex',
    price: 169.9,
    badge: 'Lançamento',
    rating: 5.0,
    reviewCount: 112,
    sizes: [35, 36, 37, 38, 39, 40, 41, 42, 43],
    colorways: [
      { name: 'Branco / Preto', hex: '#f2f2f2', image: '/images/nike-airmax-dn.jpg' },
      { name: 'Preto / Branco', hex: '#111111', image: '/images/nike-airmax-90.jpg' },
    ],
    description:
      'Design futurista com tubos de amortecimento dinâmico no calcanhar e cabedal texturizado respirável. Conforto extremo e visual que chama atenção.',
    details: [
      'Sistema com 4 tubos de amortecimento no calcanhar',
      'Cabedal em malha texturizada super leve e arejada',
      'Base estável para longas horas em pé ou caminhadas',
      'Peça vídeo do modelo no pé pelo WhatsApp',
    ],
    sku: 'NK-AMDN-003',
  },
  {
    id: 'nike-revolution-azul',
    brand: 'Nike',
    name: 'Nike Revolution 7 Azul & Branco',
    subtitle: 'Nike · Esportivo · Entra no Combo 2 por R$ 100',
    category: 'Esportivo',
    gender: 'Masculino',
    price: 60.0,
    comboEligible: true,
    badge: '2 por R$ 100',
    rating: 4.9,
    reviewCount: 265,
    sizes: [37, 38, 39, 40, 41, 42, 43],
    colorways: [
      { name: 'Azul Royal / Branco', hex: '#2836a3', image: '/images/nike-revolution-azul.jpg' },
      { name: 'Rosa Coral / Preto', hex: '#ff6f7d', image: '/images/nike-revolution-rosa.jpg' },
      { name: 'Off-White / Prata', hex: '#e6e4de', image: '/images/nike-offwhite-azul.jpg' },
    ],
    description:
      'Leve, respirável e macio para academia, caminhada e rotina diária. Leve 1 par por R$ 60 ou combine 2 pares do combo por apenas R$ 100.',
    details: [
      'Promoção oficial: 1 par por R$ 60,00 ou 2 pares por R$ 100,00',
      'Cabedal em mesh respirável que mantém o pé fresco',
      'Entressola em espuma leve com ótima absorção de impacto',
      'Ideal para corrida leve, academia e trabalho',
    ],
    sku: 'NK-RV-004',
  },
  {
    id: 'nike-revolution-rosa',
    brand: 'Nike',
    name: 'Nike Revolution 7 Rosa Coral',
    subtitle: 'Nike · Esportivo Feminino · Combo 2 por R$ 100',
    category: 'Esportivo',
    gender: 'Feminino',
    price: 60.0,
    comboEligible: true,
    badge: '2 por R$ 100',
    rating: 4.9,
    reviewCount: 194,
    sizes: [34, 35, 36, 37, 38, 39],
    colorways: [
      { name: 'Rosa Coral / Preto', hex: '#ff6f7d', image: '/images/nike-revolution-rosa.jpg' },
      { name: 'Off-White / Azul', hex: '#e6e4de', image: '/images/nike-offwhite-azul.jpg' },
      { name: 'Azul Royal / Branco', hex: '#2836a3', image: '/images/nike-revolution-azul.jpg' },
    ],
    description:
      'Cor vibrante em rosa coral com Swoosh preto e entressola super macia. Perfeito para treinar ou montar seu combo levando 2 pares por R$ 100.',
    details: [
      'Promoção oficial: 1 par por R$ 60,00 ou 2 pares por R$ 100,00',
      'Malha leve e respirável para treinos e caminhadas',
      'Interior macio que abraça o calcanhar sem apertar',
      'Fôrma padrão brasileira (BR 34 ao 39)',
    ],
    sku: 'NK-RV-005',
  },
  {
    id: 'nike-offwhite-azul',
    brand: 'Nike',
    name: 'Nike Runner Off-White & Azul',
    subtitle: 'Nike · Esportivo Conforto · Combo 2 por R$ 100',
    category: 'Esportivo',
    gender: 'Unissex',
    price: 60.0,
    comboEligible: true,
    badge: '2 por R$ 100',
    rating: 4.8,
    reviewCount: 158,
    sizes: [34, 35, 36, 37, 38, 39, 40, 41],
    colorways: [
      { name: 'Off-White / Prata / Azul', hex: '#e6e4de', image: '/images/nike-offwhite-azul.jpg' },
      { name: 'Rosa Coral / Preto', hex: '#ff6f7d', image: '/images/nike-revolution-rosa.jpg' },
      { name: 'Azul Royal / Branco', hex: '#2836a3', image: '/images/nike-revolution-azul.jpg' },
    ],
    description:
      'Tom off-white neutro com detalhes em azul turquesa e sola gum discreta. Ultra leve para quem passa o dia em movimento — entra no Combo 2 por R$ 100.',
    details: [
      'Promoção oficial: 1 par por R$ 60,00 ou 2 pares por R$ 100,00',
      'Puxador traseiro que facilita o calce no dia a dia',
      'Entressola esculpida ultraleve com solado de borracha natural',
      'Combina facilmente com roupas de treino ou passeio',
    ],
    sku: 'NK-OW-006',
  },

  // ==================== 4 MODELOS ADIDAS ====================
  {
    id: 'adidas-campus-verde',
    brand: 'Adidas',
    name: 'Adidas Campus 00s Verde & Branco',
    subtitle: 'Adidas · Streetwear / Skate Unissex',
    category: 'Streetwear',
    gender: 'Unissex',
    price: 139.9,
    badge: 'Sucesso no Insta',
    featured: true,
    rating: 5.0,
    reviewCount: 242,
    sizes: [34, 35, 36, 37, 38, 39, 40, 41, 42, 43],
    colorways: [
      { name: 'Verde Camurça / Branco', hex: '#14583b', image: '/images/adidas-campus-verde.png' },
      { name: 'Creme / Bordô', hex: '#e9e2ce', image: '/images/adidas-forum-creme.png' },
      { name: 'Preto / Branco', hex: '#111111', image: '/images/adidas-court-preto.png' },
    ],
    description:
      'O queridinho do momento em camurça verde com as 3 listras brancas, cadarço largo (fat lace) e sola gum. Estilo skate anos 2000 com conforto imediato.',
    details: [
      'Acabamento em camurça macia verde bandeira com 3 listras contrastantes',
      'Língua acolchoada e cadarço largo no estilo clássico Campus 00s',
      'Solado off-white com base em borracha gum',
      'Um dos modelos mais pedidos no @duda.calcadosro',
    ],
    sku: 'AD-CP-007',
  },
  {
    id: 'adidas-forum-creme',
    brand: 'Adidas',
    name: 'Adidas Forum Low Creme & Bordô',
    subtitle: 'Adidas · Streetwear Retrô Unissex',
    category: 'Streetwear',
    gender: 'Unissex',
    price: 149.9,
    originalPrice: 179.9,
    badge: 'Mais Pedido',
    featured: true,
    rating: 4.9,
    reviewCount: 163,
    sizes: [34, 35, 36, 37, 38, 39, 40, 41, 42],
    colorways: [
      { name: 'Creme / Bordô / Dourado', hex: '#632833', image: '/images/adidas-forum-creme.png' },
      { name: 'Verde Camurça / Branco', hex: '#14583b', image: '/images/adidas-campus-verde.png' },
      { name: 'Branco / Azul Marinho', hex: '#234488', image: '/images/adidas-court-branco-azul.png' },
    ],
    description:
      'Paleta retrô sofisticada em creme, bordô e logo Trefoil dourado com sola gum. Um clássico que eleva qualquer look casual com conforto absoluto.',
    details: [
      'Recortes em couro sintético macio tom creme vintage',
      '3 listras e forro interno em bordô com logo dourado lateral',
      'Entressola creme e solado antiderrapante gum',
      'Fôrma padrão brasileira',
    ],
    sku: 'AD-FR-008',
  },
  {
    id: 'adidas-court-branco-azul',
    brand: 'Adidas',
    name: 'Adidas Grand Court Branco & Azul',
    subtitle: 'Adidas · Casual Clássico Unissex',
    category: 'Casual',
    gender: 'Unissex',
    price: 119.9,
    originalPrice: 149.9,
    badge: 'Oferta',
    rating: 4.9,
    reviewCount: 141,
    sizes: [34, 35, 36, 37, 38, 39, 40, 41, 42, 43],
    colorways: [
      { name: 'Branco / Azul Marinho', hex: '#234488', image: '/images/adidas-court-branco-azul.png' },
      { name: 'Preto / Branco', hex: '#111111', image: '/images/adidas-court-preto.png' },
    ],
    description:
      'Clássico branco com as 3 listras em azul marinho e solado reto limpo. Fácil de limpar, versátil para o trabalho, faculdade e fim de semana.',
    details: [
      'Cabedal liso fácil de limpar no dia a dia',
      'Palmilha confortável para uso contínuo',
      '3 listras clássicas em azul marinho e detalhe traseiro contrastante',
      'Vai bem com tudo — do jeans ao vestido',
    ],
    sku: 'AD-GC-009',
  },
  {
    id: 'adidas-court-preto',
    brand: 'Adidas',
    name: 'Adidas Urban Court Preto & Branco',
    subtitle: 'Adidas · Casual Diário · Combo 2 por R$ 100',
    category: 'Casual',
    gender: 'Unissex',
    price: 60.0,
    comboEligible: true,
    badge: '2 por R$ 100',
    rating: 4.8,
    reviewCount: 203,
    sizes: [35, 36, 37, 38, 39, 40, 41, 42, 43],
    colorways: [
      { name: 'Preto / Branco', hex: '#111111', image: '/images/adidas-court-preto.png' },
      { name: 'Branco / Azul Marinho', hex: '#234488', image: '/images/adidas-court-branco-azul.png' },
    ],
    description:
      'Preto minimalista com calcanhar e solado branco limpo. Super prático para o dia a dia e participa da promoção 1 por R$ 60 ou 2 por R$ 100.',
    details: [
      'Promoção oficial: 1 par por R$ 60,00 ou 2 pares por R$ 100,00',
      'Cabedal preto fosco resistente que não suja fácil',
      'Solado reto branco leve e confortável',
      'Combine com qualquer outro modelo do Combo na sacola',
    ],
    sku: 'AD-UC-010',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'Como funciona a promoção 1 por R$ 60 ou 2 por R$ 100?',
    answer:
      'Todos os modelos identificados com o selo "2 por R$ 100" custam R$ 60,00 avulsos. Ao colocar 2 pares dessa seleção no carrinho (mesmo misturando Nike e Adidas ou tamanhos diferentes), o desconto de R$ 20,00 entra automaticamente e você paga R$ 100,00 pelos dois!',
  },
  {
    question: 'Onde fica a loja física da Duda Calçados e qual o horário?',
    answer:
      'Ficamos localizados no Feirão de Rio das Ostras (RJ). Atendemos de segunda a sábado, das 10:00 às 18:30. Você pode vir experimentar pessoalmente ou reservar seu número antes pelo WhatsApp (22) 99881-4024.',
  },
  {
    question: 'Como faço para comprar pelo site ou WhatsApp?',
    answer:
      'Escolha os modelos, cores e tamanhos no carrinho, revise seu pedido na etapa de Revisão e clique em "Enviar Pedido no WhatsApp". A mensagem já vai montadinha para o nosso WhatsApp (22) 99881-4024.',
  },
  {
    question: 'Quais formas de pagamento e trocas vocês aceitam?',
    answer:
      'Aceitamos PIX, cartões de crédito e débito e pagamento na retirada no Feirão de Rio das Ostras. Caso precise trocar a numeração, basta trazer o calçado sem uso na caixa original ou chamar a gente no WhatsApp.',
  },
];

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function getDiscountPercent(price: number, originalPrice?: number): number | null {
  if (!originalPrice || originalPrice <= price) return null;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${STORE_INFO.whatsappDigits}?text=${encodeURIComponent(message)}`;
}
