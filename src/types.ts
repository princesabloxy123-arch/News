export interface VideoItem {
  id: string;
  title: string;
  category: 'Ação' | 'Comédia' | 'Drama' | 'Suspense' | 'Terror' | 'Documentário' | 'Portal News TV' | 'Lançamento';
  description: string;
  posterUrl: string;
  trailerUrl: string; // YouTube or direct video URL
  fullVideoUrl: string; // Full movie or exclusive video link
  isVipOnly: boolean;
  packageId?: string; // ID of package (e.g., 10 movies package)
  customPassword?: string; // Optional specific password for this video
  duration: string;
  rating: string;
  year: number;
  featured?: boolean;
  views?: number;
  addedAt: string;
  hasSubtitles?: boolean;
  audioLanguage?: string;
  subtitleLanguages?: string[];
  subtitlesSample?: Array<{ start: number; text: string }>;
}

export interface VideoPackage {
  id: string;
  title: string;
  description: string;
  badge: string;
  price: number;
  movieCount: number;
  packagePassword?: string;
  movieIds: string[];
  bannerUrl?: string;
}

export interface VipPassword {
  id: string;
  code: string;
  description: string;
  active: boolean;
  packageId?: string; // If password applies to a specific package
  createdAt: string;
  expiresAt?: string;
  assignedToEmail?: string;
  assignedToName?: string;
  assignedToWhatsapp?: string;
}

export interface VipAccessRequest {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  pixTxId?: string;
  packageRequested?: string;
  status: 'pendente' | 'aprovado' | 'rejeitado';
  requestedAt: string;
  sentPassword?: string;
}

export interface OwnerConfig {
  pixKey: string;
  pixKeyType: 'CPF' | 'CNPJ' | 'EMAIL' | 'PHONE' | 'RANDOM';
  pixName: string;
  pixCity: string;
  vipPrice: number;
  adminPassword: string;
  ownerEmail: string;
  ownerWhatsapp: string;
  portalUrl: string;
  welcomeVideoUrl: string;
  welcomeVideoTitle: string;
  welcomeVideoDescription: string;
  welcomeVideoSize?: 'medium' | 'compact' | 'large';
  welcomeVideoEnabled?: boolean;
  welcomeVideoPosition?: 'top' | 'belowHero';
  welcomeVideoPoster?: string;
  termsAccepted: boolean;
  termsAcceptedDate?: string;
  tradingRobotPrice?: number;
  connectedTradingPlatforms?: ConnectedTradingPlatform[];
  showInstallButton?: boolean;
  youtubeChannelUrl?: string;
  youtubeChannelHandle?: string;
  youtubeChannelName?: string;
  googleConnectedEmail?: string;
  visitorCountRange?: '1_10' | '20_40' | '50_100' | '100_250' | '250_500';
}

export interface ConnectedTradingPlatform {
  id: string;
  name: string;
  category: 'iqoption' | 'binance' | 'mercadopago' | '99pay' | 'b3' | 'forex' | 'quotex' | 'outro';
  url: string;
  operatingHours: string;
  status: 'conectado' | 'operando' | 'em_espera';
  assetTypes: string[];
  isDefault: boolean;
  notes?: string;
}

export interface TradingCandle {
  id: number; // 1 to 5
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  isGreen: boolean;
  pattern?: string;
  description?: string;
}

export interface TradingMarketAsset {
  id: string;
  name: string;
  category: 'forex' | 'binary_m1' | 'crypto' | 'stocks_b3' | 'stocks_us';
  categoryLabel: string;
  symbol: string;
  currentPrice: number;
  priceFormatted: string;
  change24h: number;
  timeframe: 'M1' | 'M5' | 'M15' | 'H1' | 'D1' | 'SWING';
  payoutOrReturn: string;
  leveragePotential: 'MUITO_ALTA' | 'ALTA' | 'MODERADA';
  highProbabilityScore: number; // e.g. 94.8%
  recommendedApps: Array<{
    name: string;
    type: 'mercadopago' | '99pay' | 'iqoption' | 'binance' | 'b3';
    url: string;
    badge: string;
    actionText: string;
    reason: string;
  }>;
}

export interface TradingAnalysisResult {
  asset: TradingMarketAsset;
  timeframe: 'M1' | 'M5' | 'M15' | 'H1' | 'D1' | 'SWING';
  candles: TradingCandle[];
  verdict: 'SUBIR' | 'DESCER';
  verdictTitle: string;
  verdictAction: string; // 'CALL / COMPRA (SUBIR)' | 'PUT / VENDA (DESCER)'
  probability: number;
  confidenceScore: number;
  identifiedPatterns: string[];
  primaryPattern: string;
  technicalIndicators: {
    rsi: number;
    stochastic: number;
    macdSignal: 'COMPRA' | 'VENDA' | 'NEUTRO';
    movingAverage: 'TENDÊNCIA_ALTA' | 'TENDÊNCIA_BAIXA';
    volumeStatus: 'ALTO' | 'MÉDIO' | 'ACUMULAÇÃO';
  };
  aiAnalysisExplanation: string;
  recommendedEntryTime: string;
  suggestedDuration: string;
  suggestedStopLoss?: string;
  suggestedTakeProfit?: string;
  recommendedApp: {
    name: string;
    action: string;
    url: string;
    reason: string;
  };
}

export interface LotofacilGame {
  id: string;
  numbers: number[];
  evenCount: number;
  oddCount: number;
  sum: number;
  primesCount: number;
  molduraCount: number;
  aiScore?: number;
  strategy: string;
  createdAt: string;
}

export interface PortalNewsItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  imageUrl?: string;
  publishedAt: string;
  category: string;
}

export interface CaixaLotteryResult {
  concurso: number;
  data: string;
  dezenas: number[];
  lotteryType: 'lotofacil' | 'megasena' | 'quina' | 'lotomania';
  acumulou: boolean;
  valorAcumulado: string;
  premiacaoPrincipal: string;
  ganhadoresPrincipal: number;
  arrecadacaoTotal?: string;
  proximoConcursoData?: string;
  proximoConcursoEstimativa?: string;
}

export interface CaixaRobotAnalysis {
  lotteryType: 'lotofacil' | 'megasena' | 'quina' | 'lotomania';
  concursosAnalisadosCount: number;
  ultimosConcursos: CaixaLotteryResult[];
  fibonacciFrequencia: Array<{ num: number; totalOcorrencias: number }>;
  hotNumbers: Array<{ num: number; totalOcorrencias: number; percentual: number }>;
  coldNumbers: Array<{ num: number; atrasoConcursos: number }>;
  mediaPares: number;
  mediaImpares: number;
  mediaSoma: number;
  probabilidadeGeral: number; // e.g. 99.8%
  recommendedGames: Array<{
    id: string;
    numbers: number[];
    confidenceScore: number;
    strategy: string;
    fibonacciCount: number;
    evenCount: number;
    oddCount: number;
    sum: number;
    justificativa: string;
  }>;
}

export interface TrafficCampaign {
  id: string;
  targetUrl: string;
  targetTitle: string;
  targetType: 'perfil' | 'produto' | 'pagina' | 'canal';
  platforms: Array<'whatsapp' | 'telegram' | 'instagram' | 'tiktok' | 'facebook' | 'twitter' | 'webhooks'>;
  estimatedReachPer30Min: number;
  totalReached: number;
  clicksCount: number;
  status: 'ativo' | 'pausado' | 'concluido';
  intervalMinutes: number;
  lastDispatchedAt: string;
  nextDispatchInSeconds: number;
  generatedCopies: string[];
  logs: Array<{ timestamp: string; platform: string; reached: number; status: string }>;
}

export interface SalesPackage {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  price: number; // Valor base padrão R$ 100,00 ou R$ 150,00 com desconto relâmpago dinâmico
  originalPrice?: number;
  features: string[];
  taskType: 'cinema_loteria' | 'cinema_trafego' | 'completo_master' | 'trafego_turbo' | 'loteria_pro' | 'trading_pro';
  has500Movies: boolean;
  hasLotteryRobot: boolean;
  hasTrafficRobot: boolean;
  hasTradingRobot?: boolean;
  packagePassword: string;
  bannerUrl: string;
  highlighted?: boolean;
}

export interface MoviePackage10 {
  id: string;
  packageNumber: number;
  title: string;
  robotComboName: string;
  robotType: 'trading' | 'loteria' | 'trafego' | 'master';
  price: number; // entre R$ 60 e R$ 100
  originalPrice: number; // e.g. R$ 120,00 a R$ 180,00
  discountPercentage: number;
  isFlashOffer: boolean;
  packagePassword: string;
  movieCount: number; // 10
  movieIds: string[];
  description: string;
  badge: string;
}

export interface RealVisitorLog {
  id: string;
  timestamp: string;
  dateFormatted: string;
  deviceType: 'Celular Android' | 'iPhone (iOS)' | 'Computador Windows' | 'Mac' | 'Tablet / Outro';
  deviceModel: string;
  browser: string;
  screenResolution: string;
  city: string;
  stateOrRegion: string;
  country: string;
  ipOrSession: string;
  currentTabVisited: string;
  timeSpentSeconds: number;
  isReal: true;
}

export interface RecentPurchaseNotice {
  id: string;
  clientName: string;
  city: string;
  state: string;
  packageName: string;
  price: number;
  timeAgoText: string;
}

export interface WhatsAppContact {
  id: string;
  name: string;
  phone: string;
  category: 'cliente_vip' | 'lead_filmes' | 'lead_robos' | 'amigo_familia' | 'geral';
  status: 'pendente' | 'enviado' | 'ligado' | 'interessado' | 'recusado';
  lastMessageSent?: string;
  notes?: string;
  createdAt: string;
}

export interface WhatsAppCampaignMessage {
  id: string;
  title: string;
  category: 'filmes' | 'robos' | 'pix_50' | 'personalizado';
  content: string;
}

export interface YouTubeGrowthRobotState {
  channelUrl: string;
  channelName: string;
  targetSubscribers: number;
  currentSubscribersGained: number;
  linkClicks: number;
  status: 'idle' | 'running' | 'completed' | 'paused';
  startedAt?: string;
  completedAt?: string;
  selectedVideos: Array<{
    id: string;
    title: string;
    url: string;
    posterUrl: string;
    views: number;
  }>;
  autoTorpedoEnabled: boolean;
  torpedoFrequencySeconds: number;
  viralHooks: string[];
  logs: Array<{ timestamp: string; action: string; clicks: number; newSubs: number }>;
}

export interface ProductBlastRobotState {
  productName: string;
  productLink: string;
  productDescription: string;
  targetReach: number;
  currentReach: number;
  clicksCount: number;
  salesCount: number;
  status: 'idle' | 'running' | 'completed' | 'paused';
  startedAt?: string;
  durationMinutes: number;
  platforms: string[];
  copies: string[];
  logs: Array<{ timestamp: string; platform: string; sentCount: number; status: string }>;
}



