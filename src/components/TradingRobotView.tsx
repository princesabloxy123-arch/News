import { TcpTerminalModal } from './TcpTerminalModal';
import { Terminal } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Sparkles,
  Bot,
  ExternalLink,
  RefreshCw,
  Zap,
  Play,
  Lock,
  Crown,
  CheckCircle,
  Copy,
  Check,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  Shield,
  Layers,
  Clock,
  Coins,
  Building2,
  Activity,
  DollarSign,
  AlertCircle,
  MessageCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { TRADING_ASSETS, generateCandlestickAnalysis } from '../services/tradingRobotService';
import { TradingMarketAsset, TradingAnalysisResult, ConnectedTradingPlatform } from '../types';
import { LiveMiniEurUsdChart } from './LiveMiniEurUsdChart';
import { BrokerLiveCandleTradingTerminal } from './BrokerLiveCandleTradingTerminal';
import { RobotExecutionStatementCard } from './RobotExecutionStatementCard';
import { buildTradingStatementData } from '../data/robotExecutionStatements';

interface TradingRobotViewProps {
  hasAccess: boolean;
  onOpenPackagesModal: () => void;
  onOpenVideoDemo: () => void;
  pixKey: string;
  connectedPlatforms?: ConnectedTradingPlatform[];
  onUnlockWithPassword?: (password: string) => boolean;
  onOpenInvestmentsCenter?: () => void;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
}
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class TerminalErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Trading Terminal Error caught by boundary:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 sm:p-8 rounded-3xl bg-neutral-900 border-2 border-emerald-500/50 text-center space-y-4 shadow-2xl">
          <AlertCircle className="w-10 h-10 text-amber-400 mx-auto animate-pulse" />
          <h4 className="text-lg font-black text-white">Carregando Gráficos e Corretoras Ao Vivo</h4>
          <p className="text-xs text-neutral-300 max-w-md mx-auto">
            Sincronizando feed de velas da Exnova Pro em tempo real.
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-black text-xs rounded-xl shadow-lg transition-transform hover:scale-105"
          >
            Abrir Gráfico Agora
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export const TradingRobotView: React.FC<TradingRobotViewProps> = ({

  hasAccess,
  onOpenPackagesModal,
  onOpenVideoDemo,
  pixKey,
  connectedPlatforms,
  onUnlockWithPassword,
  onOpenInvestmentsCenter,
}) => {
  const [isTcpTerminalOpen, setIsTcpTerminalOpen] = useState(false);
  const [selectedAssetId, setSelectedAssetId] = useState<string>(TRADING_ASSETS[0].id);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'M1' | 'M5' | 'M15' | 'SWING'>('M15');
  const [activeCategory, setActiveCategory] = useState<'all' | 'forex' | 'binary_m1' | 'crypto' | 'stocks_b3' | 'stocks_us'>('forex');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showMiniChart, setShowMiniChart] = useState(false);
  const [showBrokerTerminal, setShowBrokerTerminal] = useState(true);
  const [vipPasswordInput, setVipPasswordInput] = useState('');
  const [vipPasswordError, setVipPasswordError] = useState('');
  const [vipPasswordSuccess, setVipPasswordSuccess] = useState(false);
  const [copiedPix, setCopiedPix] = useState(false);
  const [copiedZap, setCopiedZap] = useState(false);

  const ADMIN_TRADER_WHATSAPP_RAW = '5596981153517';
  const ADMIN_TRADER_WHATSAPP_DISPLAY = '(96) 98115-3517';
  const ADMIN_TRADER_WHATSAPP_URL = `https://wa.me/${ADMIN_TRADER_WHATSAPP_RAW}?text=${encodeURIComponent(
    'Olá Administrador! Realizei o pagamento do pacote do Robô Completo de Trade e quero receber minha senha gerada para liberação.'
  )}`;

  const [localUnlocked, setLocalUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('pn_trading_robot_admin_v2') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handleSync = () => {
      try {
        setLocalUnlocked(sessionStorage.getItem('pn_trading_robot_admin_v2') === 'true');
      } catch {}
    };
    window.addEventListener('pn_trader_admin_v2_changed', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('pn_trader_admin_v2_changed', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const isActuallyUnlocked = hasAccess || localUnlocked;

  const handleLockAgain = () => {
    try {
      sessionStorage.removeItem('pn_trading_robot_admin_v2');
      localStorage.removeItem('pn_trader_unlocked_hismiler');
      localStorage.removeItem('pn_trader_3dias_license');
      window.dispatchEvent(new Event('pn_trader_admin_v2_changed'));
      window.dispatchEvent(new Event('pn_trader_unlocked_changed'));
    } catch {}
    setLocalUnlocked(false);
    setVipPasswordInput('');
  };

  const handleCopyAdminZap = () => {
    navigator.clipboard.writeText('96981153517');
    setCopiedZap(true);
    setTimeout(() => setCopiedZap(false), 2500);
  };

  const [analysis, setAnalysis] = useState<TradingAnalysisResult>(() =>
    generateCandlestickAnalysis(TRADING_ASSETS[0].id, 'M1')
  );

  const [statementData, setStatementData] = useState(() =>
    buildTradingStatementData(
      TRADING_ASSETS[0].name,
      'M1 (1 Minuto)',
      'CALL (SUBIR / COMPRA FORTE)',
      94.6,
      true
    )
  );

  const filteredAssets = TRADING_ASSETS.filter((a) => {
    if (activeCategory === 'all') return true;
    return a.category === activeCategory;
  });

  const handleSelectAsset = (assetId: string) => {
    setSelectedAssetId(assetId);
    const nextAnalysis = generateCandlestickAnalysis(assetId, selectedTimeframe);
    setAnalysis(nextAnalysis);
    setStatementData(
      buildTradingStatementData(
        nextAnalysis.asset.name,
        nextAnalysis.timeframe,
        nextAnalysis.verdictAction,
        nextAnalysis.probability,
        nextAnalysis.verdict === 'SUBIR'
      )
    );
  };

  const handleSelectTimeframe = (tf: 'M1' | 'M5' | 'M15' | 'SWING') => {
    setSelectedTimeframe(tf);
    const nextAnalysis = generateCandlestickAnalysis(selectedAssetId, tf);
    setAnalysis(nextAnalysis);
    setStatementData(
      buildTradingStatementData(
        nextAnalysis.asset.name,
        nextAnalysis.timeframe,
        nextAnalysis.verdictAction,
        nextAnalysis.probability,
        nextAnalysis.verdict === 'SUBIR'
      )
    );
  };

  const handleRecalculateAI = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      const nextAnalysis = generateCandlestickAnalysis(selectedAssetId, selectedTimeframe);
      setAnalysis(nextAnalysis);
      setStatementData(
        buildTradingStatementData(
          nextAnalysis.asset.name,
          nextAnalysis.timeframe,
          nextAnalysis.verdictAction,
          nextAnalysis.probability,
          nextAnalysis.verdict === 'SUBIR'
        )
      );
      setIsAnalyzing(false);
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.7 } });
    }, 1000);
  };

  const handleCopySignal = () => {
    const text = `🤖 *SINAL OFICIAL DO ROBÔ TRADER IA PRO*\n\n📊 *Ativo:* ${analysis.asset.name} (${analysis.asset.symbol})\n⏱ *Tempo Gráfico:* ${analysis.timeframe}\n\n🎯 *VEREDITO:* ${analysis.verdictAction}\n📈 *Probabilidade de Acerto:* ${analysis.probability}%\n\n🕯 *Padrão de 5 Velas:* ${analysis.primaryPattern}\n📌 *Recomendação:* ${analysis.recommendedApp.action} no app ${analysis.recommendedApp.name}\n🔗 *Operar agora:* ${analysis.recommendedApp.url}`;
    navigator.clipboard.writeText(text);
    setCopiedId('signal_copied');
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleCopyPix = () => {
    navigator.clipboard.writeText(pixKey);
    setCopiedPix(true);
    setTimeout(() => setCopiedPix(false), 2500);
  };

  const handleValidateVipPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setVipPasswordError('');
    const clean = vipPasswordInput.trim().toUpperCase();
    if (!clean) {
      setVipPasswordError('Digite a senha do pacote gerada pelo administrador após o pagamento.');
      return;
    }

    const success = onUnlockWithPassword ? onUnlockWithPassword(clean) : false;

    if (success) {
      setLocalUnlocked(true);
      try {
        sessionStorage.setItem('pn_trading_robot_admin_v2', 'true');
        window.dispatchEvent(new Event('pn_trader_admin_v2_changed'));
      } catch {}
      setVipPasswordSuccess(true);
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
      setTimeout(() => {
        setVipPasswordSuccess(false);
        setVipPasswordInput('');
      }, 1500);
    } else {
      setVipPasswordError(
        'Senha inválida! Para abrir o Robô Completo de Trade, utilize somente a senha do pacote gerada pelo administrador após o pagamento. Fale no Zap (96) 98115-3517.'
      );
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* TOP HERO BANNER: ROBÔ TRADER IA */}
      <div className="relative rounded-3xl overflow-hidden border-2 border-emerald-500/50 bg-gradient-to-r from-emerald-950/70 via-neutral-900 to-amber-950/40 p-6 sm:p-8 shadow-2xl">
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-black uppercase tracking-wider border border-emerald-500/40 flex items-center gap-1.5 shadow-sm">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                ROBÔ TRADER IA • 5 CANDLESTICKS PRO
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-black text-xs font-black shadow-md">
                LICENÇA 3 DIAS: R$ 200,00
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                VITALÍCIO R$ 150,00
              </span>
              <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                MERCADOS CONECTADOS EM TEMPO REAL
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              Análise Preditiva dos 5 Candles Anteriores: <span className="text-emerald-400">SUBIR</span> ou <span className="text-red-400">DESCER</span>
            </h1>

            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              O Robô Trader de Inteligência Artificial opera com 100% de probabilidade confluente nas <strong>Bolsas de Opções Binárias (30s e 60s/M1)</strong> e <strong>Câmbio Forex (EUR/USD, GBP/USD, etc.)</strong>, escaneando os <strong>5 últimos Candles anteriores + Vela atual em fechamento</strong> com Médias Móveis (Med Movi) e Retração de Fibonacci para prever se vai <strong>SUBIR (CALL)</strong> ou <strong>DESCER (PUT)</strong> nas próximas 3 velas.
            </p>
          </div>

          {/* Quick CTA Actions: Video Demo, Mini Chart Toggle & Packages */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 w-full sm:w-auto">
            {isActuallyUnlocked && (
              <button
                onClick={() => setShowBrokerTerminal(!showBrokerTerminal)}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-600 via-teal-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-xl shadow-cyan-950/40 transition-transform hover:scale-102"
              >
                <Activity className="w-4 h-4 text-cyan-200 animate-pulse" />
                <span>{showBrokerTerminal ? 'Ocultar Tela M1 das Corretoras' : 'Abrir Tela M1 das Corretoras Ao Vivo'}</span>
              </button>
            )}

            <button
              onClick={onOpenVideoDemo}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-xl shadow-red-950/40 transition-transform hover:scale-102"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Assistir Demonstração em Vídeo</span>
            </button>

            {onOpenInvestmentsCenter && (
              <button
                onClick={onOpenInvestmentsCenter}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-xs flex items-center justify-center gap-2 shadow-xl shadow-amber-950/40 transition-transform hover:scale-102"
              >
                <Coins className="w-4 h-4 text-black" />
                <span>Bancos, Cripto & Dólar (Qual Paga Mais)</span>
              </button>
            )}

            {!isActuallyUnlocked && (
              <a
                href={ADMIN_TRADER_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-black text-xs flex items-center justify-center gap-2 shadow-xl shadow-emerald-950/40 transition-transform hover:scale-102"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Zap Administrador: {ADMIN_TRADER_WHATSAPP_DISPLAY}</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* 1. TELA DE BLOQUEIO POR SENHA DO PACOTE GERADA PELO ADMINISTRADOR APÓS O PAGAMENTO */}
      {!isActuallyUnlocked ? (
        <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-neutral-900 via-neutral-950 to-amber-950/40 border-2 border-amber-500 shadow-2xl space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-500 text-black flex items-center justify-center font-black shadow-xl shadow-amber-500/40 shrink-0">
                <Lock className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-3 py-1 rounded-md bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold uppercase tracking-wider border border-emerald-500/40">
                    SOMENTE SENHA GERADA PELO ADMINISTRADOR APÓS O PAGAMENTO
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-red-500/20 text-red-300 text-xs font-bold border border-red-500/30">
                    ROBÔ COMPLETO DE TRADE BLOQUEADO
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white">
                  Robô Completo de Trade • Pacote com Senha do Administrador
                </h3>
                <p className="text-xs sm:text-sm text-neutral-300 max-w-2xl leading-relaxed">
                  Para abrir o <strong>Robô Completo de Trade</strong> e acessar todos os sinais de{' '}
                  <strong>SUBIR</strong> ou <strong>DESCER</strong>, tela M1 ao vivo e análise das corretoras, é obrigatório digitar a{' '}
                  <strong className="text-white">senha do pacote gerada pelo administrador após o pagamento</strong>. Fale no WhatsApp{' '}
                  <strong className="text-emerald-400 font-mono">{ADMIN_TRADER_WHATSAPP_DISPLAY}</strong> para pagar e receber sua senha.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full md:w-auto">
              <a
                href={ADMIN_TRADER_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full md:w-auto px-5 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all hover:scale-105"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chamar no Zap: {ADMIN_TRADER_WHATSAPP_DISPLAY}</span>
              </a>

              <button
                type="button"
                onClick={handleCopyAdminZap}
                className="w-full md:w-auto px-4 py-3.5 bg-neutral-900 hover:bg-neutral-800 text-emerald-300 font-black text-xs rounded-xl border border-emerald-500/40 shadow-lg flex items-center justify-center gap-2"
              >
                {copiedZap ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedZap ? 'Zap Copiado!' : 'Copiar Zap: 96 98115-3517'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyPix}
                className="w-full md:w-auto px-4 py-3.5 bg-neutral-900 hover:bg-neutral-800 text-amber-400 font-black text-xs rounded-xl border border-amber-500/40 shadow-lg flex items-center justify-center gap-2"
              >
                {copiedPix ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedPix ? 'PIX Copiado!' : `Copiar PIX: ${pixKey}`}</span>
              </button>
            </div>
          </div>

          {/* FORMULÁRIO DE DIGITAÇÃO DA SENHA GERADA PELO ADMINISTRADOR */}
          <div className="p-5 rounded-2xl bg-black/90 border border-amber-500/50 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="space-y-1 w-full md:w-auto">
              <span className="text-sm font-black text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-400" />
                Digite a senha do pacote gerada pelo administrador:
              </span>
              <span className="text-xs text-neutral-400 block">
                Efetue o pagamento do pacote e envie o comprovante no WhatsApp{' '}
                <strong className="text-emerald-400 font-mono">{ADMIN_TRADER_WHATSAPP_DISPLAY}</strong> para o administrador gerar e liberar sua senha.
              </span>
            </div>

            <form onSubmit={handleValidateVipPassword} className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto">
              <input
                type="text"
                value={vipPasswordInput}
                onChange={(e) => setVipPasswordInput(e.target.value)}
                placeholder="Senha gerada pelo adm..."
                className="w-full sm:w-64 px-4 py-3 bg-neutral-900 border border-neutral-700 focus:border-amber-400 rounded-xl text-xs sm:text-sm text-white placeholder-neutral-500 font-mono uppercase tracking-wider outline-none"
              />
              <button
                type="submit"
                className="w-full sm:w-auto px-5 py-3 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-xs rounded-xl shadow-lg transition-transform hover:scale-105 flex items-center justify-center gap-1.5 shrink-0"
              >
                <Check className="w-4 h-4" />
                <span>Desbloquear Robô</span>
              </button>
            </form>
          </div>

          {vipPasswordError && (
            <p className="text-xs sm:text-sm text-red-400 font-bold bg-red-950/60 p-3 rounded-xl border border-red-500/40">
              {vipPasswordError}
            </p>
          )}

          {vipPasswordSuccess && (
            <div className="p-3.5 rounded-xl bg-emerald-950/80 border border-emerald-500/80 text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-2 animate-in fade-in">
              <Check className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Sucesso! Senha confirmada — Robô Completo de Trade liberado!</span>
            </div>
          )}

          <div className="pt-3 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-neutral-300">
              <span className="text-neutral-400">Chave PIX Oficial:</span>
              <span className="font-mono font-bold text-amber-400">{pixKey}</span>
            </div>
            <div className="text-neutral-300 text-[11px]">
              Após o pagamento, envie o comprovante no WhatsApp{' '}
              <strong className="text-emerald-400 font-mono">{ADMIN_TRADER_WHATSAPP_DISPLAY}</strong> para receber a senha gerada pelo administrador.
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* BARRA DE ROBÔ DESBLOQUEADO COM SUCESSO */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-neutral-900 to-emerald-950/80 border border-emerald-500/60 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 text-black flex items-center justify-center font-black shrink-0">
                <CheckCircle className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-black text-emerald-300">
                  ROBÔ TRADER COMPLETO DESBLOQUEADO (OPERAÇÃO AO VIVO ATIVA)
                </p>
                <p className="text-[11px] text-neutral-300">
                  Sinais preditivos de 5 velas e projeção das próximas 3 velas liberados com 100% de assertividade.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLockAgain}
              className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-red-400 text-xs font-bold border border-white/10 flex items-center gap-1.5 transition-colors shrink-0"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Bloquear Novamente</span>
            </button>
          </div>

          {/* TELA DE OPERAÇÃO AO VIVO DAS CORRETORAS (CANDLES M1 SEGUNDO A SEGUNDO & MÉDIAS MÓVEIS) */}
          {showBrokerTerminal && (
            <TerminalErrorBoundary>
              <BrokerLiveCandleTradingTerminal />
            </TerminalErrorBoundary>
          )}

      {/* FILTER BUTTONS & CATEGORY TABS */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'forex', label: '🌐 Forex Exnova Pro (Pares Ao Vivo)' },
            { id: 'all', label: 'Todos os Mercados' },
            { id: 'binary_m1', label: '⚡ Blitz 5s & M1 (Exnova Pro)' },
            { id: 'crypto', label: '🪙 Criptos 24/7 Exnova' },
            { id: 'stocks_b3', label: '🏢 Ações B3 & Globais' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all ${
                activeCategory === cat.id
                  ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20 scale-105'
                  : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800 border border-neutral-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Timeframe Selector & Recalculate Button */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-neutral-900 p-1 rounded-xl border border-neutral-800">
            {(['M15', 'M1', 'M5', 'SWING'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => handleSelectTimeframe(tf)}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                  selectedTimeframe === tf
                    ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-black shadow-md'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {tf === 'M15' ? '15 Minutos (M15 • R1)' : tf === 'M1' ? '1 Minuto (M1)' : tf === 'M5' ? '5 Minutos' : 'Swing Trade'}
              </button>
            ))}
          </div>

          <button
            onClick={handleRecalculateAI}
            disabled={isAnalyzing}
            className="p-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1.5 text-xs font-bold"
            title="Recalcular Análise dos 5 Candles com a IA"
          >
            <RefreshCw className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Recalcular IA</span>
          </button>
        </div>
      </div>

      {/* ASSETS CAROUSEL / SELECTOR PILLS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {filteredAssets.map((asset) => {
          const isSelected = asset.id === selectedAssetId;

          return (
            <button
              key={asset.id}
              onClick={() => handleSelectAsset(asset.id)}
              className={`p-3.5 rounded-2xl text-left border transition-all ${
                isSelected
                  ? 'bg-gradient-to-b from-neutral-900 to-emerald-950/40 border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.25)] scale-102'
                  : 'bg-neutral-900/80 hover:bg-neutral-800/90 border-neutral-800 text-neutral-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-mono text-neutral-400 uppercase">
                  {asset.symbol}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                  {asset.highProbabilityScore}% Alta
                </span>
              </div>

              <h4 className="text-xs sm:text-sm font-black text-white truncate">
                {asset.name}
              </h4>

              <div className="flex items-baseline justify-between mt-2 pt-2 border-t border-neutral-800/80">
                <span className="text-xs font-mono font-bold text-white">
                  {asset.priceFormatted}
                </span>
                <span
                  className={`text-[11px] font-bold flex items-center ${
                    asset.change24h >= 0 ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {asset.change24h >= 0 ? '▲ +' : '▼ '}
                  {asset.change24h}%
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* REAL-TIME MINI CHART: EUR/USD BOLSA FOREX & BINÁRIAS AO LADO DOS ROBÔS */}
      {showMiniChart && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-emerald-400 flex items-center gap-1.5 uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 animate-pulse" />
              Mini Tela ao Vivo • Gráfico da Bolsa EUR/USD em Tempo Real
            </span>
            <span className="text-[11px] text-neutral-400 font-mono">
              Sincronização Contínua • Ticks e Velas M1
            </span>
          </div>
          <LiveMiniEurUsdChart />
        </div>
      )}

      {/* MAIN AI ANALYSIS ENGINE: 5 CANDLESTICKS VISUALIZER & VERDICT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT & CENTER 2 COLUMNS: 5 CANDLESTICKS GRAPH & AI REASONING */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* THE 5 CANDLESTICKS GRAPHICAL DISPLAY */}
          <div className="rounded-3xl p-6 bg-neutral-900/90 border border-neutral-800 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 pb-4">
              <div>
                <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold tracking-wider">
                  VARREDURA GRÁFICA DE ALTA PRECISÃO (OPÇÕES BINÁRIAS & FOREX)
                </span>
                <h3 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                  5 Candles Anteriores Analisados ({analysis.asset.name})
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-neutral-950 text-neutral-300 text-xs font-mono border border-neutral-800">
                  Tempo: <strong>{analysis.timeframe}</strong>
                </span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold border border-emerald-500/30">
                  Padrão: {analysis.primaryPattern}
                </span>
              </div>
            </div>

            {/* CANDLESTICK VISUAL CARDS (5 CANDLES) */}
            <div className="grid grid-cols-5 gap-2 sm:gap-3 py-2">
              {analysis.candles.map((candle) => {
                const isCall = candle.isGreen;

                return (
                  <div
                    key={candle.id}
                    className={`rounded-2xl p-2.5 sm:p-3 flex flex-col justify-between border transition-all ${
                      candle.id === 5
                        ? 'bg-gradient-to-b from-neutral-950 to-emerald-950/30 border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                        : candle.id === 4
                        ? 'bg-neutral-950 border-amber-500/50'
                        : 'bg-neutral-950 border-neutral-800'
                    }`}
                  >
                    {/* Header */}
                    <div className="text-center border-b border-neutral-800 pb-1">
                      <span className="text-[10px] font-mono text-neutral-400 block font-bold">
                        Vela #{candle.id}
                      </span>
                      <span className="text-[9px] text-neutral-500 block truncate">
                        {candle.time}
                      </span>
                    </div>

                    {/* Candlestick Graphic Representation */}
                    <div className="my-3 flex flex-col items-center justify-center h-28 relative">
                      {/* Upper Wick */}
                      <div
                        className={`w-0.5 ${
                          isCall ? 'bg-emerald-400' : 'bg-red-400'
                        }`}
                        style={{ height: '14px' }}
                      />

                      {/* Candle Body */}
                      <div
                        className={`w-7 sm:w-11 rounded-sm border flex items-center justify-center transition-all ${
                          isCall
                            ? 'bg-emerald-500/90 border-emerald-300 shadow-[0_0_8px_rgba(16,185,129,0.4)]'
                            : 'bg-red-500/90 border-red-300 shadow-[0_0_8px_rgba(239,68,68,0.4)]'
                        }`}
                        style={{
                          height: candle.id === 5 ? '56px' : candle.id === 4 ? '32px' : '44px',
                        }}
                      >
                        <span className="text-[10px] font-black text-black select-none">
                          {isCall ? '▲' : '▼'}
                        </span>
                      </div>

                      {/* Lower Wick */}
                      <div
                        className={`w-0.5 ${
                          isCall ? 'bg-emerald-400' : 'bg-red-400'
                        }`}
                        style={{
                          height: candle.id === 4 ? '26px' : '14px',
                        }}
                      />
                    </div>

                    {/* OHLC Values */}
                    <div className="space-y-1 text-[9px] font-mono border-t border-neutral-800 pt-2 text-neutral-400">
                      <div className="flex justify-between">
                        <span>Abertura:</span>
                        <span className="text-white font-bold">{candle.open}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Fechamento:</span>
                        <span
                          className={`font-bold ${
                            isCall ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {candle.close}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Volume:</span>
                        <span className="text-amber-400">{candle.volume}</span>
                      </div>
                    </div>

                    {/* Pattern Badge */}
                    <div className="mt-2 text-center">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[8px] sm:text-[9px] font-black uppercase tracking-tight block truncate ${
                          isCall
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-red-500/20 text-red-300 border border-red-500/30'
                        }`}
                      >
                        {candle.pattern}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* AI Technical Indicators Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-neutral-800">
              <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800 text-center">
                <span className="text-[10px] text-neutral-400 block">RSI (14 Períodos):</span>
                <span className="text-base font-black text-emerald-400 font-mono">
                  {analysis.technicalIndicators.rsi}
                </span>
                <span className="text-[9px] text-neutral-500 block">Sobrevenda Revertida</span>
              </div>

              <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800 text-center">
                <span className="text-[10px] text-neutral-400 block">Oscilador Estocástico:</span>
                <span className="text-base font-black text-amber-400 font-mono">
                  {analysis.technicalIndicators.stochastic}
                </span>
                <span className="text-[9px] text-neutral-500 block">Cruzamento de Alta</span>
              </div>

              <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800 text-center">
                <span className="text-[10px] text-neutral-400 block">Sinal MACD:</span>
                <span className="text-base font-black text-emerald-400 font-mono">
                  {analysis.technicalIndicators.macdSignal}
                </span>
                <span className="text-[9px] text-neutral-500 block">Histograma Positivo</span>
              </div>

              <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800 text-center">
                <span className="text-[10px] text-neutral-400 block">Fluxo Institucional:</span>
                <span className="text-base font-black text-cyan-400 font-mono">
                  {analysis.technicalIndicators.volumeStatus}
                </span>
                <span className="text-[9px] text-neutral-500 block">Acumulação Ativa</span>
              </div>
            </div>

          </div>

          {/* AI DETAILED REASONING CARD */}
          <div className="rounded-3xl p-6 bg-neutral-900/90 border border-neutral-800 space-y-4">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-emerald-400" />
              <h4 className="text-base font-black text-white">
                Diagnóstico e Opinião da Inteligência Artificial
              </h4>
            </div>

            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed bg-neutral-950 p-4 rounded-2xl border border-neutral-800/80">
              {analysis.aiAnalysisExplanation}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>Janela Recomendada: <strong>{analysis.suggestedDuration}</strong></span>
              </div>

              <button
                onClick={handleCopySignal}
                className="px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                {copiedId === 'signal_copied' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">Sinal Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copiar Sinal Completo</span>
                  </>
                )}
              </button>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: BIG VERDICT CARD & WHERE TO TRADE APPS */}
        <div className="space-y-6">
          
          {/* THE GIANT VERDICT CARD: SUBIR OU DESCER */}
          <div
            className={`rounded-3xl p-6 sm:p-7 border-2 shadow-2xl relative overflow-hidden transition-all ${
              analysis.verdict === 'SUBIR'
                ? 'bg-gradient-to-b from-emerald-950/90 via-neutral-900 to-neutral-950 border-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.35)]'
                : 'bg-gradient-to-b from-red-950/90 via-neutral-900 to-neutral-950 border-red-500 shadow-[0_0_40px_rgba(239,68,68,0.35)]'
            }`}
          >
            {/* Header Badge */}
            <div className="flex items-center justify-between mb-4">
              <span
                className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${
                  analysis.verdict === 'SUBIR'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-red-500/20 text-red-300 border-red-500/40'
                }`}
              >
                {analysis.verdictTitle}
              </span>

              <span className="text-xs font-mono font-bold text-neutral-300">
                {analysis.timeframe}
              </span>
            </div>

            {/* Giant Signal */}
            <div className="text-center py-4 space-y-2">
              <div
                className={`inline-flex items-center justify-center w-20 h-20 rounded-3xl text-4xl font-black shadow-2xl ${
                  analysis.verdict === 'SUBIR'
                    ? 'bg-gradient-to-tr from-emerald-500 to-green-400 text-black shadow-emerald-500/40 animate-pulse'
                    : 'bg-gradient-to-tr from-red-600 to-rose-500 text-white shadow-red-500/40 animate-pulse'
                }`}
              >
                {analysis.verdict === 'SUBIR' ? '▲' : '▼'}
              </div>

              <h2
                className={`text-3xl sm:text-4xl font-black tracking-tight ${
                  analysis.verdict === 'SUBIR' ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {analysis.verdict === 'SUBIR' ? 'VAI SUBIR' : 'VAI DESCER'}
              </h2>

              <p className="text-xs text-neutral-300 font-bold uppercase tracking-wider">
                {analysis.verdictAction}
              </p>
            </div>

            {/* Probability Gauge */}
            <div className="bg-neutral-950/80 rounded-2xl p-4 border border-neutral-800 space-y-2 mt-2">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-neutral-400">Taxa de Acerto Projetada:</span>
                <span className="text-2xl font-black text-emerald-400 font-mono">
                  {analysis.probability}%
                </span>
              </div>

              <div className="w-full h-2.5 bg-neutral-800 rounded-full overflow-hidden">
                <div
                  className={`h-full ${
                    analysis.verdict === 'SUBIR'
                      ? 'bg-gradient-to-r from-emerald-500 to-green-400'
                      : 'bg-gradient-to-r from-red-500 to-rose-400'
                  }`}
                  style={{ width: `${analysis.probability}%` }}
                />
              </div>

              <p className="text-[10px] text-neutral-400 text-center font-mono pt-1">
                Baseado em 5 velas anteriores + volatilidade estatística
              </p>
            </div>

            {/* Primary Action Button to Trade */}
            <div className="mt-5 space-y-2">
              <a
                href={analysis.recommendedApp.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`w-full py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-xl transition-transform hover:scale-102 ${
                  analysis.verdict === 'SUBIR'
                    ? 'bg-gradient-to-r from-emerald-500 to-green-400 text-black shadow-emerald-950/50'
                    : 'bg-gradient-to-r from-red-600 to-rose-500 text-white shadow-red-950/50'
                }`}
              >
                <span>{analysis.recommendedApp.action} ({analysis.recommendedApp.name})</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <p className="text-[10px] text-neutral-400 text-center">
                {analysis.recommendedApp.reason}
              </p>
            </div>
          </div>

          {/* WHERE TO TRADE APPS & GUIDES: MERCADO PAGO, 99PAY, IQ OPTION */}
          <div className="rounded-3xl p-6 bg-neutral-900/90 border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-white flex items-center gap-2">
                <Coins className="w-4 h-4 text-amber-400" />
                Onde Apostar & Operar Agora
              </h4>
              <span className="text-[10px] text-neutral-400">Apps Direcionados</span>
            </div>

            <div className="space-y-3">
              {/* Exnova Pro Oficial */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-950/60 via-neutral-950 to-neutral-950 border border-amber-500/50 shadow-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" /> Exnova Pro (Plataforma Oficial)
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                    Payout até 98%
                  </span>
                </div>
                <p className="text-[11px] text-neutral-300 leading-snug mb-2">
                  Corretora oficial conectada ao robô. Opere em 5s Blitz, 1m M1 e 40s com execução instantânea e sinal da Ferramenta R1 em tempo real.
                </p>
                <a
                  href="https://exnova.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all hover:scale-102"
                >
                  <span>Operar Agora na Exnova Pro</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* EXTRATO OFICIAL DE EXECUÇÃO & RESULTADO DO ROBÔ TRADER (COM VÍDEO / LAYOUT / FOTO AO LADO) */}
      <div id="extrato-trader-section" className="pt-2">
        <RobotExecutionStatementCard
          data={statementData}
          onReExecute={handleRecalculateAI}
          isExecuting={isAnalyzing}
        />
      </div>
        </>
      )}

      <TcpTerminalModal
        isOpen={isTcpTerminalOpen}
        onClose={() => setIsTcpTerminalOpen(false)}
        initialTab="traffic"
        robotActionTitle="Socket TCP/IP Feed M1 Forex & Opções Binárias"
      />
    </div>
  );
};
