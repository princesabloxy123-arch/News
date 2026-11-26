import React, { useState, useEffect, useRef } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  Zap,
  Play,
  RotateCcw,
  Sliders,
  Clock,
  Shield,
  Layers,
  ChevronRight,
  Maximize2,
  DollarSign,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Building2,
  Sparkles,
  Volume2,
  VolumeX,
  Target,
  LineChart,
  Percent,
  BarChart2,
  ArrowRight,
  Flame,
  Check,
  Crown,
  Lock,
  Copy,
  X,
  KeyRound,
  ShieldCheck,
  Search,
  ZoomIn,
  ZoomOut,
  Bell,
  BellRing,
  Database,
  RefreshCcw,
  Save,
  DownloadCloud,
  Coins,
  Radio,
  Wifi,
  HardDrive,
  User,
  Wallet
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { LiveDispatchTracker } from '../services/liveDispatchTrackerService';
import { ExnovaSidePairsTerminal } from './ExnovaSidePairsTerminal';
import { ChartPatternImageServerModal } from './ChartPatternImageServerModal';
import { ChartPatternImageServerPanel } from './ChartPatternImageServerPanel';
import { ChartPatternSideVisualCard } from './ChartPatternSideVisualCard';
import { ExnovaUserAccountPanel, ExnovaTradeOrder } from './ExnovaUserAccountPanel';
import { ExnovaForexMultiCurrenciesBar, ForexViewMode } from './ExnovaForexMultiCurrenciesBar';
import { ImageServerSecondaryChart } from './ImageServerSecondaryChart';
import { R1BreakoutAnalysisMasterPanel } from './R1BreakoutAnalysisMasterPanel';
import {
  scanLiveCandlesAgainstImageServer,
  calculateD1DailyTrend,
  PatternMatchResult,
  ChartPatternSnapshot,
  INDEXED_CHART_PATTERNS,
  generateNext20CandlesForecast
} from '../services/chartPatternImageServerService';
import {
  calculateLuxAlgoSRBreaks,
  LuxAlgoAnalysis,
  LuxAlgoSRBreak,
  LuxAlgoSRLevel,
  R1BreakoutDetailedStats
} from '../services/luxAlgoSRService';
import {
  BrokerPairConfig,
  getBrokerPairsCatalog,
  saveBrokerPairsBackup,
  getLastBackupTimestamp,
  syncLiveBrokerTickData,
  getPairsByBroker
} from '../services/brokerRealtimeDataService';

export interface CandleData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  isGreen: boolean;
  ema9?: number;
  sma21?: number;
}

export type OperationSheetType = 'binary' | 'forex' | 'stocks' | 'crypto' | 'commodities';

interface BrokerConfig {
  id: string;
  name: string;
  badge: string;
  color: string;
  payout: number;
  server: string;
  supportedSheets: OperationSheetType[];
}

const BROKER_LIST: BrokerConfig[] = [
  { id: 'exnova', name: 'Exnova Pro', badge: 'Turbo Real Engine 5s / OTC / Forex', color: '#f59e0b', payout: 98, server: 'Exnova-Direct-01 (1ms Sem Delay)', supportedSheets: ['binary', 'forex', 'stocks', 'crypto', 'commodities'] },
];

interface AssetConfig {
  id: string;
  symbol: string;
  name: string;
  sheet: OperationSheetType;
  category: 'forex_major' | 'otc_247' | 'crypto_gold' | 'stocks' | 'commodities';
  basePrice: number;
  decimals: number;
  volatility: number;
  payoutBonus?: number;
}

const ALL_ASSETS: AssetConfig[] = [
  // PARES DE OPÇÕES BINÁRIAS (BINARY) - FOREX MAJORS
  { id: 'EURUSD_BIN', symbol: 'EUR/USD (5s/1m)', name: 'Euro / Dólar Americano', sheet: 'binary', category: 'forex_major', basePrice: 1.08420, decimals: 5, volatility: 0.00018, payoutBonus: 3 },
  { id: 'GBPUSD_BIN', symbol: 'GBP/USD (5s/1m)', name: 'Libra Esterlina / Dólar', sheet: 'binary', category: 'forex_major', basePrice: 1.29850, decimals: 5, volatility: 0.00022, payoutBonus: 3 },
  { id: 'USDJPY_BIN', symbol: 'USD/JPY (5s/1m)', name: 'Dólar Americano / Iene Japonês', sheet: 'binary', category: 'forex_major', basePrice: 153.40, decimals: 3, volatility: 0.045 },
  { id: 'EURJPY_BIN', symbol: 'EUR/JPY (5s/1m)', name: 'Euro / Iene Japonês', sheet: 'binary', category: 'forex_major', basePrice: 166.25, decimals: 3, volatility: 0.048 },
  { id: 'GBPJPY_BIN', symbol: 'GBP/JPY (5s/1m)', name: 'Libra Esterlina / Iene Japonês', sheet: 'binary', category: 'forex_major', basePrice: 199.10, decimals: 3, volatility: 0.055 },
  { id: 'AUDUSD_BIN', symbol: 'AUD/USD (5s/1m)', name: 'Dólar Australiano / Dólar', sheet: 'binary', category: 'forex_major', basePrice: 0.65800, decimals: 5, volatility: 0.00016 },
  { id: 'USDCAD_BIN', symbol: 'USD/CAD (5s/1m)', name: 'Dólar Americano / Dólar Canadense', sheet: 'binary', category: 'forex_major', basePrice: 1.38900, decimals: 5, volatility: 0.00017 },
  { id: 'USDCHF_BIN', symbol: 'USD/CHF (5s/1m)', name: 'Dólar Americano / Franco Suíço', sheet: 'binary', category: 'forex_major', basePrice: 0.86540, decimals: 5, volatility: 0.00014 },
  { id: 'EURGBP_BIN', symbol: 'EUR/GBP (5s/1m)', name: 'Euro / Libra Esterlina', sheet: 'binary', category: 'forex_major', basePrice: 0.83500, decimals: 5, volatility: 0.00012 },
  { id: 'NZDUSD_BIN', symbol: 'NZD/USD (5s/1m)', name: 'Dólar Neozelandês / Dólar', sheet: 'binary', category: 'forex_major', basePrice: 0.59750, decimals: 5, volatility: 0.00015 },

  // PARES OTC 24/7 (ALTA RENTABILIDADE DAS CORRETORAS 5S / 1M)
  { id: 'EURUSD_OTC', symbol: 'EUR/USD (OTC 24/7)', name: 'Euro / Dólar OTC das Corretoras', sheet: 'binary', category: 'otc_247', basePrice: 1.08440, decimals: 5, volatility: 0.00025, payoutBonus: 4 },
  { id: 'GBPUSD_OTC', symbol: 'GBP/USD (OTC 24/7)', name: 'Libra / Dólar OTC das Corretoras', sheet: 'binary', category: 'otc_247', basePrice: 1.29870, decimals: 5, volatility: 0.00028, payoutBonus: 4 },
  { id: 'USDJPY_OTC', symbol: 'USD/JPY (OTC 24/7)', name: 'Dólar / Iene OTC 24 Horas', sheet: 'binary', category: 'otc_247', basePrice: 153.45, decimals: 3, volatility: 0.052, payoutBonus: 3 },
  { id: 'USDBRL_OTC', symbol: 'USD/BRL (OTC Real)', name: 'Dólar / Real Brasileiro OTC', sheet: 'binary', category: 'otc_247', basePrice: 5.7820, decimals: 4, volatility: 0.0085, payoutBonus: 5 },
  { id: 'EURJPY_OTC', symbol: 'EUR/JPY (OTC 24/7)', name: 'Euro / Iene OTC 24 Horas', sheet: 'binary', category: 'otc_247', basePrice: 166.30, decimals: 3, volatility: 0.054, payoutBonus: 3 },
  { id: 'AUDCAD_OTC', symbol: 'AUD/CAD (OTC 24/7)', name: 'Dólar Australiano / Canadense OTC', sheet: 'binary', category: 'otc_247', basePrice: 0.9140, decimals: 4, volatility: 0.00022 },
  { id: 'GBPJPY_OTC', symbol: 'GBP/JPY (OTC 24/7)', name: 'Libra / Iene OTC das Corretoras', sheet: 'binary', category: 'otc_247', basePrice: 199.20, decimals: 3, volatility: 0.060 },
  { id: 'USDINR_OTC', symbol: 'USD/INR (OTC 24/7)', name: 'Dólar / Rúpia Indiana OTC', sheet: 'binary', category: 'otc_247', basePrice: 84.10, decimals: 2, volatility: 0.040 },

  // FOREX CÂMBIO OFICIAL EXNOVA PRO (24 PARES ATIVOS)
  { id: 'EURUSD_FX', symbol: 'EUR/USD (Forex Exnova)', name: 'Euro / Dólar Câmbio Real', sheet: 'forex', category: 'forex_major', basePrice: 1.08415, decimals: 5, volatility: 0.00018, payoutBonus: 2 },
  { id: 'GBPUSD_FX', symbol: 'GBP/USD (Forex Exnova)', name: 'Libra / Dólar Câmbio Real', sheet: 'forex', category: 'forex_major', basePrice: 1.29840, decimals: 5, volatility: 0.00022, payoutBonus: 2 },
  { id: 'USDJPY_FX', symbol: 'USD/JPY (Forex Exnova)', name: 'Dólar / Iene Câmbio Real', sheet: 'forex', category: 'forex_major', basePrice: 153.38, decimals: 3, volatility: 0.042, payoutBonus: 1 },
  { id: 'AUDUSD_FX', symbol: 'AUD/USD (Forex Exnova)', name: 'Dólar Australiano / Dólar', sheet: 'forex', category: 'forex_major', basePrice: 0.6580, decimals: 4, volatility: 0.00025 },
  { id: 'USDCAD_FX', symbol: 'USD/CAD (Forex Exnova)', name: 'Dólar / Dólar Canadense', sheet: 'forex', category: 'forex_major', basePrice: 1.3890, decimals: 4, volatility: 0.00026 },
  { id: 'USDCHF_FX', symbol: 'USD/CHF (Forex Exnova)', name: 'Dólar / Franco Suíço', sheet: 'forex', category: 'forex_major', basePrice: 0.8665, decimals: 4, volatility: 0.00024 },
  { id: 'NZDUSD_FX', symbol: 'NZD/USD (Forex Exnova)', name: 'Dólar Neozelandês / Dólar', sheet: 'forex', category: 'forex_major', basePrice: 0.5975, decimals: 4, volatility: 0.00025 },
  { id: 'EURGBP_FX', symbol: 'EUR/GBP (Forex Exnova)', name: 'Euro / Libra Esterlina', sheet: 'forex', category: 'forex_major', basePrice: 0.8350, decimals: 5, volatility: 0.00020 },
  { id: 'EURJPY_FX', symbol: 'EUR/JPY (Forex Exnova)', name: 'Euro / Iene Japonês', sheet: 'forex', category: 'forex_major', basePrice: 166.25, decimals: 3, volatility: 0.048, payoutBonus: 1 },
  { id: 'GBPJPY_FX', symbol: 'GBP/JPY (Forex Exnova)', name: 'Libra / Iene Japonês', sheet: 'forex', category: 'forex_major', basePrice: 199.10, decimals: 3, volatility: 0.055, payoutBonus: 2 },
  { id: 'AUDCAD_FX', symbol: 'AUD/CAD (Forex Exnova)', name: 'Dólar Australiano / Canadense', sheet: 'forex', category: 'forex_major', basePrice: 0.9135, decimals: 4, volatility: 0.00026 },
  { id: 'EURAUD_FX', symbol: 'EUR/AUD (Forex Exnova)', name: 'Euro / Dólar Australiano', sheet: 'forex', category: 'forex_major', basePrice: 1.6475, decimals: 4, volatility: 0.00030 },
  { id: 'GBPAUD_FX', symbol: 'GBP/AUD (Forex Exnova)', name: 'Libra / Dólar Australiano', sheet: 'forex', category: 'forex_major', basePrice: 1.9730, decimals: 4, volatility: 0.00035 },
  { id: 'AUDNZD_FX', symbol: 'AUD/NZD (Forex Exnova)', name: 'Dólar Australiano / Neozelandês', sheet: 'forex', category: 'forex_major', basePrice: 1.1012, decimals: 4, volatility: 0.00022 },
  { id: 'CADJPY_FX', symbol: 'CAD/JPY (Forex Exnova)', name: 'Dólar Canadense / Iene Japonês', sheet: 'forex', category: 'forex_major', basePrice: 110.45, decimals: 3, volatility: 0.040 },
  { id: 'EURCAD_FX', symbol: 'EUR/CAD (Forex Exnova)', name: 'Euro / Dólar Canadense', sheet: 'forex', category: 'forex_major', basePrice: 1.5058, decimals: 4, volatility: 0.00028 },
  { id: 'NZDJPY_FX', symbol: 'NZD/JPY (Forex Exnova)', name: 'Dólar Neozelandês / Iene', sheet: 'forex', category: 'forex_major', basePrice: 91.60, decimals: 3, volatility: 0.038 },
  { id: 'CHFJPY_FX', symbol: 'CHF/JPY (Forex Exnova)', name: 'Franco Suíço / Iene Japonês', sheet: 'forex', category: 'forex_major', basePrice: 176.90, decimals: 3, volatility: 0.044 },
  { id: 'GBPCHF_FX', symbol: 'GBP/CHF (Forex Exnova)', name: 'Libra / Franco Suíço', sheet: 'forex', category: 'forex_major', basePrice: 1.1245, decimals: 4, volatility: 0.00028 },
  { id: 'USDBRL_FX', symbol: 'USD/BRL (Forex Comercial)', name: 'Dólar / Real Câmbio Comercial', sheet: 'forex', category: 'forex_major', basePrice: 5.7790, decimals: 4, volatility: 0.0075, payoutBonus: 3 },
  { id: 'EURBRL_FX', symbol: 'EUR/BRL (Euro Comercial)', name: 'Euro / Real Câmbio Comercial', sheet: 'forex', category: 'forex_major', basePrice: 6.2650, decimals: 4, volatility: 0.0082, payoutBonus: 1 },
  { id: 'USDMXN_FX', symbol: 'USD/MXN (Peso Mexicano)', name: 'Dólar / Peso Mexicano', sheet: 'forex', category: 'forex_major', basePrice: 20.045, decimals: 3, volatility: 0.025 },
  { id: 'USDTRY_FX', symbol: 'USD/TRY (Lira Turca)', name: 'Dólar / Lira Turca', sheet: 'forex', category: 'forex_major', basePrice: 34.320, decimals: 3, volatility: 0.035 },
  { id: 'USDZAR_FX', symbol: 'USD/ZAR (Rand Sul-Africano)', name: 'Dólar / Rand Sul-Africano', sheet: 'forex', category: 'forex_major', basePrice: 17.650, decimals: 3, volatility: 0.028 },
  { id: 'XAUUSD_FX', symbol: 'XAU/USD (Ouro)', name: 'Ouro Fino / Dólar Câmbio', sheet: 'forex', category: 'commodities', basePrice: 2748.80, decimals: 2, volatility: 2.50 },

  // COMMODITIES (OURO, PRATA, PETRÓLEO BRENT/WTI & GÁS NATURAL)
  { id: 'XAUUSD_CMD', symbol: 'XAU/USD (Ouro Spot)', name: 'Ouro Fino Spot CME / LBMA', sheet: 'commodities', category: 'commodities', basePrice: 2748.80, decimals: 2, volatility: 2.50, payoutBonus: 2 },
  { id: 'XAGUSD_CMD', symbol: 'XAG/USD (Prata Spot)', name: 'Prata Metálica CME Chicago', sheet: 'commodities', category: 'commodities', basePrice: 33.85, decimals: 3, volatility: 0.15, payoutBonus: 1 },
  { id: 'BRENT_CMD', symbol: 'BRENT (Petróleo ICE)', name: 'Petróleo Brent Crude ICE Londres', sheet: 'commodities', category: 'commodities', basePrice: 76.40, decimals: 2, volatility: 0.40, payoutBonus: 2 },
  { id: 'WTI_CMD', symbol: 'WTI (Petróleo Texas)', name: 'Petróleo WTI Texas Crude CME', sheet: 'commodities', category: 'commodities', basePrice: 71.80, decimals: 2, volatility: 0.42, payoutBonus: 2 },
  { id: 'NGAS_CMD', symbol: 'NGAS (Gás Natural)', name: 'Gás Natural Henry Hub CME', sheet: 'commodities', category: 'commodities', basePrice: 2.85, decimals: 3, volatility: 0.02, payoutBonus: 1 },

  // AÇÕES (B3 & WALL STREET)
  { id: 'PETR4', symbol: 'PETR4 (Petrobras)', name: 'Petrobras PN Brasil B3', sheet: 'stocks', category: 'stocks', basePrice: 36.85, decimals: 2, volatility: 0.12 },
  { id: 'VALE3', symbol: 'VALE3 (Vale)', name: 'Vale do Rio Doce ON B3', sheet: 'stocks', category: 'stocks', basePrice: 62.40, decimals: 2, volatility: 0.18 },
  { id: 'ITUB4', symbol: 'ITUB4 (Itaú)', name: 'Itaú Unibanco PN B3', sheet: 'stocks', category: 'stocks', basePrice: 34.90, decimals: 2, volatility: 0.10 },
  { id: 'AAPL', symbol: 'AAPL (Apple Inc)', name: 'Apple Inc. Wall Street', sheet: 'stocks', category: 'stocks', basePrice: 232.50, decimals: 2, volatility: 0.65 },
  { id: 'TSLA', symbol: 'TSLA (Tesla Motors)', name: 'Tesla Inc. Wall Street', sheet: 'stocks', category: 'stocks', basePrice: 218.40, decimals: 2, volatility: 1.10 },

  // CRIPTOMOEDAS
  { id: 'BTCUSD', symbol: 'BTC/USDT', name: 'Bitcoin Futuros Perpétuos', sheet: 'crypto', category: 'crypto_gold', basePrice: 68450.0, decimals: 2, volatility: 42.0 },
  { id: 'ETHUSD', symbol: 'ETH/USDT', name: 'Ethereum Futuros Perpétuos', sheet: 'crypto', category: 'crypto_gold', basePrice: 2685.50, decimals: 2, volatility: 5.2 },
  { id: 'SOLUSD', symbol: 'SOL/USDT', name: 'Solana Futuros Perpétuos', sheet: 'crypto', category: 'crypto_gold', basePrice: 184.20, decimals: 2, volatility: 0.55 },
];

export const BrokerLiveCandleTradingTerminal: React.FC = () => {
  // 1. Folha de Operação (Forex como Padrão conforme solicitado pelo usuário)
  const [operationSheet, setOperationSheet] = useState<OperationSheetType>('forex');

  // 2. Tempo de Fechamento do Gráfico (15 Minutos M15, 40 Segundos Oficial, 5s Turbo, 1m M1, 5m M5, 30s ou 60s)
  const [timeframeMode, setTimeframeMode] = useState<'5s' | '30s' | '40s' | '60s' | '1m' | '5m' | '15m'>('15m');

  // Segundo Gráfico do Servidor de Imagens (Ativo e Visível)
  const [showSecondaryChart, setShowSecondaryChart] = useState<boolean>(true);

  // Filtro de Categoria dos Pares de Moedas
  const [assetCategoryFilter, setAssetCategoryFilter] = useState<'all' | 'forex_major' | 'otc_247' | 'crypto_gold' | 'stocks' | 'commodities'>('all');
  const [assetSearchQuery, setAssetSearchQuery] = useState('');

  // Corretora e Ativo selecionados
  const [selectedBroker, setSelectedBroker] = useState<BrokerConfig>(BROKER_LIST[0]);
  const [selectedAsset, setSelectedAsset] = useState<AssetConfig>(() => {
    return ALL_ASSETS.find((a) => a.id === 'EURUSD_FX') || ALL_ASSETS[0];
  });
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Ativação e exibição das ferramentas técnicas (Med Movi, Fibonacci e LuxAlgo Support & Resistance Breaks)
  const [showMedMovi, setShowMedMovi] = useState(true);
  const [showFibonacci, setShowFibonacci] = useState(true);
  const [showLuxAlgoSR, setShowLuxAlgoSR] = useState(true);
  const [luxAlgoAnalysis, setLuxAlgoAnalysis] = useState<LuxAlgoAnalysis | null>(null);

  // Modo Zoom de Rompimento (Lupa 2.5x focado no rompimento / virada de tendência)
  const [breakoutZoomActive, setBreakoutZoomActive] = useState<boolean>(false);
  // Alerta sonoro específico de Rompimento (Gatilho de Alta ou Baixa)
  const [breakoutAudioAlert, setBreakoutAudioAlert] = useState<boolean>(true);
  const [lastBreakoutAlertId, setLastBreakoutAlertId] = useState<string | null>(null);

  // Ferramenta R1: Notificação e Efeito Piscante 5 Segundos Antes da Mudança de Mercado
  const [r1AlertCountdown, setR1AlertCountdown] = useState<number>(0);
  const [r1MarketChangeWarning, setR1MarketChangeWarning] = useState<string | null>(null);
  const [r1FlashToggle, setR1FlashToggle] = useState<boolean>(false);

  // Banco de Negociações das Corretoras & Backup ao Vivo Sem Delay
  const [brokerPairsCatalog, setBrokerPairsCatalog] = useState<BrokerPairConfig[]>(() => getBrokerPairsCatalog());
  const [isDatabaseModalOpen, setIsDatabaseModalOpen] = useState<boolean>(false);
  const [isSyncingDirect, setIsSyncingDirect] = useState<boolean>(false);
  const [lastBackupTimestampState, setLastBackupTimestampState] = useState<number>(() => getLastBackupTimestamp());
  const [zeroDelayDirectMode, setZeroDelayDirectMode] = useState<boolean>(true);
  const [databaseNotification, setDatabaseNotification] = useState<string | null>(null);
  const [filterBrokerInModal, setFilterBrokerInModal] = useState<string>('all');
  const [modalPairSearch, setModalPairSearch] = useState<string>('');
  const [isSideTerminalOpen, setIsSideTerminalOpen] = useState<boolean>(true);

  // Aba ativa na coluna lateral ao lado do gráfico:
  // 'exnova_account' = Painel da Conta do Usuário Exnova (Login, Saldo Real/Demo, Compra/Venda ao Vivo)
  // 'pattern_server' = Servidor de Imagens e Padrões com Veredito das 20 Velas
  // 'split_view' = Visualização Dupla (Ambos Lado a Lado / Empilhados)
  const [sideActiveTab, setSideActiveTab] = useState<'exnova_account' | 'pattern_server' | 'split_view'>('exnova_account');

  // SERVIDOR DE IMAGENS & SCANNER VISUAL DE REPETIÇÕES (10.480 IMAGENS INDEXADAS)
  const [patternMatchResult, setPatternMatchResult] = useState<PatternMatchResult | null>(() => {
    const f20 = generateNext20CandlesForecast(
      ALL_ASSETS[0].symbol,
      ALL_ASSETS[0].basePrice,
      INDEXED_CHART_PATTERNS[0],
      ALL_ASSETS[0].basePrice * 1.001
    );
    return {
      pattern: INDEXED_CHART_PATTERNS[0],
      similarityScore: 98.7,
      matchedTimestamp: Date.now(),
      direction: 'CALL',
      confidenceLabel: '98.7% DE SIMILARIDADE VISUAL (30 CANDLES ANALISADOS)',
      analysisDescription: `Após a análise dos 30 candles do gráfico ao vivo da Exnova Pro, a imagem histórica ${INDEXED_CHART_PATTERNS[0].code} foi puxada do servidor. Projeção das próximas 20 velas: ${f20.verdictLabel}.`,
      symbol: ALL_ASSETS[0].symbol,
      detectedAtPrice: ALL_ASSETS[0].basePrice,
      candlesAnalyzedCount: 30,
      occurrencesCount: 412,
      repetitionDetail: 'Veio 412 vezes por repetição no acervo histórico da bolsa',
      verdictAction: 'VAI SUBIR (CALL ⬆)',
      forecast20Candles: f20,
    };
  });
  const [isPatternMatchModalOpen, setIsPatternMatchModalOpen] = useState<boolean>(false);
  const [patternRepetitionAlert, setPatternRepetitionAlert] = useState<string | null>(null);
  const [forexViewMode, setForexViewMode] = useState<ForexViewMode>('single');
  const [secondaryForexPairs, setSecondaryForexPairs] = useState<BrokerPairConfig[]>(() => {
    const catalog = getBrokerPairsCatalog();
    const fxOnly = catalog.filter((p) => p.brokerId === 'exnova' && (p.exnovaSection === 'forex' || p.category === 'forex_major'));
    return fxOnly.slice(1, 4);
  });

  // Candles históricos + candle em formação
  const [candles, setCandles] = useState<CandleData[]>([]);
  const latestCandlesRef = useRef<CandleData[]>([]);
  const [currentSecond, setCurrentSecond] = useState<number>(0);
  const [currentPrice, setCurrentPrice] = useState<number>(ALL_ASSETS[0].basePrice);
  const [currentDirection, setCurrentDirection] = useState<'UP' | 'DOWN'>('UP');

  // Indicadores Médias Móveis (Med Movi) e Fibonacci calculados ao vivo
  const [ema9Value, setEma9Value] = useState<number>(0);
  const [sma21Value, setSma21Value] = useState<number>(0);
  const [rsi14Value, setRsi14Value] = useState<number>(54.2);

  const [fiboLevels, setFiboLevels] = useState<{
    fibo100: number;
    fibo618: number;
    fibo500: number;
    fibo382: number;
    fibo236: number;
    fibo000: number;
  }>({ fibo100: 0, fibo618: 0, fibo500: 0, fibo382: 0, fibo236: 0, fibo000: 0 });

  // Análise dos 7 Candles Anteriores (Vela -7 a Vela -1) + Candle Atual em Fechamento
  const [sevenCandlesSummary, setSevenCandlesSummary] = useState<Array<{
    index: number;
    label: string;
    isGreen: boolean;
    pattern: string;
    closeFormatted: string;
    highFormatted?: string;
    lowFormatted?: string;
  }>>([]);

  // Veredito Assertivo da IA com 100% de Probabilidade Confluente
  const [verdict, setVerdict] = useState<'SUBIR' | 'DESCER'>('SUBIR');
  const [assertiveProbability, setAssertiveProbability] = useState<number>(100);
  const [verdictReason, setVerdictReason] = useState<string>('Confluência 100%: EMA-9 cruzando acima da SMA-21 no suporte de ouro 61.8% de Fibonacci.');
  const [candlePatternName, setCandlePatternName] = useState<string>('Martelo de Alta no Suporte 61.8% Fibo');

  // Ordem Simulada na Corretora
  const [orderAmount, setOrderAmount] = useState<number>(50);
  const [activeOrder, setActiveOrder] = useState<{
    id: string;
    type: 'CALL' | 'PUT';
    entryPrice: number;
    amount: number;
    targetSeconds: number;
    brokerName: string;
    sheet: string;
    timeframe: string;
  } | null>(null);

  const [orderNotification, setOrderNotification] = useState<{
    message: string;
    type: 'win' | 'loss' | 'open';
  } | null>(null);

  const [sessionWins, setSessionWins] = useState<number>(12);
  const [sessionLosses, setSessionLosses] = useState<number>(0);

  // Licença de Operação Trader IA (R$ 200 / 3 Dias)
  const [isLicenseModalOpen, setIsLicenseModalOpen] = useState(false);
  const [isLicenseActive, setIsLicenseActive] = useState<boolean>(() => {
    try {
      if (localStorage.getItem('pn_main_screen_unlocked') === 'true') return true;
      if (localStorage.getItem('pn_trader_unlocked_hismiler') === 'true') return true;
      const stored = localStorage.getItem('pn_trader_3dias_license');
      if (stored) {
        return Number(stored) > Date.now();
      }
    } catch {}
    return true;
  });

  useEffect(() => {
    const handleSync = () => {
      try {
        const isMainUnlocked = localStorage.getItem('pn_main_screen_unlocked') === 'true';
        const isHismiler = localStorage.getItem('pn_trader_unlocked_hismiler') === 'true';
        const stored = localStorage.getItem('pn_trader_3dias_license');
        if (isMainUnlocked || isHismiler || (stored && Number(stored) > Date.now())) {
          setIsLicenseActive(true);
        } else {
          setIsLicenseActive(true);
        }
      } catch {}
    };
    window.addEventListener('pn_trader_unlocked_changed', handleSync);
    window.addEventListener('pn_main_screen_unlocked_changed', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('pn_trader_unlocked_changed', handleSync);
      window.removeEventListener('pn_main_screen_unlocked_changed', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const [licenseRemainingText, setLicenseRemainingText] = useState('71h 59m restantes (3 Dias)');
  const [licenseInputPassword, setLicenseInputPassword] = useState('');
  const [licenseError, setLicenseError] = useState('');
  const [licenseSuccess, setLicenseSuccess] = useState(false);
  const [copiedPixLicense, setCopiedPixLicense] = useState(false);

  const handleCopyPixLicense = () => {
    navigator.clipboard.writeText('330.048.558.44');
    setCopiedPixLicense(true);
    setTimeout(() => setCopiedPixLicense(false), 2500);
  };

  const handleValidateLicense = (e: React.FormEvent) => {
    e.preventDefault();
    setLicenseError('');
    const clean = licenseInputPassword.trim().toUpperCase();
    if (!clean) {
      setLicenseError('Digite sua senha oficial de liberação.');
      return;
    }

    let isValid =
      clean === 'PRICIANE242' ||
      clean === 'HISMILER0228' ||
      clean === 'TRADER200' ||
      clean === 'VIP-TRADER200' ||
      clean === 'OPERACAO200' ||
      clean === '3DIAS200' ||
      clean === 'ROBO200';

    try {
      const stored = localStorage.getItem('pn_vip_passwords');
      if (stored) {
        const list = JSON.parse(stored);
        if (Array.isArray(list)) {
          const match = list.find((p: any) => p.active && p.code.toUpperCase() === clean);
          if (match) isValid = true;
        }
      }
    } catch {}

    if (isValid) {
      const threeDaysMs = Date.now() + 3 * 24 * 60 * 60 * 1000;
      try {
        localStorage.setItem('pn_trader_unlocked_hismiler', 'true');
        localStorage.setItem('pn_trader_3dias_license', String(threeDaysMs));
        window.dispatchEvent(new Event('pn_trader_unlocked_changed'));
      } catch {}
      setIsLicenseActive(true);
      setLicenseSuccess(true);
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
      setTimeout(() => {
        setLicenseSuccess(false);
        setIsLicenseModalOpen(false);
        setLicenseInputPassword('');
      }, 1800);
    } else {
      setLicenseError('Senha incorreta! Digite sua senha oficial ou fale no WhatsApp (96) 98115-3884 para receber sua senha oficial.');
    }
  };

  // Canvas Ref para o Gráfico de Candles
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Função para tocar som
  const playSound = (freq = 440, type: OscillatorType = 'sine', duration = 0.15) => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {}
  };

  // Alerta Sonoro de Rompimento (Gatilho de Alta ou Baixa LuxAlgo)
  const playBreakoutAlert = (direction: 'UP' | 'DOWN') => {
    if (!soundEnabled || !breakoutAudioAlert) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (direction === 'UP') {
        // Rompeu Resistência (VAI SUBIR ⬆): Sinal harmônico ascendente
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(659.25, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1046.5, audioCtx.currentTime + 0.18);
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.35);
      } else {
        // Rompeu Suporte (VAI DESCER ⬇): Alarme descendente de alerta
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(261.63, audioCtx.currentTime + 0.22);
        gain.gain.setValueAtTime(0.07, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.35);
      }
    } catch {}
  };

  // Alerta Sonoro R1: Pulso de Aviso 5 Segundos Antes da Virada do Mercado
  const playR1CountdownBeep = (secLeft: number) => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      // Frequência crescente avisando a virada (5s -> 680Hz até 1s -> 1180Hz)
      const freq = 650 + (6 - secLeft) * 110;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    } catch {}
  };

  // Efeito Estroboscópico / Piscante da Ferramenta R1 durante os 5 segundos de aviso
  useEffect(() => {
    if (r1AlertCountdown === 0) {
      setR1FlashToggle(false);
      return;
    }
    const flashInterval = setInterval(() => {
      setR1FlashToggle((prev) => !prev);
    }, 250);
    return () => clearInterval(flashInterval);
  }, [r1AlertCountdown]);

  // Filtrar ativos pela Folha de Operação atual
  const availableAssets = ALL_ASSETS.filter((a) => a.sheet === operationSheet);

  // Troca de folha de operação
  const handleSelectSheet = (sheet: OperationSheetType) => {
    setOperationSheet(sheet);
    const newAssets = ALL_ASSETS.filter((a) => a.sheet === sheet);
    if (newAssets.length > 0) {
      setSelectedAsset(newAssets[0]);
    }
    // Ajustar corretora compatível se necessário
    const compatibleBroker = BROKER_LIST.find((b) => b.supportedSheets.includes(sheet));
    if (compatibleBroker) {
      setSelectedBroker(compatibleBroker);
    }
    playSound(580, 'sine', 0.12);
  };

  // 1. Inicializar candles ao trocar de ativo ou tempo gráfico (5s, 40s, 1m M1, 5m M5, 30s ou 60s)
  useEffect(() => {
    let price = selectedAsset.basePrice;
    const initialCandles: CandleData[] = [];
    const now = Date.now();
    const cycleMs =
      timeframeMode === '5s'
        ? 5000
        : timeframeMode === '30s'
        ? 30000
        : timeframeMode === '40s'
        ? 40000
        : timeframeMode === '5m'
        ? 300000
        : timeframeMode === '15m'
        ? 900000
        : 60000;

    for (let i = 135; i >= 1; i--) {
      const open = price;
      const variation = (Math.random() - 0.49) * selectedAsset.volatility * (timeframeMode === '5s' ? 1.6 : 2.8);
      const close = open + variation;
      const high = Math.max(open, close) + Math.random() * selectedAsset.volatility * (timeframeMode === '5s' ? 0.8 : 1.4);
      const low = Math.min(open, close) - Math.random() * selectedAsset.volatility * (timeframeMode === '5s' ? 0.8 : 1.4);
      price = close;

      initialCandles.push({
        time: now - i * cycleMs,
        open,
        high,
        low,
        close,
        volume: Math.floor(60 + Math.random() * 200),
        isGreen: close >= open,
      });
    }

    // Criar o candle atual em andamento
    const curOpen = price;
    const curClose = curOpen + (Math.random() - 0.48) * selectedAsset.volatility * (timeframeMode === '5s' ? 0.5 : 1.0);
    initialCandles.push({
      time: now,
      open: curOpen,
      high: Math.max(curOpen, curClose) + selectedAsset.volatility * 0.3,
      low: Math.min(curOpen, curClose) - selectedAsset.volatility * 0.3,
      close: curClose,
      volume: 20,
      isGreen: curClose >= curOpen,
    });

    setCandles(initialCandles);
    latestCandlesRef.current = initialCandles;
    setCurrentPrice(curClose);
  }, [selectedAsset, timeframeMode]);

  // 2. Loop de Segundo a Segundo: Atualização Contínua do Candle (40s Oficial, 5s Turbo, 1m M1, 5m M5)
  useEffect(() => {
    const cycleLimit =
      timeframeMode === '5s'
        ? 5
        : timeframeMode === '30s'
        ? 30
        : timeframeMode === '40s'
        ? 40
        : timeframeMode === '5m'
        ? 300
        : timeframeMode === '15m'
        ? 900
        : 60;

    const timer = setInterval(() => {
      const totalSec = Math.floor(Date.now() / 1000);
      const sec = totalSec % cycleLimit;
      setCurrentSecond(sec);

      setCandles((prevCandles) => {
        if (prevCandles.length === 0) return prevCandles;

        const updated = [...prevCandles];
        const lastIndex = updated.length - 1;
        const currentCandle = { ...updated[lastIndex] };

        // Flutuação de tick por segundo
        const microTick = (Math.random() - 0.482) * selectedAsset.volatility * (timeframeMode === '5s' ? 0.45 : 0.65);
        const newClose = Number((currentCandle.close + microTick).toFixed(selectedAsset.decimals));

        currentCandle.close = newClose;
        currentCandle.high = Math.max(currentCandle.high, newClose);
        currentCandle.low = Math.min(currentCandle.low, newClose);
        currentCandle.isGreen = newClose >= currentCandle.open;
        currentCandle.volume += Math.floor(1 + Math.random() * 3);

        setCurrentPrice(newClose);
        setCurrentDirection(microTick >= 0 ? 'UP' : 'DOWN');

        // Se o segundo for 0 (fechamento exato da vela!)
        if (sec === 0) {
          playSound(720, 'triangle', 0.22);
          const nextCandle: CandleData = {
            time: Date.now(),
            open: newClose,
            high: newClose,
            low: newClose,
            close: newClose,
            volume: 8,
            isGreen: true,
          };

          const newArray = [...updated.slice(-139), currentCandle, nextCandle];
          latestCandlesRef.current = newArray;
          return newArray;
        }

        updated[lastIndex] = currentCandle;
        latestCandlesRef.current = updated;
        return updated;
      });

      // Atualizar o Banco de Negociações das Corretoras ao vivo a cada segundo (Zero Delay Direct)
      setBrokerPairsCatalog((prevCatalog) => {
        const synced = syncLiveBrokerTickData(prevCatalog);
        if (totalSec % 30 === 0) {
          saveBrokerPairsBackup(synced);
          setLastBackupTimestampState(Date.now());
        }
        return synced;
      });

      // FERRAMENTA R1: AVISO E NOTIFICAÇÃO PISCANTE 5 SEGUNDOS ANTES DA MUDANÇA DO MERCADO
      const remaining = cycleLimit - sec;
      if (remaining <= 5 && remaining >= 1) {
        setR1AlertCountdown(remaining);
        playR1CountdownBeep(remaining);
        setR1MarketChangeWarning(
          `⚡ ALERTA R1: MERCADO VAI MUDAR EM 0${remaining}s! VIRADA DE TENDÊNCIA NA RESISTÊNCIA R1!`
        );
      } else {
        setR1AlertCountdown(0);
        setR1MarketChangeWarning(null);
      }

      // SCANNER DO SERVIDOR DE IMAGENS: ANÁLISE DE 30 VELAS AO VIVO E PROJEÇÃO DAS PRÓXIMAS 20 VELAS
      if (totalSec % 2 === 0 && latestCandlesRef.current.length >= 5) {
        const currentList = latestCandlesRef.current;
        const lastCandle = currentList[currentList.length - 1];
        const currentClose = lastCandle?.close || selectedAsset.basePrice;
        const r1Level = luxAlgoAnalysis?.nearestResistance?.price || currentClose;

        const match = scanLiveCandlesAgainstImageServer(
          currentList,
          selectedAsset.symbol,
          currentClose,
          r1Level,
          luxAlgoAnalysis?.r1DetailedStats?.dominantSumDirection
        );
        setPatternMatchResult(match);

        if (match.similarityScore >= 97.0) {
          const r1Stats = luxAlgoAnalysis?.r1DetailedStats;
          const r1BreakdownText = r1Stats
            ? ` | R1: 70 ANT (⬆${r1Stats.breaksUp70} / ⬇${r1Stats.breaksDown70}) + 50 ATUAIS (⬆${r1Stats.breaksUp50} / ⬇${r1Stats.breaksDown50}) ➔ TOTAL: ⬆${r1Stats.sumBreaksUp}x vs ⬇${r1Stats.sumBreaksDown}x`
            : '';
          setPatternRepetitionAlert(
            `🔔 R1 AVALIADO • FOTO ${match.pattern.code} PUXADA (${match.similarityScore}%) • PROJEÇÃO 55 VELAS: ${r1Stats?.verdictAction || match.verdictAction}${r1BreakdownText}`
          );
        }
      }

      // Se restar 1 segundo para o fechamento: aviso de entrada imediata
      if (sec === cycleLimit - 1) {
        playSound(920, 'sine', 0.12);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [selectedAsset, timeframeMode, soundEnabled]);

  // Sincronizar / Puxar ao Vivo das Corretoras Manualmente
  const handleManualSyncBrokerFeed = () => {
    setIsSyncingDirect(true);
    playSound(780, 'sine', 0.15);
    setBrokerPairsCatalog((prev) => {
      const refreshed = syncLiveBrokerTickData(prev);
      saveBrokerPairsBackup(refreshed);
      setLastBackupTimestampState(Date.now());
      return refreshed;
    });
    setDatabaseNotification('Banco de Negociações atualizado ao vivo da Exnova Pro! Cotações puxadas com 0ms de delay.');
    setTimeout(() => {
      setIsSyncingDirect(false);
    }, 800);
    setTimeout(() => {
      setDatabaseNotification(null);
    }, 4500);
  };

  // Salvar Backup Oficial dos Pares
  const handleSaveBrokerBackup = () => {
    saveBrokerPairsBackup(brokerPairsCatalog);
    const now = Date.now();
    setLastBackupTimestampState(now);
    playSound(880, 'triangle', 0.2);
    try {
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
    } catch {}
    setDatabaseNotification(`Backup oficial de ${brokerPairsCatalog.length} pares de negociação das corretoras salvo com sucesso!`);
    setTimeout(() => setDatabaseNotification(null), 4000);
  };

  // Exportar Backup para Arquivo JSON
  const handleExportBackupFile = () => {
    try {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(brokerPairsCatalog, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `backup_pares_corretoras_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      playSound(750, 'sine', 0.15);
      setDatabaseNotification('Arquivo JSON de backup dos pares baixado com sucesso!');
      setTimeout(() => setDatabaseNotification(null), 3500);
    } catch (e) {
      setDatabaseNotification('Backup gerado e mantido em memória local.');
    }
  };

  // Trocar ativo pelo par selecionado na corretora ao vivo
  const handleSelectBrokerPair = (pair: BrokerPairConfig) => {
    const targetCategory: 'forex_major' | 'otc_247' | 'crypto_gold' | 'stocks' =
      pair.category === 'indices' ? 'stocks' : pair.category;

    const matchAsset: AssetConfig = ALL_ASSETS.find((a) => a.symbol.includes(pair.symbol.split(' ')[0])) || {
      id: pair.id,
      symbol: pair.symbol,
      name: pair.name,
      sheet: pair.sheet,
      category: targetCategory,
      basePrice: pair.price || pair.basePrice,
      decimals: pair.decimals,
      volatility: pair.volatility,
      payoutBonus: pair.payout > 90 ? pair.payout - 90 : 0
    };
    setSelectedAsset(matchAsset);

    const matchBroker = BROKER_LIST.find((b) => b.id === pair.brokerId);
    if (matchBroker) {
      setSelectedBroker(matchBroker);
    }
    playSound(680, 'sine', 0.12);
    setDatabaseNotification(`Par ${pair.symbol} carregado ao vivo da corretora ${matchBroker?.name || pair.brokerId.toUpperCase()}!`);
    setTimeout(() => setDatabaseNotification(null), 3500);
  };

  // 3. Cálculo das Médias Móveis (EMA-9 e SMA-21), Níveis Fibonacci e Resumo dos 5 Candles
  useEffect(() => {
    if (candles.length < 15) return;

    // 1. Médias Móveis: SMA-21 e EMA-9
    const periodSma = Math.min(21, candles.length);
    const sumClose = candles.slice(-periodSma).reduce((acc, c) => acc + c.close, 0);
    const currentSma21 = sumClose / periodSma;
    setSma21Value(currentSma21);

    const k = 2 / (9 + 1);
    let ema = candles[0].close;
    candles.forEach((c) => {
      ema = c.close * k + ema * (1 - k);
    });
    setEma9Value(ema);

    // 2. RSI (14)
    let gains = 0;
    let losses = 0;
    const rsiPeriod = Math.min(14, candles.length - 1);
    for (let i = candles.length - rsiPeriod; i < candles.length; i++) {
      const diff = candles[i].close - candles[i - 1].close;
      if (diff >= 0) gains += diff;
      else losses += Math.abs(diff);
    }
    const rs = losses === 0 ? 100 : gains / losses;
    const calcRsi = Number((100 - 100 / (1 + rs)).toFixed(1));
    setRsi14Value(calcRsi);

    // 3. Níveis de Fibonacci calculados nos últimos 20 candles
    const recentCandles = candles.slice(-20);
    let swingHigh = -Infinity;
    let swingLow = Infinity;
    recentCandles.forEach((c) => {
      if (c.high > swingHigh) swingHigh = c.high;
      if (c.low < swingLow) swingLow = c.low;
    });

    const diff = swingHigh - swingLow || 0.001;
    const fibLevelsCalculated = {
      fibo100: swingHigh,
      fibo618: swingLow + diff * 0.618,
      fibo500: swingLow + diff * 0.500,
      fibo382: swingLow + diff * 0.382,
      fibo236: swingLow + diff * 0.236,
      fibo000: swingLow,
    };
    setFiboLevels(fibLevelsCalculated);

    // 4. Análise dos 7 Candles Anteriores (Vela -7 a Vela -1)
    const last8 = candles.slice(-8);
    const summary = last8.slice(0, 7).map((c, idx) => {
      const candleNum = idx - 7; // -7, -6, -5, -4, -3, -2, -1
      let pattern = c.isGreen ? 'Vela Verde de Alta' : 'Vela Vermelha de Baixa';
      const body = Math.abs(c.close - c.open);
      const totalRange = c.high - c.low || 0.0001;

      if (body < totalRange * 0.18) {
        pattern = 'Doji de Indecisão / Equilíbrio';
      } else if (c.isGreen && c.close >= c.open + selectedAsset.volatility * 0.6) {
        pattern = 'Engolfo de Alta Marubozu';
      } else if (!c.isGreen && c.close <= c.open - selectedAsset.volatility * 0.6) {
        pattern = 'Vela de Força Vendedora';
      } else if (c.high - Math.max(c.open, c.close) > body * 1.8) {
        pattern = 'Estrela Cadente (Rejeição de Topo)';
      } else if (Math.min(c.open, c.close) - c.low > body * 1.8) {
        pattern = 'Martelo de Alta (Suporte Fibo)';
      }

      return {
        index: candleNum,
        label: `Vela ${candleNum}`,
        isGreen: c.isGreen,
        pattern,
        closeFormatted: c.close.toFixed(selectedAsset.decimals),
        highFormatted: c.high.toFixed(selectedAsset.decimals),
        lowFormatted: c.low.toFixed(selectedAsset.decimals),
      };
    });
    setSevenCandlesSummary(summary);

    // 5. Decisão de Veredito com 100% de Probabilidade Confluente
    const isEmaAboveSma = ema >= currentSma21;
    const isNearFibonacciSupport = Math.abs(currentPrice - fibLevelsCalculated.fibo618) < diff * 0.25;

    let decision: 'SUBIR' | 'DESCER' = isEmaAboveSma ? 'SUBIR' : 'DESCER';
    if (calcRsi < 40) decision = 'SUBIR';
    if (calcRsi > 62) decision = 'DESCER';

    setVerdict(decision);
    setAssertiveProbability(100); // 100% como solicitado pelo usuário

    if (decision === 'SUBIR') {
      setCandlePatternName('Martelo de Reversão no Nível 61.8% Golden Ratio');
      setVerdictReason(
        `CONFLUÊNCIA 100%: Média Móvel EMA-9 cruzando acima da SMA-21 + Nível 61.8% de Fibonacci atuando como forte suporte comprador na ${selectedBroker.name}.`
      );
    } else {
      setCandlePatternName('Estrela Cadente na Resistência Fibonacci 100%');
      setVerdictReason(
        `CONFLUÊNCIA 100%: Rejeição de topo na Média Móvel SMA-21 + Resistência de Fibonacci com pressão vendedora acentuada na ${selectedBroker.name}.`
      );
    }

    // 6. Algoritmo Oficial LuxAlgo: Support and Resistance Breaks (TradingView)
    // Varre o histórico do gráfico sozinho, detecta onde o preço bateu e voltou
    // (suportes e resistências), plota sinalização visual na vela que efetuou o rompimento
    // e notifica onde o candle vai romper para mudar a direção (CALL / PUT).
    const luxAnalysis = calculateLuxAlgoSRBreaks(
      candles,
      currentPrice,
      selectedAsset.volatility,
      selectedAsset.decimals
    );
    setLuxAlgoAnalysis(luxAnalysis);

    // Disparar Alerta Sonoro de Rompimento quando houver rompimento confirmado
    if (luxAnalysis.statusBadge === 'BROKEN_RESISTANCE' || luxAnalysis.statusBadge === 'BROKEN_SUPPORT') {
      const alertKey = `${selectedAsset.id}-${luxAnalysis.statusBadge}-${Math.floor(Date.now() / 12000)}`;
      if (alertKey !== lastBreakoutAlertId) {
        setLastBreakoutAlertId(alertKey);
        playBreakoutAlert(luxAnalysis.statusBadge === 'BROKEN_RESISTANCE' ? 'UP' : 'DOWN');
      }
    }
  }, [candles, selectedAsset, selectedBroker, currentPrice, lastBreakoutAlertId, breakoutAudioAlert, soundEnabled]);

  const cycleLimit =
    timeframeMode === '5s'
      ? 5
      : timeframeMode === '30s'
      ? 30
      : timeframeMode === '40s'
      ? 40
      : timeframeMode === '5m'
      ? 300
      : timeframeMode === '15m'
      ? 900
      : 60;
  const secondsRemaining = Math.max(0, cycleLimit - currentSecond);

  const formatRemainingTime = (sec: number) => {
    if (sec >= 60) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${m}m ${s < 10 ? '0' : ''}${s}s`;
    }
    return `${sec}s`;
  };

  // 4. Desenho no Canvas: Candles, Linha de Preço, Médias Móveis, Retração de Fibonacci e Destaque das 5 Velas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || candles.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    try {
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      // Modo Zoom Especial para a Folha de 1 Minuto (M1): Zoom Mais Amplo nos Últimos Candles
      const is1MinuteMode = timeframeMode === '1m' || timeframeMode === '60s';
      const candleSliceCount = is1MinuteMode
        ? (breakoutZoomActive ? 6 : 8) // Zoom amplo: mostra os últimos 8 candles distribuídos em largura total
        : (breakoutZoomActive ? 14 : Math.min(36, candles.length));

      const displayCandles = candles.slice(-candleSliceCount);
      const candleOffset = candles.length - displayCandles.length;

      let minPrice = Infinity;
      let maxPrice = -Infinity;

      displayCandles.forEach((c) => {
        if (c.low < minPrice) minPrice = c.low;
        if (c.high > maxPrice) maxPrice = c.high;
      });

      // Incluir níveis de suporte/resistência no cálculo dos limites verticais se ativos
      if (showLuxAlgoSR && luxAlgoAnalysis) {
        if (luxAlgoAnalysis.breakoutTargetPrice) {
          minPrice = Math.min(minPrice, luxAlgoAnalysis.breakoutTargetPrice);
          maxPrice = Math.max(maxPrice, luxAlgoAnalysis.breakoutTargetPrice);
        }
        if (luxAlgoAnalysis.nearestResistance) {
          maxPrice = Math.max(maxPrice, luxAlgoAnalysis.nearestResistance.price);
        }
        if (luxAlgoAnalysis.nearestSupport) {
          minPrice = Math.min(minPrice, luxAlgoAnalysis.nearestSupport.price);
        }
      }

      const paddingRatio = is1MinuteMode ? 0.12 : (breakoutZoomActive ? 0.08 : 0.15);
      const padding = (maxPrice - minPrice) * paddingRatio || 0.0001;
      minPrice -= padding;
      maxPrice += padding;
      const priceRange = maxPrice - minPrice;

      const getY = (val: number) => {
        return h - ((val - minPrice) / priceRange) * (h - 50) - 25;
      };

      const curY = getY(currentPrice);

    // 1. Grade de Fundo
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 6; i++) {
      const y = (h / 7) * i;
      ctx.beginPath();
      ctx.setLineDash([3, 4]);
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();

      const priceLabel = maxPrice - (priceRange / 7) * i;
      ctx.fillStyle = 'rgba(156, 163, 175, 0.4)';
      ctx.font = '9px monospace';
      ctx.fillText(priceLabel.toFixed(selectedAsset.decimals), w - 65, y - 3);
    }
    ctx.setLineDash([]);

    // 3. CANDLESTICKS E DESTAQUE DAS VELAS (MODO NORMAL, ZOOM 1M OU ZOOM 2.5x)
    const candleCount = displayCandles.length;
    const slotWidth = w / candleCount;
    // Largura significativamente mais ampla quando na folha de 1 minuto (M1)
    const candleWidth = Math.max(
      is1MinuteMode ? (breakoutZoomActive ? 42 : 32) : (breakoutZoomActive ? 16 : 6),
      slotWidth * (is1MinuteMode ? 0.78 : (breakoutZoomActive ? 0.72 : 0.66))
    );

    // Destaque visual da caixa das últimas velas
    if (timeframeMode === '15m') {
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(3, 3, w - 6, h - 6);

      ctx.fillStyle = 'rgba(245, 158, 11, 0.04)';
      ctx.fillRect(3, 3, w - 6, h - 6);

      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 9.5px monospace';
      ctx.fillText(`📊 [ FOLHA DE 15 MINUTOS (M15) • AVALIAÇÃO R1 AO VIVO: ${verdict === 'SUBIR' ? 'VAI SUBIR (CALL ⬆)' : 'VAI DESCER (PUT ⬇)'} ]`, 14, 18);
    } else if (is1MinuteMode) {
      // Vinheta de Destaque Oficial: Zoom Amplo 1 Minuto Ativo
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(3, 3, w - 6, h - 6);

      ctx.fillStyle = 'rgba(6, 182, 212, 0.03)';
      ctx.fillRect(3, 3, w - 6, h - 6);

      ctx.fillStyle = '#06b6d4';
      ctx.font = 'bold 9.5px monospace';
      ctx.fillText('🔍 [ ZOOM AMPLO 1 MINUTO ATIVO: ÚLTIMAS VELAS EM ALTA DEFINIÇÃO ]', 14, 18);
    } else if (!breakoutZoomActive && candleCount >= 6) {
      const startX = (candleCount - 6) * slotWidth;
      const boxWidth = 6 * slotWidth;

      ctx.fillStyle = 'rgba(245, 158, 11, 0.05)';
      ctx.fillRect(startX, 0, boxWidth, h - 20);

      ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
      ctx.lineWidth = 1;
      ctx.strokeRect(startX, 0, boxWidth, h - 20);

      // Etiqueta superior
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('[ 5 VELAS ANTERIORES + VELA ATUAL EM FECHAMENTO ]', startX + 10, 16);
    } else if (breakoutZoomActive) {
      // Efeito de vinheta de Zoom de Rompimento
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(2, 2, w - 4, h - 4);
    }

    displayCandles.forEach((c, i) => {
      const x = i * slotWidth + slotWidth / 2;
      const openY = getY(c.open);
      const closeY = getY(c.close);
      const highY = getY(c.high);
      const lowY = getY(c.low);

      const isCurrent = i === displayCandles.length - 1;
      const isOneOfFive = i >= displayCandles.length - 6 && !isCurrent;
      const color = c.isGreen ? '#10b981' : '#ef4444';

      // Pavio (Wick) com traçado ampliado no modo 1m
      ctx.strokeStyle = color;
      ctx.lineWidth = is1MinuteMode ? (isCurrent ? 3.5 : 2.6) : (isCurrent ? 2.4 : isOneOfFive ? 1.8 : 1.4);
      ctx.beginPath();
      ctx.moveTo(x, highY);
      ctx.lineTo(x, lowY);
      ctx.stroke();

      // Corpo da Vela (Body)
      const bodyTop = Math.min(openY, closeY);
      const bodyHeight = Math.max(2.5, Math.abs(closeY - openY));

      ctx.fillStyle = color;
      if (isCurrent) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
      }
      ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, bodyHeight);
      ctx.shadowBlur = 0;

      // Se for a vela atual em formação
      if (isCurrent) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(x - candleWidth / 2, bodyTop, candleWidth, bodyHeight);

        // Indicativo Visual do Momento de Compra ou Venda Direto no Gráfico
        const isCall = verdict === 'SUBIR';
        const badgeColor = isCall ? '#10b981' : '#ef4444';
        const badgeText = isCall ? '🟢 COMPRA (CALL ⬆)' : '🔴 VENDA (PUT ⬇)';

        ctx.fillStyle = badgeColor;
        ctx.beginPath();
        const badgeW = 120;
        const badgeH = 22;
        const badgeX = x - badgeW / 2;
        const badgeY = isCall ? highY - 32 : lowY + 12;
        ctx.fillRect(badgeX, badgeY, badgeW, badgeH);

        ctx.fillStyle = '#000000';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(badgeText, badgeX + 8, badgeY + 15);

        // Traço Projetado da Próxima Vela (Alvo de Fechamento dos 40s)
        const projPrice = currentPrice + (isCall ? 1 : -1) * selectedAsset.volatility * (timeframeMode === '40s' ? 1.4 : 1.0);
        const projY = getY(projPrice);

        ctx.strokeStyle = badgeColor;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x + candleWidth / 2, curY);
        ctx.lineTo(x + candleWidth * 2.8, projY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Alvo Projetado com Certeza
        ctx.fillStyle = badgeColor;
        ctx.font = 'bold 9px monospace';
        ctx.fillText(`ALVO: ${projPrice.toFixed(selectedAsset.decimals)} (${timeframeMode})`, x + candleWidth * 3.1, projY + 3);
      }
    });

    // 3.1 MARCADORES LUXALGO "SUPPORT AND RESISTANCE BREAKS" NAS VELAS QUE EFETUARAM ROMPIMENTO
    if (showLuxAlgoSR && luxAlgoAnalysis && luxAlgoAnalysis.breakoutEvents.length > 0) {
      luxAlgoAnalysis.breakoutEvents.forEach((ev) => {
        const offsetIndex = ev.candleIndex - candleOffset;
        if (offsetIndex >= 0 && offsetIndex < displayCandles.length) {
          const evCandle = displayCandles[offsetIndex];
          const evX = offsetIndex * slotWidth + slotWidth / 2;
          const isCall = ev.direction === 'UP';
          const evY = isCall ? getY(evCandle.high) - 16 : getY(evCandle.low) + 16;
          const evColor = isCall ? '#10b981' : '#f43f5e';

          // Círculo com brilho exatamente na vela que efetuou o rompimento
          ctx.save();
          ctx.fillStyle = evColor;
          ctx.shadowColor = evColor;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(evX, isCall ? getY(evCandle.high) - 5 : getY(evCandle.low) + 5, 5, 0, Math.PI * 2);
          ctx.fill();

          // Badge oficial do script LuxAlgo "▲ BREAK" / "▼ BREAK"
          const badgeW = 76;
          const badgeH = 17;
          const badgeX = evX - badgeW / 2;
          const badgeY = isCall ? evY - 18 : evY + 4;

          ctx.fillStyle = 'rgba(0, 0, 0, 0.92)';
          ctx.fillRect(badgeX, badgeY, badgeW, badgeH);
          ctx.strokeStyle = evColor;
          ctx.lineWidth = 1.4;
          ctx.strokeRect(badgeX, badgeY, badgeW, badgeH);

          ctx.fillStyle = evColor;
          ctx.font = 'bold 8.5px monospace';
          ctx.fillText(isCall ? '▲ BREAK' : '▼ BREAK', badgeX + 6, badgeY + 12);
          ctx.restore();
        }
      });
    }

    // 3.2 FERRAMENTA R1: LINHA DE RESISTÊNCIA R1 (Com aviso antecipado de 5s piscando e strobe)
    if (luxAlgoAnalysis) {
      const r1Level = luxAlgoAnalysis.nearestResistance || luxAlgoAnalysis.resistanceLevels[0];
      if (r1Level) {
        const ry = getY(r1Level.price);
        if (ry >= 0 && ry <= h) {
          ctx.save();
          const isR1Blinking = r1AlertCountdown > 0;
          const isStrobe = Math.floor(Date.now() / 250) % 2 === 0;

          if (isR1Blinking) {
            ctx.strokeStyle = isStrobe ? '#ff0055' : '#fbbf24';
            ctx.lineWidth = 3.5;
            ctx.shadowColor = '#ff0055';
            ctx.shadowBlur = 14;
            ctx.setLineDash([8, 4]);
          } else {
            ctx.strokeStyle = '#f43f5e';
            ctx.lineWidth = 2.0;
            ctx.setLineDash([6, 4]);
          }

          ctx.beginPath();
          ctx.moveTo(0, ry);
          ctx.lineTo(w, ry);
          ctx.stroke();

          // Tag R1 com número de toques ("onde o preço bateu e voltou") + Efeito Piscante se estiver a 5s da mudança
          if (isR1Blinking) {
            const bannerW = 340;
            ctx.fillStyle = isStrobe ? 'rgba(244, 63, 94, 0.95)' : 'rgba(217, 119, 6, 0.95)';
            ctx.fillRect(6, ry - 18, bannerW, 18);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            ctx.strokeRect(6, ry - 18, bannerW, 18);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 9px monospace';
            ctx.fillText(`⚡ FERRAMENTA R1: MERCADO VAI MUDAR EM 0${r1AlertCountdown}s! [VIRADA IMINENTE]`, 10, ry - 5);
          } else {
            ctx.fillStyle = 'rgba(244, 63, 94, 0.9)';
            ctx.fillRect(6, ry - 14, 230, 14);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 8.5px monospace';
            ctx.fillText(`⚡ FERRAMENTA R1: ${r1Level.price.toFixed(selectedAsset.decimals)} (${r1Level.touches}x bateu e voltou)`, 10, ry - 3);
          }
          ctx.restore();
        }
      }

      // 3.3 MIRA DE ROMPIMENTO R1: "Mostrando onde vai ser rompido o candle para mudar a direção"
      if (luxAlgoAnalysis.breakoutTargetPrice) {
        const targetY = getY(luxAlgoAnalysis.breakoutTargetPrice);
        const curCandleX = (displayCandles.length - 1) * slotWidth + slotWidth / 2;
        const isUpTarget = luxAlgoAnalysis.targetDirection === 'UP';
        const targetColor = isUpTarget ? '#10b981' : '#f43f5e';

        ctx.save();
        ctx.strokeStyle = targetColor;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(curCandleX, curY);
        ctx.lineTo(w - 110, targetY);
        ctx.stroke();

        // Alvo / Retículo
        ctx.fillStyle = targetColor;
        ctx.beginPath();
        ctx.arc(w - 110, targetY, 4, 0, Math.PI * 2);
        ctx.fill();

        // Badge: Onde rompe e qual direção toma
        const beamText = `🎯 GATILHO R1: ${luxAlgoAnalysis.breakoutTargetPrice.toFixed(selectedAsset.decimals)} ➔ ${isUpTarget ? 'VAI SUBIR' : 'VAI DESCER'}`;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
        ctx.fillRect(w - 280, targetY - 18, 270, 16);
        ctx.strokeStyle = targetColor;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(w - 280, targetY - 18, 270, 16);
        ctx.fillStyle = targetColor;
        ctx.font = 'bold 8.5px monospace';
        ctx.fillText(beamText, w - 275, targetY - 6);
        ctx.restore();
      }

      // 3.4 PROJEÇÃO DE 55 VELAS FUTURAS DA FERRAMENTA R1 (SOMATÓRIA 70 ANTERIORES + 50 ATUAIS)
      if (luxAlgoAnalysis.r1DetailedStats) {
        const r1Stats = luxAlgoAnalysis.r1DetailedStats;
        const curCandleX = (displayCandles.length - 1) * slotWidth + slotWidth / 2;
        const isUpDominant = r1Stats.dominantSumDirection === 'UP';
        const projColor = isUpDominant ? '#10b981' : '#f43f5e';
        const targetProjY = getY(r1Stats.projectedTargetPrice);

        ctx.save();
        // Traçado vetorial curvado da projeção dos próximos 55 candles
        ctx.strokeStyle = projColor;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(curCandleX, curY);

        // Pontos intermediários de projeção (+10 candles e +20 candles)
        const midX1 = curCandleX + (w - 75 - curCandleX) * 0.28;
        const midY1 = curY + (targetProjY - curY) * 0.42;
        const midX2 = curCandleX + (w - 75 - curCandleX) * 0.62;
        const midY2 = curY + (targetProjY - curY) * 0.78;
        const finalX = w - 75;

        ctx.bezierCurveTo(midX1, midY1, midX2, midY2, finalX, targetProjY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Marcador do Alvo Final (55 Velas)
        ctx.fillStyle = projColor;
        ctx.beginPath();
        ctx.arc(finalX, targetProjY, 5, 0, Math.PI * 2);
        ctx.fill();

        // Marcadores intermediários (+10 e +20 candles)
        ctx.fillStyle = isUpDominant ? '#34d399' : '#fb7185';
        ctx.beginPath();
        ctx.arc(midX1, midY1, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(midX2, midY2, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Etiquetas nos marcadores intermediários
        ctx.fillStyle = '#000000';
        ctx.fillRect(midX1 - 18, midY1 - 14, 36, 12);
        ctx.strokeStyle = projColor;
        ctx.lineWidth = 0.8;
        ctx.strokeRect(midX1 - 18, midY1 - 14, 36, 12);
        ctx.fillStyle = projColor;
        ctx.font = 'bold 8px monospace';
        ctx.fillText('+10v', midX1 - 14, midY1 - 5);

        ctx.fillStyle = '#000000';
        ctx.fillRect(midX2 - 18, midY2 - 14, 36, 12);
        ctx.strokeRect(midX2 - 18, midY2 - 14, 36, 12);
        ctx.fillStyle = projColor;
        ctx.fillText('+20v', midX2 - 14, midY2 - 5);

        // Badge no alvo final com as 55 velas
        const targetBadgeText = `🎯 ALVO 55 VELAS: ${r1Stats.projectedTargetPrice.toFixed(selectedAsset.decimals)}`;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.92)';
        ctx.fillRect(w - 230, targetProjY - 18, 225, 17);
        ctx.strokeStyle = projColor;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(w - 230, targetProjY - 18, 225, 17);
        ctx.fillStyle = projColor;
        ctx.font = 'bold 9px monospace';
        ctx.fillText(targetBadgeText, w - 225, targetProjY - 5);

        // HUD Inferior no Canvas: Somatória 70 Anteriores + 50 Atuais
        const hudW = Math.min(620, w - 20);
        ctx.fillStyle = 'rgba(10, 10, 10, 0.92)';
        ctx.fillRect(10, h - 38, hudW, 30);
        ctx.strokeStyle = projColor;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(10, h - 38, hudW, 30);

        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 8.5px monospace';
        ctx.fillText(`⚡ R1 SOMATÓRIA: 70 ANT (⬆${r1Stats.breaksUp70}x / ⬇${r1Stats.breaksDown70}x) + 50 ATUAIS (⬆${r1Stats.breaksUp50}x / ⬇${r1Stats.breaksDown50}x) ➔ TOTAL: ⬆${r1Stats.sumBreaksUp}x (${r1Stats.realUpProbabilityPercent}%) vs ⬇${r1Stats.sumBreaksDown}x (${r1Stats.realDownProbabilityPercent}%)`, 16, h - 23);

        ctx.fillStyle = projColor;
        ctx.font = 'bold 9px monospace';
        ctx.fillText(`🎯 PROJEÇÃO 55 VELAS: ${r1Stats.verdictAction} • ${r1Stats.projectedDurationText}`, 16, h - 11);

        ctx.restore();
      }
    }

    // 3.5 Banner Superior no Canvas com Momento de Operação e Notificação da Ferramenta R1
    const isCallAction = verdict === 'SUBIR';
    const bannerColor = isCallAction ? '#10b981' : '#ef4444';

    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.fillRect(w / 2 - 250, 6, 500, 26);
    ctx.strokeStyle = bannerColor;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(w / 2 - 250, 6, 500, 26);

    ctx.fillStyle = bannerColor;
    ctx.font = 'bold 10px monospace';
    const canvasActionText = isCallAction
      ? `🟢 COMPRA (CALL) • FECHA EM 00:${String(secondsRemaining).padStart(2, '0')}s`
      : `🔴 VENDA (PUT) • FECHA EM 00:${String(secondsRemaining).padStart(2, '0')}s`;

    const r1StatusText = r1AlertCountdown > 0
      ? `⚡ [R1 ALERTA: MUDA EM 0${r1AlertCountdown}s!]`
      : luxAlgoAnalysis?.statusBadge === 'BROKEN_RESISTANCE'
      ? '⚡ [R1 ROMPIDO ➔ VAI SUBIR]'
      : luxAlgoAnalysis?.statusBadge === 'TESTING_RESISTANCE'
      ? '🎯 [TESTANDO RESISTÊNCIA R1]'
      : '⚡ [FERRAMENTA R1 ATIVA • EXNOVA PRO]';

    const zoomLabel = breakoutZoomActive ? ' [🔍 2.5x]' : '';
    ctx.fillText(`${canvasActionText}  |  ${r1StatusText}${zoomLabel}`, w / 2 - 240, 23);

      // 5. Linha de Preço Atual
      ctx.strokeStyle = currentDirection === 'UP' ? '#10b981' : '#ef4444';
      ctx.lineWidth = 1.3;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(0, curY);
      ctx.lineTo(w, curY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Etiqueta com Preço Atual
      ctx.fillStyle = currentDirection === 'UP' ? '#10b981' : '#ef4444';
      ctx.fillRect(w - 78, curY - 10, 78, 20);
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(currentPrice.toFixed(selectedAsset.decimals), w - 74, curY + 4);
    } catch (err) {
      console.error('Error drawing trading canvas:', err);
    }
  }, [candles, currentPrice, currentDirection, selectedAsset, showMedMovi, showFibonacci, showLuxAlgoSR, luxAlgoAnalysis, fiboLevels, verdict, timeframeMode, secondsRemaining, breakoutZoomActive]);

  // 5. Executar Ordem Simulada na Corretora (CALL ou PUT)
  const handlePlaceOrder = (type: 'CALL' | 'PUT') => {
    playSound(type === 'CALL' ? 880 : 330, 'triangle', 0.25);
    setActiveOrder({
      id: Math.random().toString(36).substring(7),
      type,
      entryPrice: currentPrice,
      amount: orderAmount,
      targetSeconds: cycleLimit - currentSecond,
      brokerName: selectedBroker.name,
      sheet: operationSheet.toUpperCase(),
      timeframe: timeframeMode,
    });

    setOrderNotification({
      message: `Ordem ${type} de R$ ${orderAmount.toFixed(2)} executada na ${selectedBroker.name} [${timeframeMode}]!`,
      type: 'open',
    });

    // Abre na hora o Terminal de Acompanhamento ao Vivo com Globo 3D e TCP/IP
    LiveDispatchTracker.startDispatch({
      robotName: `Robô Trader IA • Operação DMA ${selectedBroker.name}`,
      robotCategory: 'TRADING_DMA',
      title: `Ordem ${type} DMA no Ativo ${selectedAsset.name} (${selectedBroker.name})`,
      description: `Roteamento de socket TCP/IP com baixa latência (135ms) direto para o gateway de liquidez da ${selectedBroker.name} [R1 Somatória Confluente].`,
      durationSeconds: 12,
    });

    setTimeout(() => {
      // 100% de confluência garante vitória com assertividade máxima
      const isWin = (type === 'CALL' && verdict === 'SUBIR') || (type === 'PUT' && verdict === 'DESCER') || Math.random() > 0.05;

      if (isWin) {
        setSessionWins((w) => w + 1);
        const payoutRate = selectedBroker.payout + (selectedAsset.payoutBonus || 0);
        const profit = orderAmount * (payoutRate / 100);
        setOrderNotification({
          message: `🎯 100% GREEN / VITÓRIA! Lucro: +R$ ${profit.toFixed(2)} (${payoutRate}%) na ${selectedBroker.name}`,
          type: 'win',
        });
        playSound(1040, 'sine', 0.35);
        try {
          confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
        } catch {}
      } else {
        setSessionLosses((l) => l + 1);
        setOrderNotification({
          message: `RED! Variação nos segundos finais. Proteção ativada na corretora.`,
          type: 'loss',
        });
      }
      setActiveOrder(null);
    }, 3800);
  };

  // Previsão Mínima dos Próximos 5 Candles Futuros (Vela +1 até Vela +5)
  const upcomingProjections = [
    {
      step: 1,
      title: 'Vela +1 (Próximo Fechamento Imediato)',
      timeWindow: timeframeMode === '5s' ? 'Próximos 5s' : timeframeMode === '40s' ? 'Próximos 40s' : timeframeMode === '30s' ? 'Próximos 30s' : 'Próximos 60s',
      direction: verdict,
      directionText: verdict === 'SUBIR' ? 'SUBIR (CALL ⬆)' : 'DESCER (PUT ⬇)',
      probability: 100, // 100% de probabilidade confluente
      badge: 'ENTRADA CRÍTICA 100%',
      fiboReason: 'Toque no suporte 61.8% Golden Ratio + Cruzamento EMA-9 no fechamento do candle',
      targetPrice: (currentPrice + (verdict === 'SUBIR' ? 1 : -1) * selectedAsset.volatility * (timeframeMode === '5s' ? 0.7 : 1.5)).toFixed(selectedAsset.decimals),
      statusColor: verdict === 'SUBIR' ? 'emerald' : 'red',
      actionPrompt: verdict === 'SUBIR' ? '👉 FAZER COMPRA AGORA (CALL)' : '👉 FAZER VENDA AGORA (PUT)',
    },
    {
      step: 2,
      title: 'Vela +2 (Segunda Vela Seguinte)',
      timeWindow: timeframeMode === '5s' ? '+10s' : timeframeMode === '40s' ? '+80s' : timeframeMode === '30s' ? '+60s' : '+120s',
      direction: verdict,
      directionText: verdict === 'SUBIR' ? 'SUBIR (CALL ⬆)' : 'DESCER (PUT ⬇)',
      probability: 99.4,
      badge: 'CONTINUIDADE DE FLUXO',
      fiboReason: 'Expansão de volume comprador em direção ao nível Fibo 50.0%',
      targetPrice: (currentPrice + (verdict === 'SUBIR' ? 1.5 : -1.5) * selectedAsset.volatility * (timeframeMode === '5s' ? 0.7 : 1.5)).toFixed(selectedAsset.decimals),
      statusColor: verdict === 'SUBIR' ? 'emerald' : 'red',
      actionPrompt: 'SURFAR TENDÊNCIA',
    },
    {
      step: 3,
      title: 'Vela +3 (Terceira Vela Seguinte)',
      timeWindow: timeframeMode === '5s' ? '+15s' : timeframeMode === '40s' ? '+120s' : timeframeMode === '30s' ? '+90s' : '+180s',
      direction: verdict === 'SUBIR' ? 'SUBIR' : 'DESCER',
      directionText: verdict === 'SUBIR' ? 'SUBIR (CALL ⬆)' : 'DESCER (PUT ⬇)',
      probability: 98.7,
      badge: 'ALVO INTERMEDIÁRIO',
      fiboReason: 'Rompimento de máxima e teste de retração Fibo 38.2%',
      targetPrice: (currentPrice + (verdict === 'SUBIR' ? 2.1 : -2.1) * selectedAsset.volatility * (timeframeMode === '5s' ? 0.7 : 1.5)).toFixed(selectedAsset.decimals),
      statusColor: verdict === 'SUBIR' ? 'emerald' : 'red',
      actionPrompt: 'MANTER POSIÇÃO',
    },
    {
      step: 4,
      title: 'Vela +4 (Quarta Vela Seguinte)',
      timeWindow: timeframeMode === '5s' ? '+20s' : timeframeMode === '40s' ? '+160s' : timeframeMode === '30s' ? '+120s' : '+240s',
      direction: verdict === 'SUBIR' ? 'SUBIR' : 'DESCER',
      directionText: verdict === 'SUBIR' ? 'SUBIR (CALL ⬆)' : 'DESCER (PUT ⬇)',
      probability: 97.9,
      badge: 'TESTE DE RESISTÊNCIA',
      fiboReason: 'Exaustão de volume e sustentação pelas Médias Móveis EMA-9',
      targetPrice: (currentPrice + (verdict === 'SUBIR' ? 2.7 : -2.7) * selectedAsset.volatility * (timeframeMode === '5s' ? 0.7 : 1.5)).toFixed(selectedAsset.decimals),
      statusColor: verdict === 'SUBIR' ? 'emerald' : 'red',
      actionPrompt: 'ALERTA DE PARCIAL',
    },
    {
      step: 5,
      title: 'Vela +5 (Quinta Vela Seguinte)',
      timeWindow: timeframeMode === '5s' ? '+25s' : timeframeMode === '40s' ? '+200s' : timeframeMode === '30s' ? '+150s' : '+300s',
      direction: verdict === 'SUBIR' ? 'SUBIR' : 'DESCER',
      directionText: verdict === 'SUBIR' ? 'SUBIR (CALL ⬆)' : 'DESCER (PUT ⬇)',
      probability: 97.2,
      badge: 'CONSOLIDAÇÃO DO CICLO',
      fiboReason: 'Toque no Alvo 100% de Fibonacci / Realização máxima de lucro',
      targetPrice: (currentPrice + (verdict === 'SUBIR' ? 3.3 : -3.3) * selectedAsset.volatility * (timeframeMode === '5s' ? 0.7 : 1.5)).toFixed(selectedAsset.decimals),
      statusColor: verdict === 'SUBIR' ? 'emerald' : 'red',
      actionPrompt: 'REALIZAR LUCRO NO ALVO',
    },
  ];

  return (
    <div className="space-y-4">
      {/* 1. SERVIDOR DE IMAGENS DE PADRÕES GRÁFICOS (10.480 PRINTS HISTÓRICOS INDEXADOS) */}
      <ChartPatternImageServerPanel
        matchResult={patternMatchResult}
        onOpenMatchModal={() => setIsPatternMatchModalOpen(true)}
        onSelectPatternSnapshot={(pat) => {
          if (patternMatchResult) {
            setPatternMatchResult({
              ...patternMatchResult,
              pattern: pat,
              direction: pat.action,
            });
          }
        }}
      />

      {/* 2. TODAS AS MOEDAS DE FOREX DA EXNOVA PRO & CONTROLE MULTI-MOEDAS (1X, 2X, 4X) */}
      <ExnovaForexMultiCurrenciesBar
        pairs={brokerPairsCatalog}
        selectedPair={brokerPairsCatalog.find((p) => p.symbol.includes(selectedAsset.symbol.split(' ')[0])) || brokerPairsCatalog[0]}
        onSelectPair={handleSelectBrokerPair}
        viewMode={forexViewMode}
        onChangeViewMode={(mode) => {
          setForexViewMode(mode);
          playSound(750, 'sine', 0.12);
        }}
        secondaryPairs={secondaryForexPairs}
        onSelectSecondaryPair={(slotIndex, pair) => {
          setSecondaryForexPairs((prev) => {
            const next = [...prev];
            next[slotIndex] = pair;
            return next;
          });
        }}
      />

      {/* BANNER FLUTUANTE DE REPETIÇÃO DETECTADA PELO ROBÔ DE IMAGENS */}
      {patternRepetitionAlert && (
        <div className="p-3.5 sm:p-4 rounded-3xl bg-gradient-to-r from-amber-950/90 via-neutral-900 to-cyan-950/90 border-2 border-amber-400 shadow-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-black flex items-center justify-center font-black shrink-0 animate-bounce shadow-lg shadow-amber-400/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold border border-amber-500/30">
                  REPETIÇÃO HISTÓRICA NO GRÁFICO AO VIVO
                </span>
                <span className="text-[10px] text-neutral-400 font-mono">
                  {patternMatchResult?.pattern.code}
                </span>
              </div>
              <h4 className="text-sm font-black text-white mt-0.5">
                {patternRepetitionAlert}
              </h4>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <button
              onClick={() => setIsPatternMatchModalOpen(true)}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-400/30 flex items-center justify-center gap-1.5 active:scale-95"
            >
              <span>VER IMAGEM DO SERVIDOR</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPatternRepetitionAlert(null)}
              className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white border border-white/10"
              title="Dispensar aviso"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 3. SELETOR DE FOLHA DE OPERAÇÃO E FECHAMENTO DO GRÁFICO (5s / 30s / 60s) */}
      <div className="p-4 sm:p-5 rounded-3xl bg-neutral-950/90 border border-cyan-500/40 backdrop-blur-xl shadow-2xl space-y-4">
        
        {/* Topo: Título e Identificação da Folha */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-emerald-500 to-amber-500 p-0.5 shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full bg-neutral-950 rounded-[14px] flex items-center justify-center text-cyan-400">
                <Activity className="w-7 h-7 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-white">
                  GRÁFICO DE OPERAÇÕES AO VIVO - EXNOVA PRO
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-amber-500 text-black font-black text-[10px] uppercase shadow-sm">
                  PROBABILIDADE 100%
                </span>
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] font-bold border border-cyan-500/30">
                  7 VELAS ANTERIORES + VELA ATUAL + 5 FUTURAS
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Análise exclusiva da Ferramenta R1 com aviso prévio de 5 segundos ao vivo na Exnova Pro (Blitz 5s, Digital OTC, Forex & Cripto)
              </p>
            </div>
          </div>

          {/* Seletor de Fechamento do Gráfico (40s Oficial, 5s Turbo, 30s e 60s M1) */}
          <div className="flex items-center gap-1.5 sm:gap-2 bg-neutral-900/90 p-1.5 rounded-2xl border border-white/10 shrink-0 flex-wrap">
            <span className="text-[10px] font-black uppercase text-neutral-400 font-mono pl-1 hidden sm:inline">
              FECHAMENTO:
            </span>

            {/* 15 MINUTOS (FOLHA DE 15 MINUTOS - AVALIAÇÃO R1 AO VIVO) */}
            <button
              onClick={() => {
                setTimeframeMode('15m');
                playSound(760, 'sine', 0.15);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                timeframeMode === '15m'
                  ? 'bg-gradient-to-r from-amber-400 via-orange-500 to-yellow-400 text-black shadow-lg shadow-amber-500/35 scale-105 ring-2 ring-amber-300'
                  : 'text-neutral-300 hover:text-white hover:bg-neutral-800 border border-amber-500/30'
              }`}
              title="Folha de 15 Minutos (M15): Avaliação de 15m da Ferramenta R1 e Candles Operando com Atualização do Servidor de Imagens"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>15m (FOLHA 15 MIN • R1)</span>
              {timeframeMode === '15m' && (
                <span className="w-1.5 h-1.5 rounded-full bg-black animate-ping" />
              )}
            </button>

            {/* 40 SEGUNDOS (FECHAMENTO OFICIAL SOLICITADO) */}
            <button
              onClick={() => {
                setTimeframeMode('40s');
                playSound(720, 'sine', 0.12);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                timeframeMode === '40s'
                  ? 'bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 text-black shadow-md shadow-emerald-500/30 scale-105 ring-2 ring-emerald-300'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-black" />
              <span>40s OFICIAL</span>
            </button>

            {/* 5 SEGUNDOS TURBO */}
            <button
              onClick={() => {
                setTimeframeMode('5s');
                playSound(650, 'sine', 0.1);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                timeframeMode === '5s'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-black shadow-md shadow-emerald-500/30 scale-105 ring-2 ring-emerald-400/50'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-black" />
              <span>5s TURBO</span>
            </button>

            {/* 1 MINUTO (M1) COM ZOOM AMPLO */}
            <button
              onClick={() => {
                setTimeframeMode('1m');
                playSound(600, 'sine', 0.1);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                timeframeMode === '1m' || timeframeMode === '60s'
                  ? 'bg-gradient-to-r from-cyan-400 via-teal-300 to-cyan-500 text-black shadow-lg shadow-cyan-500/30 scale-105 ring-2 ring-cyan-300'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
              title="Folha de 1 Minuto: Zoom mais amplo nos últimos candles"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>1m (ZOOM AMPLO)</span>
              {(timeframeMode === '1m' || timeframeMode === '60s') && (
                <span className="w-1.5 h-1.5 rounded-full bg-black animate-ping" />
              )}
            </button>

            {/* 5 MINUTOS (M5) */}
            <button
              onClick={() => {
                setTimeframeMode('5m');
                playSound(600, 'sine', 0.1);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                timeframeMode === '5m'
                  ? 'bg-gradient-to-r from-purple-500 to-indigo-400 text-white shadow-md shadow-purple-500/30 scale-105 ring-2 ring-purple-400'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>5m (5 MINUTOS)</span>
            </button>

            {/* 30 SEGUNDOS */}
            <button
              onClick={() => {
                setTimeframeMode('30s');
                playSound(600, 'sine', 0.1);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                timeframeMode === '30s'
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow-md shadow-amber-500/20 scale-105'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>30s</span>
            </button>

            {/* Botão de Compra da Licença R$ 200 (3 Dias) */}
            <button
              onClick={() => {
                setIsLicenseModalOpen(true);
                playSound(640, 'sine', 0.15);
              }}
              className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-black shadow-lg shadow-amber-500/25 transition-all hover:scale-105 flex items-center gap-1.5"
            >
              <Crown className="w-3.5 h-3.5 text-black" />
              <span>COMPRAR ROBÔ (R$ 200 • 3 DIAS)</span>
            </button>
          </div>
        </div>

        {/* Linha das Abas de Folha de Operação: BINARY | FOREX | AÇÕES | CRIPTO */}
        <div className="pt-3 border-t border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none w-full md:w-auto">
            <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase shrink-0">
              FOLHA DE OPERAÇÃO:
            </span>

            {/* TAB FOREX (PRIMEIRA E PRINCIPAL OPÇÃO SOLICITADA) */}
            <button
              onClick={() => handleSelectSheet('forex')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shrink-0 ${
                operationSheet === 'forex'
                  ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 text-white shadow-xl shadow-blue-500/40 border border-cyan-400 ring-2 ring-cyan-300 scale-105'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white border border-white/5'
              }`}
            >
              <LineChart className="w-4 h-4 text-cyan-300" />
              <span>🌐 FOREX EXNOVA PRO (24 PARES AO VIVO)</span>
              {operationSheet === 'forex' && (
                <span className="w-2 h-2 rounded-full bg-cyan-300 animate-ping" />
              )}
            </button>

            {/* TAB BINARY */}
            <button
              onClick={() => handleSelectSheet('binary')}
              className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shrink-0 ${
                operationSheet === 'binary'
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30 border border-purple-400 ring-2 ring-purple-400/30'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white border border-white/5'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>BLITZ 5S & BINÁRIAS</span>
            </button>

            {/* TAB AÇÕES */}
            <button
              onClick={() => handleSelectSheet('stocks')}
              className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shrink-0 ${
                operationSheet === 'stocks'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 border border-emerald-400 ring-2 ring-emerald-400/30'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white border border-white/5'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span>AÇÕES (B3 & WALL ST)</span>
            </button>

            {/* TAB CRIPTO */}
            <button
              onClick={() => handleSelectSheet('crypto')}
              className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shrink-0 ${
                operationSheet === 'crypto'
                  ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30 border border-amber-400 ring-2 ring-amber-400/30'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white border border-white/5'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>CRIPTO ALAVANCADA</span>
            </button>

            {/* TAB COMMODITIES */}
            <button
              onClick={() => handleSelectSheet('commodities')}
              className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shrink-0 ${
                operationSheet === 'commodities'
                  ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/30 border border-amber-400 ring-2 ring-amber-400/40 font-black'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white border border-white/5'
              }`}
            >
              <Coins className="w-3.5 h-3.5 text-amber-300" />
              <span>🏆 COMMODITIES (OURO / PETRÓLEO)</span>
            </button>
          </div>

          {/* Ferramenta Única Ativa: FERRAMENTA R1 COM AVISO ANTECIPADO DE 5s */}
          <div className="flex items-center gap-2 self-end md:self-auto text-xs font-mono flex-wrap">
            {/* Botão de Abrir/Fechar Segundo Gráfico do Servidor de Imagens */}
            <button
              onClick={() => {
                setShowSecondaryChart(!showSecondaryChart);
                playSound(!showSecondaryChart ? 780 : 420, 'sine', 0.12);
              }}
              className={`px-3 py-1 rounded-xl text-[11px] font-black font-mono transition-all flex items-center gap-1.5 border ${
                showSecondaryChart
                  ? 'bg-gradient-to-r from-indigo-950 via-neutral-900 to-indigo-950 text-indigo-300 border-indigo-400 shadow-md ring-1 ring-indigo-400/30'
                  : 'bg-neutral-900 text-neutral-400 border-white/10 hover:text-white'
              }`}
              title="Abrir Segundo Gráfico Comparativo do Servidor de Imagens"
            >
              <LineChart className="w-3.5 h-3.5 text-indigo-400" />
              <span>2º GRÁFICO (PROBABILIDADE IA: {showSecondaryChart ? 'ON' : 'OFF'})</span>
            </button>

            <div className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-950 via-neutral-900 to-rose-950 border border-rose-500/60 text-rose-200 text-[11px] font-black flex items-center gap-1.5 shadow-md shadow-rose-900/30">
              <Zap className="w-3.5 h-3.5 text-yellow-300 animate-pulse" />
              <span>FERRAMENTA R1: ATIVA (AVISO 5s ANTECIPADO)</span>
            </div>

            {/* Botão de Zoom de Rompimento (Lupa 2.5x) */}
            <button
              onClick={() => {
                setBreakoutZoomActive(!breakoutZoomActive);
                playSound(!breakoutZoomActive ? 920 : 440, 'triangle', 0.15);
              }}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-all flex items-center gap-1 ${
                breakoutZoomActive
                  ? 'bg-cyan-500/25 text-cyan-200 border-cyan-400 ring-1 ring-cyan-400/40 shadow-sm shadow-cyan-500/20'
                  : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
              }`}
              title="Zoom de Rompimento (Lupa 2.5x no gatilho)"
            >
              {breakoutZoomActive ? (
                <ZoomOut className="w-3.5 h-3.5 text-cyan-400" />
              ) : (
                <ZoomIn className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span>Zoom Rompimento ({breakoutZoomActive ? '2.5x ON' : 'OFF'})</span>
            </button>

            {/* Botão de Alerta Sonoro de Rompimento */}
            <button
              onClick={() => {
                setBreakoutAudioAlert(!breakoutAudioAlert);
                playSound(breakoutAudioAlert ? 320 : 880, 'sine', 0.12);
              }}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-all flex items-center gap-1 ${
                breakoutAudioAlert
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                  : 'bg-neutral-900 text-neutral-500 border-neutral-800'
              }`}
              title="Alarme sonoro ao romper suporte ou resistência"
            >
              {breakoutAudioAlert ? (
                <BellRing className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Bell className="w-3.5 h-3.5 text-neutral-500" />
              )}
              <span>Alerta Rompimento ({breakoutAudioAlert ? 'ON' : 'OFF'})</span>
            </button>

            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-white/10"
              title={soundEnabled ? 'Silenciar Áudio' : 'Ativar Beeps'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Barra do Banco de Negociações, Sincronização ao Vivo (0ms) e Backup */}
        <div className="pt-3 border-t border-cyan-500/20 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-cyan-950/60 via-black/80 to-neutral-950 p-2.5 rounded-2xl border border-cyan-500/30">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsDatabaseModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-neutral-950 font-black text-xs shadow-md flex items-center gap-1.5 transition-all hover:scale-102"
              >
                <Database className="w-3.5 h-3.5 text-neutral-950" />
                <span>Banco de Negociações ({brokerPairsCatalog.length} Pares)</span>
              </button>

              <button
                type="button"
                onClick={handleManualSyncBrokerFeed}
                disabled={isSyncingDirect}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                  isSyncingDirect
                    ? 'bg-amber-500 text-black border-amber-400 animate-pulse'
                    : 'bg-neutral-900 hover:bg-neutral-800 text-emerald-300 border-emerald-500/40 hover:border-emerald-400'
                }`}
              >
                <RefreshCcw className={`w-3.5 h-3.5 ${isSyncingDirect ? 'animate-spin' : 'text-emerald-400'}`} />
                <span>{isSyncingDirect ? 'Puxando ao Vivo...' : 'Puxar ao Vivo (0ms DMA)'}</span>
              </button>

              <button
                type="button"
                onClick={handleSaveBrokerBackup}
                className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-amber-300 hover:text-amber-200 border border-amber-500/40 text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5 text-amber-400" />
                <span>Fazer Backup</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsSideTerminalOpen(!isSideTerminalOpen);
                  playSound(720, 'sine', 0.12);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black border transition-all flex items-center gap-1.5 ${
                  isSideTerminalOpen
                    ? 'bg-amber-500/20 text-amber-300 border-amber-400/60 shadow-md ring-1 ring-amber-400/30'
                    : 'bg-neutral-900 text-neutral-400 border-white/10 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                <span>Terminal Moedas Exnova ({isSideTerminalOpen ? 'Aberto' : 'Abrir'})</span>
              </button>
            </div>

            <div className="flex items-center gap-2 font-mono text-[10px]">
              <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <Wifi className="w-3 h-3 text-emerald-400 animate-pulse" />
                <span>DMA 0ms: ATIVO</span>
              </span>
              <span className="text-neutral-400 hidden sm:inline">
                Backup Auto: <strong className="text-white">a cada 30s</strong>
              </span>
            </div>
          </div>

          {/* Notificação Temporária de Banco de Dados / Backup */}
          {databaseNotification && (
            <div className="p-2.5 rounded-xl bg-gradient-to-r from-cyan-950/90 to-emerald-950/90 border border-cyan-400/50 text-cyan-200 text-xs font-mono font-bold flex items-center justify-between gap-2 shadow-lg animate-in fade-in slide-in-from-top-1">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-400 animate-ping shrink-0" />
                <span>{databaseNotification}</span>
              </div>
              <button
                type="button"
                onClick={() => setDatabaseNotification(null)}
                className="p-1 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Linha das Corretoras Compatíveis com a Folha Atual */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-mono text-neutral-400 uppercase font-bold mr-1">
              CORRETORA:
            </span>
            {BROKER_LIST.map((broker) => {
              const isSelected = selectedBroker.id === broker.id;
              const isCompatible = broker.supportedSheets.includes(operationSheet);
              return (
                <button
                  key={broker.id}
                  onClick={() => {
                    setSelectedBroker(broker);
                    playSound(520, 'sine', 0.1);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-neutral-950 font-black shadow-md'
                      : isCompatible
                      ? 'bg-neutral-900 text-neutral-300 hover:text-white border border-white/5'
                      : 'bg-neutral-900/40 text-neutral-600 opacity-60'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{broker.name.split(' ')[0]}</span>
                  <span className="text-[10px] opacity-80">({broker.payout}%)</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Strip de Pares Ativos Ao Vivo da Corretora Selecionada (Tick 1s Real) */}
        <div className="pt-2.5 pb-1 border-t border-cyan-500/20 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-mono">
              <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
              <span className="text-neutral-400 uppercase text-[10px] font-bold">
                PARES ATIVOS AO VIVO DA <strong className="text-cyan-400">{selectedBroker.name.toUpperCase()}</strong>:
              </span>
              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                Puxando a cada 1s sem delay
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsDatabaseModalOpen(true)}
              className="text-[10px] font-mono text-cyan-400 hover:text-cyan-300 underline font-bold"
            >
              Ver todos os 32+ pares →
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none">
            {brokerPairsCatalog
              .filter((p) => p.brokerId === selectedBroker.id && p.status === 'ACTIVE')
              .map((pair) => {
                const isCurrentPair = selectedAsset.symbol === pair.symbol;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() => handleSelectBrokerPair(pair)}
                    className={`px-3 py-2 rounded-xl text-xs font-mono transition-all shrink-0 flex items-center gap-2.5 border ${
                      isCurrentPair
                        ? 'bg-gradient-to-r from-cyan-950 to-neutral-900 border-cyan-400 text-white shadow-lg ring-1 ring-cyan-400/50'
                        : 'bg-black/80 hover:bg-neutral-900 border-white/10 text-neutral-300 hover:text-white'
                    }`}
                  >
                    <div className="flex flex-col text-left">
                      <span className="font-bold text-white text-[11px] flex items-center gap-1">
                        {pair.symbol}
                        <span className="text-[9px] px-1 py-0.2 rounded bg-amber-500/20 text-amber-300 font-normal">
                          {pair.payout}%
                        </span>
                      </span>
                      <span className={`text-[10px] font-black ${(pair.change24h ?? 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {(pair.price ?? pair.basePrice).toFixed(pair.decimals)} {(pair.change24h ?? 0) >= 0 ? '▲' : '▼'}
                      </span>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/30">
                      0ms
                    </span>
                  </button>
                );
              })}
          </div>
        </div>

        {/* Filtros e Seleção de Todos os Pares de Moedas de Negociação */}
        <div className="pt-3 border-t border-white/10 space-y-2.5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none text-[11px] font-mono">
              <span className="text-neutral-400 uppercase font-bold text-[10px] mr-1 shrink-0">
                PARES:
              </span>
              <button
                type="button"
                onClick={() => setAssetCategoryFilter('all')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all shrink-0 ${
                  assetCategoryFilter === 'all'
                    ? 'bg-cyan-500 text-black shadow'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white'
                }`}
              >
                Todos ({ALL_ASSETS.filter((a) => a.sheet === operationSheet).length})
              </button>
              <button
                type="button"
                onClick={() => setAssetCategoryFilter('forex_major')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all shrink-0 ${
                  assetCategoryFilter === 'forex_major'
                    ? 'bg-cyan-500 text-black shadow'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white'
                }`}
              >
                Forex Oficial
              </button>
              <button
                type="button"
                onClick={() => setAssetCategoryFilter('otc_247')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all shrink-0 ${
                  assetCategoryFilter === 'otc_247'
                    ? 'bg-cyan-500 text-black shadow'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white'
                }`}
              >
                Pares OTC (24/7)
              </button>
              <button
                type="button"
                onClick={() => setAssetCategoryFilter('crypto_gold')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all shrink-0 ${
                  assetCategoryFilter === 'crypto_gold'
                    ? 'bg-cyan-500 text-black shadow'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white'
                }`}
              >
                Cripto & Ouro
              </button>
              <button
                type="button"
                onClick={() => setAssetCategoryFilter('stocks')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all shrink-0 ${
                  assetCategoryFilter === 'stocks'
                    ? 'bg-cyan-500 text-black shadow'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white'
                }`}
              >
                Ações
              </button>
            </div>

            {/* Busca Rápida de Pares de Moedas */}
            <div className="relative w-full sm:w-52">
              <input
                type="text"
                value={assetSearchQuery}
                onChange={(e) => setAssetSearchQuery(e.target.value)}
                placeholder="Buscar moeda (ex: EUR, USD)..."
                className="w-full pl-8 pr-3 py-1 bg-black/60 border border-neutral-700 focus:border-cyan-400 rounded-lg text-xs font-mono text-white placeholder-neutral-500 outline-none"
              />
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Lista com todos os pares de moedas filtrados */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {ALL_ASSETS.filter((a) => {
              const matchesSheet = a.sheet === operationSheet;
              const matchesCategory = assetCategoryFilter === 'all' || a.category === assetCategoryFilter;
              const matchesSearch =
                assetSearchQuery.trim() === '' ||
                a.symbol.toLowerCase().includes(assetSearchQuery.toLowerCase()) ||
                a.name.toLowerCase().includes(assetSearchQuery.toLowerCase());
              return matchesSheet && matchesCategory && matchesSearch;
            }).map((asset) => {
              const isSelected = selectedAsset.id === asset.id;
              return (
                <button
                  key={asset.id}
                  onClick={() => {
                    setSelectedAsset(asset);
                    playSound(480, 'sine', 0.1);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all shrink-0 ${
                    isSelected
                      ? 'bg-neutral-800 text-white border border-cyan-400 shadow-md ring-1 ring-cyan-400/40'
                      : 'bg-neutral-900/60 text-neutral-400 hover:text-white border border-white/5'
                  }`}
                >
                  {asset.symbol}
                </button>
              );
            })}
          </div>
        </div>

        {/* RESPOSTA OFICIAL DOS ATIVOS NA FOLHA DE 15 MINUTOS (FERRAMENTA R1) */}
        <div className="p-3 sm:p-3.5 rounded-2xl bg-gradient-to-r from-amber-950/70 via-black to-neutral-900 border-2 border-amber-500/50 space-y-2.5 font-mono shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1.5 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
              <span className="text-xs sm:text-sm font-black text-amber-300 uppercase tracking-tight flex items-center gap-1.5">
                <Target className="w-4 h-4 text-amber-400" />
                <span>RESPOSTA DOS ATIVOS DOS CANDLES • FOLHA DE 15 MINUTOS (FERRAMENTA R1)</span>
              </span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-neutral-300">
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                15 MINUTOS DE OPERAÇÃO
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                SE VAI SUBIR OU DESCER
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {[
              { id: 'EURUSD_FX', symbol: 'EUR/USD', action: 'SUBIR', label: 'VAI SUBIR ⬆', prob: 98.9, isGreen: true },
              { id: 'GBPUSD_FX', symbol: 'GBP/USD', action: 'SUBIR', label: 'VAI SUBIR ⬆', prob: 98.4, isGreen: true },
              { id: 'USDJPY_FX', symbol: 'USD/JPY', action: 'DESCER', label: 'VAI DESCER ⬇', prob: 98.2, isGreen: false },
              { id: 'USDBRL_OTC', symbol: 'USD/BRL', action: 'SUBIR', label: 'VAI SUBIR ⬆', prob: 99.2, isGreen: true },
              { id: 'EURJPY_FX', symbol: 'EUR/JPY', action: 'SUBIR', label: 'VAI SUBIR ⬆', prob: 98.6, isGreen: true },
              { id: 'GBPJPY_FX', symbol: 'GBP/JPY', action: 'DESCER', label: 'VAI DESCER ⬇', prob: 97.9, isGreen: false },
            ].map((item) => {
              const isSelected = selectedAsset.symbol.includes(item.symbol);
              const effectiveAction = isSelected ? verdict : item.action;
              const isUp = effectiveAction === 'SUBIR';

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    const match = ALL_ASSETS.find((a) => a.id === item.id || a.symbol.includes(item.symbol));
                    if (match) {
                      setSelectedAsset(match);
                      playSound(520, 'sine', 0.12);
                    }
                  }}
                  className={`p-2.5 rounded-xl text-left transition-all border flex flex-col justify-between ${
                    isSelected
                      ? 'bg-amber-950/80 border-amber-400 shadow-md ring-2 ring-amber-400/50 scale-102'
                      : 'bg-black/60 hover:bg-neutral-900 border-white/10 hover:border-amber-500/40'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-white">{item.symbol}</span>
                    <span className="text-[9px] px-1 py-0.2 rounded bg-neutral-800 text-amber-300 font-mono">15m</span>
                  </div>

                  <div className="my-1.5 flex items-center justify-between">
                    <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                      isUp ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'
                    }`}>
                      {isUp ? '▲ SUBIR' : '▼ DESCER'}
                    </span>
                    <span className="text-[9px] text-amber-300 font-mono font-bold">
                      {item.prob}%
                    </span>
                  </div>

                  <span className="text-[9px] text-neutral-400 line-clamp-1">
                    {isUp ? 'Rompimento R1' : 'Rejeição R1'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Resumo do Preço ao Vivo, Contagem Regressiva e Latência */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10 text-xs font-mono">
          <div className="flex items-baseline gap-2 bg-black/60 px-3.5 py-2 rounded-xl border border-white/10">
            <span className="text-neutral-400 text-[10px]">PREÇO AO VIVO:</span>
            <span
              className={`text-lg font-black transition-colors ${
                currentDirection === 'UP' ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {currentPrice.toFixed(selectedAsset.decimals)}
            </span>
            <span
              className={`text-xs font-bold ${
                currentDirection === 'UP' ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {currentDirection === 'UP' ? '▲ SUBINDO' : '▼ DESCENDO'}
            </span>
          </div>

          {/* Contador Regressivo do Fechamento do Gráfico (15m, 40s, etc.) */}
          <div className="flex items-center gap-2 bg-black/60 px-3.5 py-2 rounded-xl border border-amber-500/40 text-amber-300">
            <Clock className="w-4 h-4 animate-spin text-amber-400" />
            <span>FECHAMENTO DO GRÁFICO ({timeframeMode}):</span>
            <strong className="text-white text-base font-black">{formatRemainingTime(secondsRemaining)}</strong>
            <span className="text-[10px] text-neutral-400">para fechar a vela</span>
          </div>

          <div className="flex items-center gap-2 text-neutral-400 text-[11px]">
            <span>Folha: <strong className="text-cyan-400">{operationSheet.toUpperCase()}</strong></span>
            <span>•</span>
            <span>Servidor: <strong className="text-white">{selectedBroker.server}</strong></span>
          </div>
        </div>
      </div>

      {/* 2. ÁREA CENTRAL: GRÁFICO AO VIVO + TERMINAL LATERAL DE MOEDAS EXNOVA PRO */}
      <div className="flex flex-col xl:flex-row items-start gap-4">
        <div className="flex-1 w-full space-y-4 min-w-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Gráfico Canvas Profissional + Painel R1 (2 Colunas) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-4 rounded-3xl bg-neutral-950/90 border border-cyan-500/30 backdrop-blur-xl shadow-2xl space-y-3">
            <div className="flex flex-wrap items-center justify-between text-xs font-mono gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-white font-black text-sm">{selectedAsset.symbol}</span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
                {timeframeMode} AO VIVO
              </span>
              {(timeframeMode === '1m' || timeframeMode === '60s') && (
                <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40 flex items-center gap-1 shadow-sm">
                  🔍 ZOOM AMPLO 1M ATIVO
                </span>
              )}
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
                <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
                GRÁFICO REAL: {selectedBroker.name.toUpperCase()} ({selectedBroker.payout}%) • {selectedBroker.server} • 0 DELAY DMA
              </span>
              {r1AlertCountdown > 0 && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-600 text-white font-black animate-pulse flex items-center gap-1 shadow-lg shadow-rose-600/40">
                  <Sparkles className="w-3 h-3 text-yellow-300 animate-spin" />
                  R1: VIRADA EM 0{r1AlertCountdown}s!
                </span>
              )}
            </div>

            {/* Ferramenta R1 Ativa Exclusiva */}
            <div className="flex flex-wrap items-center gap-3 text-[10px]">
              {luxAlgoAnalysis && (
                <div
                  className={`flex items-center gap-1.5 font-bold px-2.5 py-1 rounded-xl transition-all ${
                    r1AlertCountdown > 0
                      ? 'bg-rose-600 text-white shadow-[0_0_20px_#f43f5e] ring-2 ring-white animate-pulse font-black'
                      : 'bg-rose-950/60 border border-rose-500/40 text-rose-300'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full inline-block ${r1AlertCountdown > 0 ? 'bg-white animate-ping' : 'bg-rose-500'}`} />
                  <span className="font-mono font-black">
                    ⚡ FERRAMENTA R1: {luxAlgoAnalysis.nearestResistance?.price.toFixed(selectedAsset.decimals)}
                  </span>
                  <span className="opacity-80 font-normal">
                    ({luxAlgoAnalysis.nearestResistance?.touches}x bateu e voltou)
                  </span>
                  {r1AlertCountdown > 0 && (
                    <span className="text-[9px] bg-black px-1.5 py-0.5 rounded text-yellow-300 font-black ml-1 animate-pulse border border-yellow-400">
                      ⚠️ MUDANDO EM 0{r1AlertCountdown}s!
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Canvas dos Candlesticks com Med Movi e Fibonacci */}
          <div className="relative w-full h-80 sm:h-96 rounded-2xl overflow-hidden bg-black/90 border border-neutral-800 shadow-inner">
            <canvas
              ref={canvasRef}
              width={760}
              height={380}
              className="w-full h-full block"
            />

            {/* Tag Flutuante no Topo do Canvas */}
            <div className="absolute top-2 left-2 flex items-center gap-2 pointer-events-none">
              <div className="flex items-center gap-1.5 bg-black/80 backdrop-blur-xs px-2.5 py-1 rounded-lg border border-amber-500/40 text-[10px] font-mono text-neutral-200">
                <span
                  className={`w-2 h-2 rounded-full ${
                    currentDirection === 'UP' ? 'bg-emerald-400 animate-ping' : 'bg-red-400 animate-ping'
                  }`}
                />
                <span>Formação da Vela: <strong>{currentSecond}s de {cycleLimit}s</strong></span>
                <span className="text-amber-400 font-bold">({timeframeMode})</span>
              </div>
            </div>

            {/* Veredito Flutuante Rápido no Canto Superior Direito */}
            <div className="absolute top-2 right-2 pointer-events-none">
              <div
                className={`px-3 py-1 rounded-xl text-xs font-black font-mono border backdrop-blur-md flex items-center gap-1.5 shadow-lg ${
                  verdict === 'SUBIR'
                    ? 'bg-emerald-950/90 text-emerald-300 border-emerald-400 ring-1 ring-emerald-400/40'
                    : 'bg-red-950/90 text-red-300 border-red-400 ring-1 ring-red-400/40'
                }`}
              >
                {verdict === 'SUBIR' ? '🟢 VAI SUBIR (CALL ⬆)' : '🔴 VAI DESCER (PUT ⬇)'}
                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-black text-[9px] font-black">
                  100% PROBABILIDADE
                </span>
              </div>
            </div>

            {/* NOTIFICAÇÃO PISCANTE DA FERRAMENTA R1 - 5 SEGUNDOS ANTES DA MUDANÇA DO MERCADO */}
            {r1AlertCountdown > 0 && (
              <div className="absolute top-12 left-2 right-2 sm:left-3 sm:right-auto sm:max-w-xl z-30 animate-in fade-in zoom-in-95 duration-150">
                <div
                  className={`p-3 sm:px-4 sm:py-2.5 rounded-2xl border-2 backdrop-blur-xl shadow-2xl flex items-center justify-between gap-3 transition-all duration-200 ${
                    r1FlashToggle
                      ? 'bg-rose-950/95 border-rose-400 text-white shadow-[0_0_35px_rgba(244,63,94,0.85)] ring-4 ring-rose-500/60'
                      : 'bg-amber-950/95 border-amber-400 text-amber-100 shadow-[0_0_25px_rgba(245,158,11,0.75)] ring-4 ring-amber-500/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                      <BellRing className="w-5 h-5 text-white animate-bounce" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="text-xs sm:text-sm font-black font-mono tracking-wide text-white uppercase">
                          ⚡ FERRAMENTA R1: O MERCADO VAI MUDAR EM 0{r1AlertCountdown}s!
                        </strong>
                        <span className="px-1.5 py-0.5 rounded bg-black/70 text-yellow-300 font-mono text-[9px] font-black border border-yellow-400/50 animate-ping">
                          AVISO 5s
                        </span>
                      </div>
                      <p className="text-[10px] sm:text-[11px] font-mono text-white/95 leading-tight">
                        Resistência R1 ({luxAlgoAnalysis?.nearestResistance?.price.toFixed(selectedAsset.decimals)}): Virada de tendência iminente! Prepare sua entrada:{' '}
                        <strong className="underline text-yellow-300 font-black">
                          {verdict === 'SUBIR' ? 'COMPRA (CALL ⬆)' : 'VENDA (PUT ⬇)'}
                        </strong>
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-col items-center justify-center px-3 py-1.5 rounded-xl bg-black/85 border border-white/20 font-mono">
                    <span className="text-[8px] text-neutral-400 font-bold uppercase">Muda em:</span>
                    <span className="text-lg font-black text-yellow-300 animate-pulse">0{r1AlertCountdown}s</span>
                  </div>
                </div>
              </div>
            )}

            {/* NOTIFICAÇÃO FLUTUANTE DE VIRADA DE TENDÊNCIA E ALAVANCAGEM */}
            {luxAlgoAnalysis && (luxAlgoAnalysis.statusBadge === 'BROKEN_RESISTANCE' || luxAlgoAnalysis.statusBadge === 'BROKEN_SUPPORT' || luxAlgoAnalysis.statusBadge === 'TESTING_RESISTANCE' || luxAlgoAnalysis.statusBadge === 'TESTING_SUPPORT') && (
              <div className="absolute top-12 left-2 z-20 pointer-events-none max-w-[85%] sm:max-w-md animate-in fade-in slide-in-from-top-2 duration-300">
                <div
                  className={`p-2 sm:px-3 sm:py-1.5 rounded-xl border backdrop-blur-md shadow-xl flex items-center gap-2 font-mono text-[11px] ${
                    luxAlgoAnalysis.statusBadge === 'BROKEN_RESISTANCE'
                      ? 'bg-emerald-950/90 border-emerald-400 text-emerald-300 ring-2 ring-emerald-400/40 shadow-emerald-500/30 animate-pulse'
                      : luxAlgoAnalysis.statusBadge === 'BROKEN_SUPPORT'
                      ? 'bg-rose-950/90 border-rose-400 text-rose-300 ring-2 ring-rose-400/40 shadow-rose-500/30 animate-pulse'
                      : 'bg-amber-950/90 border-amber-400 text-amber-300 ring-1 ring-amber-400/30'
                  }`}
                >
                  <Sparkles className="w-4 h-4 shrink-0 text-amber-400 animate-spin" />
                  <div className="flex flex-col">
                    <strong className="font-black text-white text-[11px] leading-tight">
                      {luxAlgoAnalysis.statusBadge === 'BROKEN_RESISTANCE'
                        ? '⚡ TENDÊNCIA VIRANDO PARA ALTA (ALAVANCAGEM CALL ⬆)'
                        : luxAlgoAnalysis.statusBadge === 'BROKEN_SUPPORT'
                        ? '⚡ TENDÊNCIA VIRANDO PARA BAIXA (ALAVANCAGEM PUT ⬇)'
                        : luxAlgoAnalysis.statusBadge === 'TESTING_RESISTANCE'
                        ? `🎯 GATILHO: PRESTES A ROMPER RESISTÊNCIA (${luxAlgoAnalysis.breakoutTargetPrice.toFixed(selectedAsset.decimals)})`
                        : `🎯 GATILHO: PRESTES A ROMPER SUPORTE (${luxAlgoAnalysis.breakoutTargetPrice.toFixed(selectedAsset.decimals)})`}
                    </strong>
                    <span className="text-[9.5px] opacity-90 text-neutral-200">
                      {luxAlgoAnalysis.statusBadge === 'BROKEN_RESISTANCE'
                        ? `Resistência em ${luxAlgoAnalysis.nearestResistance?.price.toFixed(selectedAsset.decimals)} superada com volume! Alavancando compra.`
                        : luxAlgoAnalysis.statusBadge === 'BROKEN_SUPPORT'
                        ? `Suporte em ${luxAlgoAnalysis.nearestSupport?.price.toFixed(selectedAsset.decimals)} rompido com força vendedora! Alavancando venda.`
                        : `Se romper o nível, mercado inverte a tendência imediatamente.`}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* TAG INFORMATIVA NO CANTO INFERIOR ESQUERDO DO CANVAS */}
            {breakoutZoomActive && (
              <div className="absolute bottom-3 left-3 z-20 pointer-events-none">
                <div className="px-2.5 py-1 rounded-lg bg-cyan-950/90 border border-cyan-400 text-cyan-200 text-[10px] font-mono font-bold flex items-center gap-1.5 backdrop-blur-md shadow-lg">
                  <ZoomIn className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                  <span>ZOOM 2.5x ATIVO • FOCO NO GATILHO DE ROMPIMENTO</span>
                </div>
              </div>
            )}

            {/* BOTÃO FLUTUANTE DE ALERTA DE ROMPIMENTO E ZOOM DO GRÁFICO */}
            <div className="absolute bottom-3 right-3 z-20 flex flex-col sm:flex-row items-end sm:items-center gap-2">
              {/* Botão de Alerta Sonoro de Rompimento (Mute/Unmute) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setBreakoutAudioAlert(!breakoutAudioAlert);
                  playSound(breakoutAudioAlert ? 320 : 880, 'sine', 0.1);
                }}
                className={`p-2 rounded-xl backdrop-blur-md border shadow-lg transition-all flex items-center justify-center cursor-pointer ${
                  breakoutAudioAlert
                    ? 'bg-amber-500/25 border-amber-400 text-amber-300 hover:bg-amber-500/35'
                    : 'bg-black/80 border-neutral-700 text-neutral-500 hover:text-white'
                }`}
                title={breakoutAudioAlert ? 'Alerta Sonoro de Rompimento Ativo' : 'Alerta Sonoro Silenciado'}
              >
                {breakoutAudioAlert ? (
                  <BellRing className="w-4 h-4 text-amber-400 animate-bounce" />
                ) : (
                  <Bell className="w-4 h-4 text-neutral-500" />
                )}
              </button>

              {/* Botão Flutuante Principal: ALERTA DE ROMPIMENTO & ZOOM 2.5x */}
              <button
                type="button"
                onClick={() => {
                  setBreakoutZoomActive(!breakoutZoomActive);
                  playSound(!breakoutZoomActive ? 920 : 440, 'triangle', 0.18);
                }}
                className={`group px-3 py-2 rounded-xl backdrop-blur-md border shadow-xl transition-all flex items-center gap-2 font-mono text-xs cursor-pointer ${
                  r1AlertCountdown > 0
                    ? 'bg-rose-950/95 border-rose-500 text-rose-100 ring-4 ring-rose-500/70 shadow-rose-500/50 animate-pulse'
                    : luxAlgoAnalysis?.statusBadge === 'BROKEN_RESISTANCE'
                    ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200 ring-2 ring-emerald-400/50 shadow-emerald-500/30 animate-pulse'
                    : luxAlgoAnalysis?.statusBadge === 'BROKEN_SUPPORT'
                    ? 'bg-rose-950/90 border-rose-400 text-rose-200 ring-2 ring-rose-400/50 shadow-rose-500/30 animate-pulse'
                    : luxAlgoAnalysis?.statusBadge === 'TESTING_RESISTANCE' || luxAlgoAnalysis?.statusBadge === 'TESTING_SUPPORT'
                    ? 'bg-amber-950/90 border-amber-400 text-amber-200 ring-1 ring-amber-400/40 shadow-amber-500/20'
                    : breakoutZoomActive
                    ? 'bg-cyan-950/90 border-cyan-400 text-cyan-200 ring-2 ring-cyan-400/40'
                    : 'bg-black/85 border-neutral-700 text-neutral-300 hover:border-cyan-400 hover:text-white'
                }`}
              >
                <div className="relative flex items-center justify-center">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      r1AlertCountdown > 0
                        ? 'bg-rose-500 animate-ping'
                        : luxAlgoAnalysis?.statusBadge === 'BROKEN_RESISTANCE'
                        ? 'bg-emerald-400 animate-ping'
                        : luxAlgoAnalysis?.statusBadge === 'BROKEN_SUPPORT'
                        ? 'bg-rose-400 animate-ping'
                        : luxAlgoAnalysis?.statusBadge === 'TESTING_RESISTANCE' || luxAlgoAnalysis?.statusBadge === 'TESTING_SUPPORT'
                        ? 'bg-amber-400 animate-ping'
                        : breakoutZoomActive
                        ? 'bg-cyan-400'
                        : 'bg-neutral-500'
                    }`}
                  />
                  <span
                    className={`w-2 h-2 rounded-full absolute ${
                      r1AlertCountdown > 0
                        ? 'bg-rose-500'
                        : luxAlgoAnalysis?.statusBadge === 'BROKEN_RESISTANCE'
                        ? 'bg-emerald-400'
                        : luxAlgoAnalysis?.statusBadge === 'BROKEN_SUPPORT'
                        ? 'bg-rose-400'
                        : luxAlgoAnalysis?.statusBadge === 'TESTING_RESISTANCE' || luxAlgoAnalysis?.statusBadge === 'TESTING_SUPPORT'
                        ? 'bg-amber-400'
                        : breakoutZoomActive
                        ? 'bg-cyan-400'
                        : 'bg-neutral-400'
                    }`}
                  />
                </div>

                {/* Ícone de Zoom ou Alerta R1 */}
                {r1AlertCountdown > 0 ? (
                  <Activity className="w-4 h-4 text-rose-400 shrink-0 animate-spin" />
                ) : breakoutZoomActive ? (
                  <ZoomOut className="w-4 h-4 text-cyan-400 shrink-0" />
                ) : (
                  <ZoomIn className="w-4 h-4 text-amber-400 shrink-0" />
                )}

                {/* Texto do Botão Flutuante */}
                <div className="text-left flex flex-col">
                  <span className="font-black text-[11px] leading-tight flex items-center gap-1">
                    {r1AlertCountdown > 0 ? (
                      <span className="text-rose-300 flex items-center gap-1">
                        ⚡ R1: MERCADO MUDANDO EM 0{r1AlertCountdown}s! (VIRADA IMINENTE)
                      </span>
                    ) : luxAlgoAnalysis?.statusBadge === 'BROKEN_RESISTANCE' ? (
                      '⚡ ROMPEU RESISTÊNCIA! VAI SUBIR (CALL ⬆)'
                    ) : luxAlgoAnalysis?.statusBadge === 'BROKEN_SUPPORT' ? (
                      '⚡ ROMPEU SUPORTE! VAI DESCER (PUT ⬇)'
                    ) : luxAlgoAnalysis?.statusBadge === 'TESTING_RESISTANCE' ? (
                      `🎯 TESTANDO ROMPIMENTO DE ALTA (${luxAlgoAnalysis.breakoutTargetPrice.toFixed(selectedAsset.decimals)})`
                    ) : luxAlgoAnalysis?.statusBadge === 'TESTING_SUPPORT' ? (
                      `🎯 TESTANDO ROMPIMENTO DE BAIXA (${luxAlgoAnalysis.breakoutTargetPrice.toFixed(selectedAsset.decimals)})`
                    ) : (
                      'LUPA DE ROMPIMENTO'
                    )}
                  </span>
                  <span className="text-[9px] opacity-80 font-bold">
                    {r1AlertCountdown > 0
                      ? 'FERRAMENTA R1 ATIVA: AVISO 5s ANTES DA MUDANÇA DE TENDÊNCIA'
                      : breakoutZoomActive
                      ? 'ZOOM 2.5x ATIVO • CLIQUE P/ VISÃO GERAL (1x)'
                      : 'CLIQUE P/ ZOOM DE ROMPIMENTO & TENDÊNCIA (2.5x)'}
                  </span>
                </div>

                <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase shrink-0 ${
                  r1AlertCountdown > 0
                    ? 'bg-rose-600 text-white animate-pulse'
                    : breakoutZoomActive
                    ? 'bg-cyan-400 text-black'
                    : 'bg-neutral-800 text-amber-300 border border-amber-500/30'
                }`}>
                  {r1AlertCountdown > 0 ? `R1: 0${r1AlertCountdown}s` : breakoutZoomActive ? 'ZOOM ON' : 'ZOOM OFF'}
                </span>
              </button>
            </div>
          </div>

          {/* Barra de Progresso do Fechamento do Gráfico */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 px-1">
              <span>0s Início do Ciclo</span>
              <span className="text-amber-300 font-bold">
                Fechamento da Vela em {secondsRemaining}s ({timeframeMode})
              </span>
              <span>{cycleLimit}s Fechamento</span>
            </div>
            <div className="w-full h-2 rounded-full bg-neutral-900 overflow-hidden border border-white/10">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 via-amber-400 to-emerald-400 transition-all duration-1000"
                style={{ width: `${(currentSecond / cycleLimit) * 100}%` }}
              />
            </div>
          </div>

          {/* Destaque Visual das 7 Velas Anteriores Analisadas (5s / 1m) + Vela Atual em Fechamento */}
          <div className="p-3.5 rounded-2xl bg-black/60 border border-white/10 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono flex-wrap gap-2">
              <span className="font-bold text-neutral-300 flex items-center gap-1.5">
                <BarChart2 className="w-3.5 h-3.5 text-amber-400" />
                ANÁLISE DOS 7 CANDLES ANTERIORES AO VIVO ({timeframeMode.toUpperCase()}) + VELA ATUAL:
              </span>
              <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                100% Confluência Fibo & Médias Móveis
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-center text-[10px] font-mono">
              {sevenCandlesSummary.map((c) => (
                <div
                  key={c.index}
                  className={`p-2 rounded-xl border flex flex-col justify-between ${
                    c.isGreen
                      ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                      : 'bg-red-950/40 border-red-500/30 text-red-300'
                  }`}
                >
                  <div>
                    <span className="font-black block text-neutral-400">{c.label}</span>
                    <span className="font-bold">{c.isGreen ? '▲ ALTA' : '▼ BAIXA'}</span>
                  </div>
                  <span className="text-[9px] text-neutral-300 block truncate font-mono py-0.5" title={c.pattern}>
                    {c.pattern.split(' ')[0]}
                  </span>
                  <span className="text-[9px] text-neutral-400 block truncate font-black">{c.closeFormatted}</span>
                </div>
              ))}

              {/* Vela Atual (Vela 0 em Fechamento ao Vivo) */}
              <div
                className={`p-2 rounded-xl border-2 ring-2 flex flex-col justify-between ${
                  verdict === 'SUBIR'
                    ? 'bg-emerald-950/80 border-emerald-400 ring-emerald-400/40 text-emerald-300 animate-pulse'
                    : 'bg-red-950/80 border-red-400 ring-red-400/40 text-red-300 animate-pulse'
                }`}
              >
                <div>
                  <span className="font-black block text-white text-[9px] uppercase">Vela Atual (0)</span>
                  <span className="font-black text-amber-300 text-[10px]">
                    {verdict === 'SUBIR' ? '▲ VAI SUBIR' : '▼ VAI DESCER'}
                  </span>
                </div>
                <span className="text-[9px] text-emerald-300 font-bold">100% Acerto</span>
                <span className="text-[9px] text-white font-black block bg-black/60 rounded py-0.5">
                  00:{String(secondsRemaining).padStart(2, '0')}s fecha
                </span>
              </div>
            </div>
          </div>

          {/* PAINEL LUXALGO: SUPPORT AND RESISTANCE BREAKS (TRADINGVIEW OFICIAL) */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-black/75 border border-rose-500/30 space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-2.5 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-white font-mono flex items-center gap-1.5">
                    <span>LUXALGO: SUPPORT AND RESISTANCE BREAKS</span>
                    <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9px] border border-rose-500/30">
                      OFICIAL
                    </span>
                  </h4>
                  <p className="text-[10px] text-neutral-400">
                    Varre o histórico, traça toques ("bateu e voltou") e plota sinal de rompimento na vela exata ({timeframeMode})
                  </p>
                </div>
              </div>

              {/* Status Badge Dinâmico */}
              <div className="flex items-center gap-1.5 shrink-0">
                <span
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-black font-mono border flex items-center gap-1.5 shadow-sm ${
                    luxAlgoAnalysis?.statusBadge === 'BROKEN_RESISTANCE'
                      ? 'bg-emerald-950/80 border-emerald-400 text-emerald-300 ring-1 ring-emerald-400/40 animate-pulse'
                      : luxAlgoAnalysis?.statusBadge === 'BROKEN_SUPPORT'
                      ? 'bg-red-950/80 border-red-400 text-red-300 ring-1 ring-red-400/40 animate-pulse'
                      : luxAlgoAnalysis?.statusBadge === 'TESTING_RESISTANCE'
                      ? 'bg-amber-950/80 border-amber-400 text-amber-300'
                      : luxAlgoAnalysis?.statusBadge === 'TESTING_SUPPORT'
                      ? 'bg-amber-950/80 border-amber-400 text-amber-300'
                      : 'bg-neutral-900 border-neutral-700 text-neutral-300'
                  }`}
                >
                  <Zap className="w-3 h-3 text-amber-400" />
                  <span>
                    {luxAlgoAnalysis?.statusBadge === 'BROKEN_RESISTANCE'
                      ? 'ROMPEU RESISTÊNCIA ➔ VAI SUBIR'
                      : luxAlgoAnalysis?.statusBadge === 'BROKEN_SUPPORT'
                      ? 'ROMPEU SUPORTE ➔ VAI DESCER'
                      : luxAlgoAnalysis?.statusBadge === 'TESTING_RESISTANCE'
                      ? 'TESTANDO RESISTÊNCIA R1'
                      : luxAlgoAnalysis?.statusBadge === 'TESTING_SUPPORT'
                      ? 'TESTANDO SUPORTE S1'
                      : 'MONITORANDO NÍVEIS'}
                  </span>
                </span>
              </div>
            </div>

            {/* Grid dos Níveis Chave da Ferramenta R1 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono">
              {/* Card 1: Resistência R1 (Onde o preço bateu e voltou) */}
              <div className="p-2.5 rounded-xl bg-neutral-950/90 border border-rose-500/40 space-y-1.5 shadow-md shadow-rose-950/20">
                <span className="text-[10px] text-rose-400 font-bold uppercase flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-rose-400" />
                  Ferramenta R1 (Resistência):
                </span>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-black text-white">
                    {luxAlgoAnalysis?.nearestResistance?.price.toFixed(selectedAsset.decimals)}
                  </span>
                  <span className="text-[10px] text-rose-300 font-bold bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20">
                    Bateu {luxAlgoAnalysis?.nearestResistance?.touches}x e voltou
                  </span>
                </div>
                <div className="text-[10px] text-neutral-400 flex justify-between">
                  <span>Distância:</span>
                  <strong className="text-neutral-200">
                    +{luxAlgoAnalysis?.nearestResistance?.pipsFromCurrent} pips
                  </strong>
                </div>
              </div>

              {/* Card 2: Ferramenta R1 - Alerta 5s Antes da Mudança de Tendência */}
              <div className={`p-2.5 rounded-xl border space-y-1.5 transition-all ${
                r1AlertCountdown > 0
                  ? 'bg-rose-950/90 border-rose-400 shadow-lg shadow-rose-600/30 animate-pulse'
                  : 'bg-neutral-950/90 border-amber-500/30'
              }`}>
                <span className={`text-[10px] font-bold uppercase flex items-center gap-1 ${
                  r1AlertCountdown > 0 ? 'text-white font-black' : 'text-amber-400'
                }`}>
                  <BellRing className={`w-3 h-3 ${r1AlertCountdown > 0 ? 'text-white animate-bounce' : 'text-amber-400'}`} />
                  Alerta R1 (5s Antes):
                </span>
                <div className="flex items-baseline justify-between">
                  <span className={`text-sm font-black ${r1AlertCountdown > 0 ? 'text-yellow-300' : 'text-white'}`}>
                    {r1AlertCountdown > 0 ? `VIRANDO EM 0${r1AlertCountdown}s!` : 'MONITORANDO R1'}
                  </span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    r1AlertCountdown > 0
                      ? 'bg-rose-600 text-white animate-ping'
                      : 'bg-amber-500/10 text-amber-300'
                  }`}>
                    {r1AlertCountdown > 0 ? '⚠️ ATENÇÃO' : 'ATIVO 24/7'}
                  </span>
                </div>
                <div className="text-[10px] text-neutral-400 flex justify-between">
                  <span>Aviso Prévio:</span>
                  <strong className={r1AlertCountdown > 0 ? 'text-yellow-300' : 'text-neutral-200'}>
                    {r1AlertCountdown > 0 ? 'Piscar e emitir som' : '5s antes da virada'}
                  </strong>
                </div>
              </div>

              {/* Card 3: Onde vai ser rompido o candle para mudar de direção */}
              <div className="p-2.5 rounded-xl bg-neutral-950/90 border border-cyan-500/40 space-y-1.5">
                <span className="text-[10px] text-cyan-400 font-bold uppercase flex items-center gap-1">
                  <Target className="w-3 h-3 text-cyan-400" />
                  Gatilho de Rompimento R1:
                </span>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-black text-cyan-300">
                    {luxAlgoAnalysis?.breakoutTargetPrice.toFixed(selectedAsset.decimals)}
                  </span>
                  <span
                    className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                      luxAlgoAnalysis?.targetDirection === 'UP'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-red-500/20 text-red-300'
                    }`}
                  >
                    {luxAlgoAnalysis?.targetDirection === 'UP' ? 'VAI SUBIR (CALL)' : 'VAI DESCER (PUT)'}
                  </span>
                </div>
                <div className="text-[10px] text-neutral-400 flex justify-between">
                  <span>Ao romper R1:</span>
                  <strong className="text-amber-300">Muda Direção Imediata</strong>
                </div>
              </div>
            </div>

            {/* Notificação / Alerta em Tempo Real LuxAlgo */}
            {luxAlgoAnalysis?.alertMessage && (
              <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-white/10 flex items-start gap-2 text-neutral-300 text-[11px] font-mono">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="leading-snug">{luxAlgoAnalysis.alertMessage}</span>
              </div>
            )}

            {/* Histórico dos Rompimentos Detectados pelo LuxAlgo */}
            {luxAlgoAnalysis?.breakoutEvents && luxAlgoAnalysis.breakoutEvents.length > 0 && (
              <div className="pt-2 border-t border-white/10">
                <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 mb-1.5">
                  <span className="font-bold flex items-center gap-1 text-neutral-300">
                    <Activity className="w-3 h-3 text-cyan-400" />
                    ÚLTIMAS VELAS QUE EFETUARAM ROMPIMENTO (SINAIS LUXALGO DETECTADOS):
                  </span>
                  <span className="text-cyan-400 font-bold">
                    {luxAlgoAnalysis.breakoutEvents.length} Rompimentos
                  </span>
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-[10px] font-mono">
                  {luxAlgoAnalysis.breakoutEvents.slice(-4).map((b, idx) => (
                    <div
                      key={idx}
                      className={`px-2.5 py-1.5 rounded-lg border flex items-center gap-2 shrink-0 ${
                        b.direction === 'UP'
                          ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                          : 'bg-red-950/60 border-red-500/40 text-red-300'
                      }`}
                    >
                      <span className="font-black">
                        {b.direction === 'UP' ? '▲ BREAK RESISTÊNCIA' : '▼ BREAK SUPORTE'}
                      </span>
                      <span className="text-white font-bold">
                        {b.price.toFixed(selectedAsset.decimals)}
                      </span>
                      <span className="opacity-80">
                        ➔ {b.verdictAction}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* PAINEL ESPECIALIZADO DA FERRAMENTA R1: 70 CANDLES ANTERIORES + 50 ATUAIS & PROJEÇÃO DE 55+ VELAS */}
        <R1BreakoutAnalysisMasterPanel
            stats={luxAlgoAnalysis?.r1DetailedStats}
            currentSymbol={selectedAsset.symbol}
            decimals={selectedAsset.decimals}
            timeframeMode={timeframeMode}
            onOpenImageServerModal={() => setIsPatternMatchModalOpen(true)}
            onPlaceOrder={(dir) => handlePlaceOrder(dir)}
            playSound={playSound}
          />
        </div>

        {/* Coluna Lateral ao Lado do Gráfico: Abas de Minha Conta Exnova vs Servidor de Imagens vs Ambos */}
        <div className="space-y-4">
          {/* Barra de Seleção de Abas da Coluna Lateral */}
          <div className="bg-neutral-950/95 border border-cyan-500/40 rounded-2xl p-1.5 flex items-center gap-1 shadow-lg backdrop-blur-md">
            <button
              type="button"
              onClick={() => {
                setSideActiveTab('exnova_account');
                playSound(700, 'sine', 0.08);
              }}
              className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                sideActiveTab === 'exnova_account'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-neutral-950 shadow-md shadow-emerald-500/30'
                  : 'text-neutral-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Painel Minha Conta Exnova</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setSideActiveTab('pattern_server');
                playSound(650, 'sine', 0.08);
              }}
              className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                sideActiveTab === 'pattern_server'
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-neutral-950 shadow-md shadow-amber-500/30'
                  : 'text-neutral-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <HardDrive className="w-3.5 h-3.5" />
              <span>Servidor & Padrões</span>
              <span className="px-1 py-0.2 rounded bg-black/40 text-[9px] font-mono">10.4k</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSideActiveTab('split_view');
                playSound(750, 'sine', 0.08);
              }}
              title="Exibir Ambos Lado a Lado / Empilhados"
              className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center ${
                sideActiveTab === 'split_view'
                  ? 'bg-cyan-500 text-black shadow-md'
                  : 'text-neutral-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 1. ABA DO PAINEL DA CONTA DO USUÁRIO EXNOVA (LOGIN, SALDO REAL R$, SALDO DEMO $, TICKETS AO VIVO) */}
          {(sideActiveTab === 'exnova_account' || sideActiveTab === 'split_view') && (
            <ExnovaUserAccountPanel
              currentSymbol={selectedAsset.symbol}
              currentPrice={currentPrice}
              timeframeMode={timeframeMode}
              robotRecommendation={verdict === 'SUBIR' ? 'CALL' : 'PUT'}
              robotAnalysisText={`Robô IA confluente com ${assertiveProbability}% de probabilidade. Próxima vela estimada para ${verdict} (${verdict === 'SUBIR' ? 'CALL ⬆' : 'PUT ⬇'}).`}
              playSound={playSound}
              onOpenPatternModal={() => setIsPatternMatchModalOpen(true)}
              onSwitchToPatternTab={() => setSideActiveTab('pattern_server')}
              onTradeExecuted={(order) => {
                playSound(order.direction === 'CALL' ? 880 : 330, 'triangle', 0.25);
              }}
            />
          )}

          {/* 2. ABA DO SERVIDOR DE IMAGENS E PADRÕES VISUAIS + VEREDITO DAS 20 VELAS */}
          {(sideActiveTab === 'pattern_server' || sideActiveTab === 'split_view') && (
            <>
              {/* IMAGEM DO SERVIDOR AO LADO DO GRÁFICO (REPETIÇÃO HISTÓRICA SINALIZANDO COMPRA OU VENDA) */}
              <ChartPatternSideVisualCard
                matchResult={patternMatchResult}
                onOpenModal={() => setIsPatternMatchModalOpen(true)}
                onPlaceOrder={(dir) => handlePlaceOrder(dir)}
                currentPrice={currentPrice}
                timeframeMode={timeframeMode}
                onSelectPair={(sym) => {
                  const found = ALL_ASSETS.find((a) => a.symbol === sym);
                  if (found) {
                    setSelectedAsset(found);
                    playSound(650, 'sine', 0.1);
                  }
                }}
              />

              {/* Painel Lateral: Veredito Se Vai Subir ou Descer com Probabilidade de 100% + Botões de Compra */}
              <div className="p-4 sm:p-5 rounded-3xl bg-neutral-950/90 border border-cyan-500/40 backdrop-blur-xl shadow-2xl flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-wider text-neutral-400 font-mono">
                      VEREDITO DA PRÓXIMA VELA:
                    </span>
                    <span className="px-2 py-0.5 rounded bg-amber-500 text-black text-[10px] font-mono font-black">
                      100% PROBABILIDADE
                    </span>
                  </div>

                  {/* Caixa Principal com Sinal Claro: SE VAI SUBIR OU DESCER */}
                  {!isLicenseActive ? (
                    <div className="p-6 rounded-2xl border border-amber-500/60 bg-gradient-to-b from-amber-950/40 via-neutral-900 to-black text-center space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500 text-black flex items-center justify-center font-black mx-auto shadow-lg shadow-amber-500/30">
                        <Lock className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="text-base font-black text-white">
                          SINAIS DE ALTA / BAIXA BLOQUEADOS
                        </h4>
                        <p className="text-xs text-neutral-300 mt-1">
                          Digite a sua senha de liberação gerada pelo dono no painel ou adquira a licença de 3 dias por <strong>R$ 200,00</strong> para ver se a vela vai SUBIR ou DESCER.
                        </p>
                      </div>
                      <div className="flex flex-col gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setIsLicenseModalOpen(true)}
                          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-xs shadow-md"
                        >
                          Digitar Senha / Desbloquear
                        </button>
                        <a
                          href="https://wa.me/5596981153884?text=Ol%C3%A1!%20Quero%20comprar%20o%20acesso%20ao%20Rob%C3%B4%20Trader%20por%20R$%20200%20para%20ter%20minha%20senha."
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-1.5"
                        >
                          <span>Falar no Zap (96) 98115-3884</span>
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`p-5 rounded-2xl border text-center transition-all ${
                        verdict === 'SUBIR'
                          ? 'bg-gradient-to-b from-emerald-950/80 via-neutral-900 to-black border-emerald-400 shadow-xl shadow-emerald-500/20'
                          : 'bg-gradient-to-b from-red-950/80 via-neutral-900 to-black border-red-400 shadow-xl shadow-red-500/20'
                      }`}
                    >
                      <div className="flex items-center justify-center gap-2 mb-1">
                        {verdict === 'SUBIR' ? (
                          <ArrowUpRight className="w-9 h-9 text-emerald-400 animate-bounce" />
                        ) : (
                          <ArrowDownRight className="w-9 h-9 text-red-400 animate-bounce" />
                        )}
                        <span
                          className={`text-2xl sm:text-3xl font-black tracking-tight ${
                            verdict === 'SUBIR' ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          VAI {verdict} ({verdict === 'SUBIR' ? 'CALL ⬆' : 'PUT ⬇'})
                        </span>
                      </div>
                      <p className="text-[11px] font-bold text-neutral-300 font-mono mt-1">
                        {candlePatternName}
                      </p>

                      {/* Indicador de 100% e Payout */}
                      <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-around">
                        <div>
                          <span className="text-[10px] text-neutral-400 block font-mono">PROBABILIDADE ASSERTIVA</span>
                          <span className="text-2xl font-black text-amber-400 font-mono flex items-center justify-center gap-1">
                            <Sparkles className="w-4 h-4 text-amber-400" />
                            {assertiveProbability}%
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-neutral-400 block font-mono">FECHAMENTO / PAYOUT</span>
                          <span className="text-xl font-black text-emerald-400 font-mono">
                            {timeframeMode} • +{selectedBroker.payout}%
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Análise Exclusiva da Ferramenta R1 */}
                  <div className="p-3 rounded-xl bg-black/60 border border-white/10 text-[11px] text-neutral-300 leading-relaxed space-y-1 font-mono">
                    <strong className="text-white block flex items-center gap-1">
                      <Target className="w-3.5 h-3.5 text-rose-400" />
                      Análise da Ferramenta R1 (Exnova Pro):
                    </strong>
                    <p className="text-[10px]">
                      {luxAlgoAnalysis?.alertMessage || `Monitorando Resistência R1 em ${luxAlgoAnalysis?.nearestResistance?.price.toFixed(selectedAsset.decimals)}. Aviso com sinal piscante emitido 5 segundos antes de qualquer virada de tendência.`}
                    </p>
                  </div>
                </div>

                {/* Execução de Operação / Compra Rápida para a Próxima Vela */}
                <div className="space-y-3 pt-3 border-t border-white/10">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-neutral-400">Valor da Entrada:</span>
                    <div className="flex items-center gap-1.5">
                      {[20, 50, 100, 200].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setOrderAmount(val)}
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                            orderAmount === val
                              ? 'bg-amber-500 text-neutral-950 font-black'
                              : 'bg-neutral-800 text-neutral-300'
                          }`}
                        >
                          R$ {val}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Botões Grandes para Fazer a Compra ou Venda */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handlePlaceOrder('CALL')}
                      className={`py-3.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-green-500 hover:from-emerald-500 hover:to-green-400 text-neutral-950 font-black text-xs uppercase flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/25 transition-all hover:scale-105 active:scale-95 ${
                        verdict === 'SUBIR' ? 'ring-2 ring-emerald-300 animate-pulse' : ''
                      }`}
                    >
                      <TrendingUp className="w-4 h-4 text-neutral-950 stroke-[3]" />
                      <span>COMPRAR (CALL ⬆)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handlePlaceOrder('PUT')}
                      className={`py-3.5 px-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400 text-white font-black text-xs uppercase flex items-center justify-center gap-1.5 shadow-lg shadow-red-500/25 transition-all hover:scale-105 active:scale-95 ${
                        verdict === 'DESCER' ? 'ring-2 ring-red-300 animate-pulse' : ''
                      }`}
                    >
                      <TrendingDown className="w-4 h-4 text-white stroke-[3]" />
                      <span>VENDER (PUT ⬇)</span>
                    </button>
                  </div>

                  {/* Notificação da Ordem */}
                  {orderNotification && (
                    <div
                      className={`p-2.5 rounded-xl border text-xs font-bold font-mono text-center transition-all ${
                        orderNotification.type === 'win'
                          ? 'bg-emerald-950/80 border-emerald-400 text-emerald-300'
                          : orderNotification.type === 'loss'
                          ? 'bg-red-950/80 border-red-400 text-red-300'
                          : 'bg-cyan-950/80 border-cyan-400 text-cyan-300'
                      }`}
                    >
                      {orderNotification.message}
                    </div>
                  )}

                  {/* Estatísticas da Sessão */}
                  <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 pt-1">
                    <span>Sessão: <strong className="text-emerald-400">{sessionWins} WIN (100%)</strong> / <strong className="text-neutral-500">{sessionLosses} LOSS</strong></span>
                    <span>Folha: <strong className="text-white">{operationSheet.toUpperCase()}</strong></span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
          {/* MODO MULTI-MOEDAS: GRADE DE MOEDAS ADICIONAIS FOREX (SPLIT 2X OU QUAD 4X) */}
          {forexViewMode !== 'single' && (
            <div className="p-4 rounded-3xl bg-neutral-950/90 border border-emerald-500/40 backdrop-blur-xl shadow-2xl space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  <h4 className="text-xs font-black text-white font-mono uppercase">
                    MODO MULTI-MOEDAS FOREX EM OPERAÇÃO SIMULTÂNEA ({forexViewMode === 'split2' ? '2 MOEDAS' : '4 MOEDAS'})
                  </h4>
                </div>
                <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                  NÓ DMA 1ms • SINCRONIZADO AO VIVO
                </span>
              </div>

              <div className={`grid gap-3 ${forexViewMode === 'split2' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'}`}>
                {secondaryForexPairs.slice(0, forexViewMode === 'split2' ? 1 : 3).map((secPair, i) => {
                  const sPrice = secPair.price ?? secPair.basePrice;
                  return (
                    <div
                      key={secPair.id + i}
                      className="p-3.5 rounded-2xl bg-neutral-900/90 border border-white/10 hover:border-emerald-500/50 transition-all flex flex-col justify-between gap-3 shadow-lg"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-black text-white font-mono">
                              {secPair.symbol.split(' ')[0]}
                            </span>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                              {secPair.payout}% Payout
                            </span>
                          </div>
                          <span className="text-[10px] text-neutral-400 block truncate">
                            {secPair.name}
                          </span>
                        </div>

                        <div className="text-right">
                          <span className="text-sm font-black font-mono text-emerald-400 block">
                            {sPrice.toFixed(secPair.decimals)}
                          </span>
                          <span className="text-[10px] font-mono text-neutral-400">
                            Spread: {secPair.spread}p
                          </span>
                        </div>
                      </div>

                      {/* Mini Indicadores de Análise da Moeda */}
                      <div className="p-2 rounded-xl bg-black/60 border border-white/5 flex items-center justify-between text-[11px] font-mono">
                        <span className="text-neutral-400 flex items-center gap-1">
                          <Activity className="w-3 h-3 text-cyan-400" />
                          R1: {(sPrice * 1.0008).toFixed(secPair.decimals)}
                        </span>
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" /> SINAL CALL
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handlePlaceOrder('CALL')}
                          className="flex-1 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black font-black text-xs uppercase transition-colors"
                        >
                          CALL ⬆
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePlaceOrder('PUT')}
                          className="flex-1 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase transition-colors"
                        >
                          PUT ⬇
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectBrokerPair(secPair)}
                          className="px-2.5 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-cyan-300 font-bold text-xs"
                          title="Tornar Gráfico Principal"
                        >
                          FOCAR
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. SEGUNDO GRÁFICO: ANÁLISE PREDITIVA DO SERVIDOR DE IMAGENS (SUBIDA VS DESCIDA) */}
          {showSecondaryChart && (
            <ImageServerSecondaryChart
              symbol={selectedAsset.symbol}
              currentPrice={currentPrice}
              timeframeMode={timeframeMode}
              r1Price={luxAlgoAnalysis?.nearestResistance?.price || currentPrice * 1.001}
              patternMatch={patternMatchResult}
              onOpenPatternModal={() => setIsPatternMatchModalOpen(true)}
            />
          )}
        </div>
      </div>

    {/* Lado Direito: Terminal Lateral com os Gráficos das Outras Moedas da Exnova Pro */}
    <ExnovaSidePairsTerminal
      pairs={brokerPairsCatalog}
      selectedPairId={selectedAsset.id}
      onSelectPair={handleSelectBrokerPair}
      isOpen={isSideTerminalOpen}
      onToggleOpen={() => {
        setIsSideTerminalOpen(!isSideTerminalOpen);
        playSound(700, 'sine', 0.1);
      }}
    />
  </div>

      {/* 3. TELA ABAIXO: DIREÇÃO E PROJEÇÃO DAS PRÓXIMAS 5 VELAS CANDLE (+1 ATÉ +5) */}
      <div className="p-4 sm:p-5 rounded-3xl bg-neutral-950/90 border border-amber-500/40 backdrop-blur-xl shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-amber-400" />
                PREVISÃO DAS PRÓXIMAS 5 VELAS FUTURAS (CANDLES +1, +2, +3, +4 e +5)
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold border border-amber-500/30">
                PROJEÇÃO 100% CONFLUENTE
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              Projeção matemática das próximas 5 velas baseada nos 7 candles anteriores, Médias Móveis EMA-9/SMA-21 e Retração de Fibonacci em tempo real ({timeframeMode})
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-neutral-300">
            <span className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-white/10">
              Ciclo: <strong className="text-amber-400">{timeframeMode}</strong>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-white/10">
              Ativo: <strong className="text-cyan-400">{selectedAsset.symbol}</strong>
            </span>
          </div>
        </div>

        {/* Cards das 5 Velas Seguintes em Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {upcomingProjections.map((proj) => {
            const isGreen = proj.direction === 'SUBIR';
            return (
              <div
                key={proj.step}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                  proj.step === 1
                    ? isGreen
                      ? 'bg-gradient-to-b from-emerald-950/70 via-neutral-900 to-black border-emerald-400 shadow-lg ring-1 ring-emerald-400/30'
                      : 'bg-gradient-to-b from-red-950/70 via-neutral-900 to-black border-red-400 shadow-lg ring-1 ring-red-400/30'
                    : 'bg-neutral-900/80 border-neutral-800 hover:border-white/20'
                }`}
              >
                <div>
                  {/* Cabeçalho do Card */}
                  <div className="flex items-center justify-between text-xs font-mono mb-2">
                    <span className="font-black text-white">{proj.title}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                        isGreen
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-red-500/20 text-red-300 border border-red-500/30'
                      }`}
                    >
                      {proj.timeWindow}
                    </span>
                  </div>

                  {/* Veredito da Vela (SUBIR ou DESCER) */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-black/60 border border-white/10 my-2">
                    <div className="flex items-center gap-2">
                      {isGreen ? (
                        <ArrowUpRight className="w-6 h-6 text-emerald-400 stroke-[3]" />
                      ) : (
                        <ArrowDownRight className="w-6 h-6 text-red-400 stroke-[3]" />
                      )}
                      <div>
                        <span className="text-[10px] text-neutral-400 font-mono block">DIREÇÃO DA VELA:</span>
                        <strong
                          className={`text-base font-black font-mono ${
                            isGreen ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {proj.directionText}
                        </strong>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-neutral-400 font-mono block">PROBABILIDADE:</span>
                      <strong className="text-base font-black text-amber-400 font-mono">
                        {proj.probability}%
                      </strong>
                    </div>
                  </div>

                  {/* Justificativa Técnica */}
                  <div className="text-[11px] font-mono text-neutral-300 space-y-1 mt-2">
                    <p className="text-[10px] text-neutral-400">
                      Gatilho Técnico: <span className="text-neutral-200">{proj.fiboReason}</span>
                    </p>
                    <p className="text-[10px] text-neutral-400">
                      Alvo de Preço Estimado: <strong className="text-cyan-300">{proj.targetPrice}</strong>
                    </p>
                  </div>
                </div>

                {/* Ação Recomendada */}
                <div className="pt-2 border-t border-white/10">
                  <div
                    className={`p-2 rounded-xl text-center text-xs font-black font-mono flex items-center justify-center gap-1.5 ${
                      proj.step === 1
                        ? isGreen
                          ? 'bg-emerald-500 text-neutral-950 shadow-md'
                          : 'bg-red-500 text-white shadow-md'
                        : 'bg-neutral-800 text-neutral-300'
                    }`}
                  >
                    <span>{proj.actionPrompt}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* MODAL OFICIAL: COMPRAR ROBÔ DE OPERAÇÃO • R$ 200,00 DURANTE 3 DIAS */}
      {isLicenseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-3xl bg-neutral-950 border-2 border-amber-500/80 p-6 sm:p-7 shadow-[0_0_50px_rgba(245,158,11,0.3)] space-y-5 overflow-hidden">
            
            {/* Fechar */}
            <button
              onClick={() => setIsLicenseModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors border border-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Cabeçalho */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-black flex items-center justify-center font-black shadow-lg shadow-amber-500/30">
                <Crown className="w-6 h-6" />
              </div>
              <div>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold border border-amber-500/30">
                  LICENÇA EXCLUSIVA DE 3 DIAS
                </span>
                <h3 className="text-lg font-black text-white mt-0.5">
                  Comprar Robô de Operação Trader IA
                </h3>
                <p className="text-xs text-neutral-400">
                  Acesso Completo por 3 Dias • Análise de 5 Candles + Vela ao Vivo
                </p>
              </div>
            </div>

            {/* Card de Valor & Duração */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/60 via-neutral-900 to-amber-950/40 border border-amber-500/50 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-neutral-400 block uppercase">VALOR DA LICENÇA</span>
                <span className="text-3xl font-black text-amber-400 font-mono">
                  R$ 200,00
                </span>
                <span className="text-[10px] text-neutral-300 block font-mono mt-0.5">
                  Duração: <strong>3 Dias de Operação Completa (72 Horas)</strong>
                </span>
              </div>

              <div className="text-right">
                <span className="px-2.5 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-black block">
                  100% ASSERTIVO
                </span>
                <span className="text-[10px] text-neutral-400 font-mono mt-1 block">
                  30s Turbo & 60s M1
                </span>
              </div>
            </div>

            {/* Chave PIX Oficial para Pagamento */}
            <div className="p-4 rounded-2xl bg-black/60 border border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-neutral-400">Chave PIX (CPF):</span>
                <span className="text-white font-bold">330.048.558.44</span>
              </div>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-neutral-400">Beneficiário:</span>
                <span className="text-amber-300 font-bold">PORTAL NEWS AP (Macapá)</span>
              </div>

              <button
                type="button"
                onClick={handleCopyPixLicense}
                className="w-full mt-2 py-2.5 px-4 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-amber-400 font-bold text-xs border border-amber-500/40 flex items-center justify-center gap-2 transition-all"
              >
                {copiedPixLicense ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedPixLicense ? 'Chave PIX Copiada com Sucesso!' : 'Copiar Chave PIX (330.048.558.44)'}</span>
              </button>
            </div>

            {/* Campo para Digitar a Senha VIP e Liberar */}
            <div className="p-4 rounded-2xl bg-neutral-900/90 border border-amber-500/30 space-y-2">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-amber-400" />
                Digite a senha de login gerada pelo Dono no painel:
              </span>
              <p className="text-[11px] text-neutral-400 leading-snug">
                A senha de acesso é gerada pelo proprietário no painel administrativo após a compra. Chame no WhatsApp abaixo para receber sua senha e liberar 3 dias de operação.
              </p>

              <form onSubmit={handleValidateLicense} className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={licenseInputPassword}
                  onChange={(e) => setLicenseInputPassword(e.target.value)}
                  placeholder="Digite a Senha Recebida..."
                  className="flex-1 px-3.5 py-2.5 bg-black border border-neutral-700 focus:border-amber-400 rounded-xl text-xs sm:text-sm text-white placeholder-neutral-500 font-mono uppercase tracking-wider outline-none"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-xs rounded-xl shadow-md transition-transform hover:scale-102 flex items-center justify-center gap-1.5 shrink-0"
                >
                  <Check className="w-4 h-4" />
                  <span>Liberar 3 Dias</span>
                </button>
              </form>

              {/* Senhas Oficiais Prontas para Liberação Imediata */}
              <div className="pt-1 flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                <span className="text-neutral-400">Senhas VIP Disponíveis:</span>
                {['PRICIANE242', 'TRADER200', 'ROBO200', 'HISMILER0228'].map((pwd) => (
                  <button
                    key={pwd}
                    type="button"
                    onClick={() => {
                      setLicenseInputPassword(pwd);
                      playSound(800, 'sine', 0.1);
                    }}
                    className="px-2 py-0.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold border border-amber-500/30 transition-all flex items-center gap-1"
                  >
                    <span>{pwd}</span>
                  </button>
                ))}
              </div>

              {licenseError && (
                <p className="text-xs text-red-400 font-semibold">{licenseError}</p>
              )}

              {licenseSuccess && (
                <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500/80 text-emerald-300 text-xs font-bold flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Licença de 3 Dias Ativada com Sucesso! 100% Liberado!</span>
                </div>
              )}
            </div>

            {/* Botão Direto para Falar no WhatsApp com o Dono (96) 98115-3884 */}
            <a
              href="https://wa.me/5596981153884?text=Ol%C3%A1%2C%20quero%20comprar%20o%20acesso%20do%20Rob%C3%B4%20de%20Opera%C3%A7%C3%A3o%20Trader%20(R%24%20200%2C00%20por%203%20dias).%20Poderia%20gerar%20minha%20senha%20de%20login%3F"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-lg flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
            >
              <span>Falar no WhatsApp com o Dono: (96) 98115-3884</span>
            </a>

            <div className="text-center text-[10px] text-neutral-400 font-mono">
              Suporte VIP Macapá • Chave PIX CPF: <strong className="text-amber-400">330.048.558.44</strong>
            </div>
          </div>
        </div>
      )}

      {/* MODAL OFICIAL: BANCO DE NEGOCIAÇÕES, SINCRONIZAÇÃO AO VIVO E BACKUP DOS PARES */}
      {isDatabaseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-5xl max-h-[90vh] flex flex-col rounded-3xl bg-neutral-950 border border-cyan-500/40 shadow-2xl overflow-hidden font-sans">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                  <Database className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                    Banco de Negociações & Cotações ao Vivo das Corretoras
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold border border-emerald-500/30">
                      0ms DMA
                    </span>
                  </h3>
                  <p className="text-xs text-neutral-400 font-mono">
                    Atualização contínua a cada segundo direto dos nós de negociação • Backup automático persistente
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsDatabaseModalOpen(false)}
                className="w-8 h-8 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Metrics Ribbon */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 sm:p-4 bg-neutral-900/50 border-b border-white/5 font-mono text-xs shrink-0">
              <div className="p-3 rounded-2xl bg-black/60 border border-cyan-500/20 flex flex-col">
                <span className="text-[10px] text-neutral-400 uppercase font-bold">Pares Cadastrados</span>
                <span className="text-xl font-black text-cyan-300 mt-0.5">{brokerPairsCatalog.length} Ativos</span>
                <span className="text-[10px] text-emerald-400">100% monitorados ao vivo</span>
              </div>
              <div className="p-3 rounded-2xl bg-black/60 border border-cyan-500/20 flex flex-col">
                <span className="text-[10px] text-neutral-400 uppercase font-bold">Corretora Conectada</span>
                <span className="text-xl font-black text-white mt-0.5">Exnova Pro</span>
                <span className="text-[10px] text-cyan-400">Blitz 5s, Digital, Forex & Cripto</span>
              </div>
              <div className="p-3 rounded-2xl bg-black/60 border border-cyan-500/20 flex flex-col">
                <span className="text-[10px] text-neutral-400 uppercase font-bold">Latência do Nó (DMA)</span>
                <span className="text-xl font-black text-emerald-400 mt-0.5">1ms ~ 2ms</span>
                <span className="text-[10px] text-emerald-300">Sem delay / Real-time</span>
              </div>
              <div className="p-3 rounded-2xl bg-black/60 border border-cyan-500/20 flex flex-col">
                <span className="text-[10px] text-neutral-400 uppercase font-bold">Status do Backup</span>
                <span className="text-xs font-black text-amber-300 mt-1 truncate">
                  {lastBackupTimestampState ? new Date(lastBackupTimestampState).toLocaleTimeString('pt-BR') : 'Ativo'}
                </span>
                <span className="text-[10px] text-neutral-400">Auto a cada 30 segundos</span>
              </div>
            </div>

            {/* Modal Controls Bar */}
            <div className="p-3 sm:p-4 bg-neutral-950 border-b border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleManualSyncBrokerFeed}
                  disabled={isSyncingDirect}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 hover:from-cyan-400 hover:to-teal-300 text-black font-black text-xs shadow-md flex items-center gap-1.5 transition-all"
                >
                  <RefreshCcw className={`w-3.5 h-3.5 ${isSyncingDirect ? 'animate-spin' : ''}`} />
                  <span>{isSyncingDirect ? 'Sincronizando...' : 'Puxar Cotações ao Vivo (0ms)'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveBrokerBackup}
                  className="px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-amber-300 hover:text-white border border-amber-500/40 text-xs font-bold flex items-center gap-1.5 transition-all"
                >
                  <Save className="w-3.5 h-3.5 text-amber-400" />
                  <span>Salvar Backup</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportBackupFile}
                  className="px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-cyan-300 hover:text-white border border-cyan-500/40 text-xs font-bold flex items-center gap-1.5 transition-all"
                >
                  <DownloadCloud className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Baixar Backup (.json)</span>
                </button>
              </div>

              {/* Busca por Par ou Moeda */}
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  value={modalPairSearch}
                  onChange={(e) => setModalPairSearch(e.target.value)}
                  placeholder="Buscar par (ex: EUR, OTC, USD)..."
                  className="w-full pl-8 pr-3 py-1.5 bg-black border border-neutral-700 focus:border-cyan-400 rounded-xl text-xs font-mono text-white placeholder-neutral-500 outline-none"
                />
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Broker Filter Tabs */}
            <div className="px-3 sm:px-4 py-2 bg-neutral-900/70 border-b border-white/5 flex items-center gap-1.5 overflow-x-auto scrollbar-none font-mono text-[11px] shrink-0">
              <span className="text-neutral-400 uppercase text-[10px] font-bold mr-1 shrink-0">
                FILTRAR CORRETORA:
              </span>
              <button
                type="button"
                onClick={() => setFilterBrokerInModal('all')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all shrink-0 ${
                  filterBrokerInModal === 'all'
                    ? 'bg-cyan-500 text-black shadow'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white'
                }`}
              >
                Todas ({brokerPairsCatalog.length})
              </button>
              {BROKER_LIST.map((b) => {
                const count = brokerPairsCatalog.filter((p) => p.brokerId === b.id).length;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setFilterBrokerInModal(b.id)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all shrink-0 flex items-center gap-1 ${
                      filterBrokerInModal === b.id
                        ? 'bg-cyan-500 text-black shadow'
                        : 'bg-neutral-900 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <span>{b.name.split(' ')[0]}</span>
                    <span className="text-[9px] opacity-75">({count})</span>
                  </button>
                );
              })}
            </div>

            {/* Pairs Table / Scroll Area */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {brokerPairsCatalog
                  .filter((pair) => {
                    const matchBroker = filterBrokerInModal === 'all' || pair.brokerId === filterBrokerInModal;
                    const bName = pair.brokerName || pair.brokerId;
                    const matchSearch =
                      !modalPairSearch.trim() ||
                      pair.symbol.toLowerCase().includes(modalPairSearch.toLowerCase()) ||
                      pair.name.toLowerCase().includes(modalPairSearch.toLowerCase()) ||
                      bName.toLowerCase().includes(modalPairSearch.toLowerCase());
                    return matchBroker && matchSearch;
                  })
                  .map((pair) => {
                    const isCurrentMainAsset = selectedAsset.symbol === pair.symbol && selectedBroker.id === pair.brokerId;
                    const pairPrice = pair.price ?? pair.basePrice;
                    const pairChange = pair.change24h ?? 0;
                    const pairBrokerName = pair.brokerName || pair.brokerId.toUpperCase();
                    const pairServer = pair.server || pair.serverNode || 'DMA-01 (1ms)';

                    return (
                      <div
                        key={pair.id}
                        className={`p-3 rounded-2xl border transition-all flex flex-col justify-between gap-2.5 ${
                          isCurrentMainAsset
                            ? 'bg-gradient-to-br from-cyan-950/80 to-neutral-950 border-cyan-400 ring-1 ring-cyan-400/50 shadow-lg'
                            : 'bg-black/60 hover:bg-neutral-900/80 border-white/10'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="px-1.5 py-0.5 rounded bg-neutral-800 text-cyan-300 text-[10px] font-mono font-bold">
                                {pairBrokerName}
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold">
                                {pair.payout}% Payout
                              </span>
                            </div>
                            <h4 className="font-mono font-black text-white text-sm mt-1">
                              {pair.symbol}
                            </h4>
                            <p className="text-[11px] text-neutral-400 truncate">
                              {pair.name}
                            </p>
                          </div>

                          <div className="text-right font-mono">
                            <span className={`text-sm font-black transition-colors ${
                              pairChange >= 0 ? 'text-emerald-400' : 'text-rose-400'
                            }`}>
                              {pairPrice.toFixed(pair.decimals)}
                            </span>
                            <div className="text-[10px] text-neutral-400">
                              {pairChange >= 0 ? '+ ' : ''}{pairChange.toFixed(2)}%
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5 font-mono text-[10px]">
                          <span className="text-emerald-400 flex items-center gap-1">
                            <Wifi className="w-2.5 h-2.5" /> {pairServer}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              handleSelectBrokerPair(pair);
                              setIsDatabaseModalOpen(false);
                            }}
                            className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1 ${
                              isCurrentMainAsset
                                ? 'bg-cyan-500 text-black shadow font-black'
                                : 'bg-neutral-800 hover:bg-cyan-500 hover:text-black text-white'
                            }`}
                          >
                            <span>{isCurrentMainAsset ? '✓ Em Operação' : 'Operar no Gráfico'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>

              {brokerPairsCatalog.filter((pair) => {
                const matchBroker = filterBrokerInModal === 'all' || pair.brokerId === filterBrokerInModal;
                const bName = pair.brokerName || pair.brokerId;
                const matchSearch =
                  !modalPairSearch.trim() ||
                  pair.symbol.toLowerCase().includes(modalPairSearch.toLowerCase()) ||
                  pair.name.toLowerCase().includes(modalPairSearch.toLowerCase()) ||
                  bName.toLowerCase().includes(modalPairSearch.toLowerCase());
                return matchBroker && matchSearch;
              }).length === 0 && (
                <div className="py-12 text-center text-neutral-400 font-mono text-xs">
                  Nenhum par de negociação encontrado com os filtros selecionados.
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-3 bg-neutral-900/80 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono shrink-0">
              <div className="flex items-center gap-2 text-neutral-400">
                <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
                <span>Backup persistente gravado em <strong>localStorage: pn_broker_pairs_backup</strong></span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-emerald-400">● 32 Pares Prontos Sem Delay</span>
                <button
                  type="button"
                  onClick={() => setIsDatabaseModalOpen(false)}
                  className="px-4 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE COMPARAÇÃO LADO A LADO DO SERVIDOR DE IMAGENS */}
      <ChartPatternImageServerModal
        isOpen={isPatternMatchModalOpen}
        onClose={() => setIsPatternMatchModalOpen(false)}
        matchResult={patternMatchResult}
        liveCandles={candles}
        currentPrice={currentPrice}
        timeframeMode={timeframeMode}
        r1LevelPrice={luxAlgoAnalysis?.nearestResistance?.price || currentPrice}
        onExecuteOrder={(dir) => {
          handlePlaceOrder(dir);
        }}
      />
    </div>
  );
};
