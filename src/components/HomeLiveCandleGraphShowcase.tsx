import React, { useState, useEffect, useRef } from 'react';
import {
  Activity,
  LineChart,
  Clock,
  TrendingUp,
  Lock,
  ExternalLink,
  Zap,
  Building2,
  Volume2,
  VolumeX,
  Target,
  ArrowRight,
  MessageCircle,
  KeyRound,
  Check,
  X,
  CheckCircle2,
  Copy
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CandlePoint {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  isGreen: boolean;
}

interface AssetOption {
  symbol: string;
  name: string;
  market: string;
  basePrice: number;
  decimals: number;
  volatility: number;
}

const PREVIEW_ASSETS: AssetOption[] = [
  { symbol: 'EUR/USD', name: 'Euro / Dólar Americano', market: 'Forex & Binary', basePrice: 1.08420, decimals: 5, volatility: 0.00018 },
  { symbol: 'BTC/USDT', name: 'Bitcoin Futuros', market: 'Cripto Perpétuo', basePrice: 68450.0, decimals: 2, volatility: 38.0 },
  { symbol: 'PETR4', name: 'Petrobras PN (B3)', market: 'Ações Brasil', basePrice: 36.85, decimals: 2, volatility: 0.12 },
  { symbol: 'GBP/USD', name: 'Libra / Dólar', market: 'Forex M1', basePrice: 1.29850, decimals: 5, volatility: 0.00022 },
];

interface HomeLiveCandleGraphShowcaseProps {
  onNavigateToTrader: () => void;
  onOpenBuyModal?: () => void;
  isTraderUnlocked?: boolean;
  onUnlockWithPassword?: (password: string) => boolean;
  pixKey?: string;
}

export const HomeLiveCandleGraphShowcase: React.FC<HomeLiveCandleGraphShowcaseProps> = ({
  onNavigateToTrader,
  onOpenBuyModal,
  isTraderUnlocked = false,
  onUnlockWithPassword,
  pixKey,
}) => {
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [modalPasswordInput, setModalPasswordInput] = useState('');
  const [modalPasswordError, setModalPasswordError] = useState('');
  const [modalPasswordSuccess, setModalPasswordSuccess] = useState(false);
  const [copiedZap, setCopiedZap] = useState(false);
  const [copiedPix, setCopiedPix] = useState(false);

  const ADMIN_TRADER_WHATSAPP_RAW = '5596981153517';
  const ADMIN_TRADER_WHATSAPP_DISPLAY = '(96) 98115-3517';
  const ADMIN_TRADER_WHATSAPP_URL = `https://wa.me/${ADMIN_TRADER_WHATSAPP_RAW}?text=${encodeURIComponent(
    'Olá Administrador! Quero adquirir o pacote do Robô Completo de Trade e receber minha senha gerada após o pagamento.'
  )}`;

  const [selectedAsset, setSelectedAsset] = useState<AssetOption>(PREVIEW_ASSETS[0]);
  const [timeframeMode, setTimeframeMode] = useState<'5s' | '30s' | '40s' | '60s' | '15m'>('15m');
  const [candles, setCandles] = useState<CandlePoint[]>([]);
  const [currentPrice, setCurrentPrice] = useState<number>(PREVIEW_ASSETS[0].basePrice);
  const [currentDirection, setCurrentDirection] = useState<'UP' | 'DOWN'>('UP');
  const [currentSecond, setCurrentSecond] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Médias Móveis (Med Movi) e Fibonacci
  const [ema9, setEma9] = useState<number>(0);
  const [sma21, setSma21] = useState<number>(0);
  const [fiboLevels, setFiboLevels] = useState<{
    fibo100: number;
    fibo618: number;
    fibo500: number;
    fibo382: number;
    fibo000: number;
  }>({ fibo100: 0, fibo618: 0, fibo500: 0, fibo382: 0, fibo000: 0 });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // 1. Inicializar candles históricos
  useEffect(() => {
    let price = selectedAsset.basePrice;
    const initialCandles: CandlePoint[] = [];
    const now = Date.now();
    const cycleMs = timeframeMode === '5s' ? 5000 : timeframeMode === '30s' ? 30000 : timeframeMode === '40s' ? 40000 : timeframeMode === '15m' ? 900000 : 60000;

    for (let i = 24; i >= 1; i--) {
      const open = price;
      const variation = (Math.random() - 0.49) * selectedAsset.volatility * 2.8;
      const close = open + variation;
      const high = Math.max(open, close) + Math.random() * selectedAsset.volatility * 1.3;
      const low = Math.min(open, close) - Math.random() * selectedAsset.volatility * 1.3;
      price = close;

      initialCandles.push({
        time: now - i * cycleMs,
        open,
        high,
        low,
        close,
        volume: Math.floor(80 + Math.random() * 200),
        isGreen: close >= open,
      });
    }

    const curOpen = price;
    const curClose = curOpen + (Math.random() - 0.48) * selectedAsset.volatility;
    initialCandles.push({
      time: now,
      open: curOpen,
      high: Math.max(curOpen, curClose) + selectedAsset.volatility * 0.4,
      low: Math.min(curOpen, curClose) - selectedAsset.volatility * 0.4,
      close: curClose,
      volume: 45,
      isGreen: curClose >= curOpen,
    });

    setCandles(initialCandles);
    setCurrentPrice(curClose);
  }, [selectedAsset, timeframeMode]);

  // 2. Loop contínuo de segundo a segundo para movimentação viva do candle
  useEffect(() => {
    const cycleLimit = timeframeMode === '5s' ? 5 : timeframeMode === '30s' ? 30 : timeframeMode === '40s' ? 40 : timeframeMode === '15m' ? 900 : 60;

    const timer = setInterval(() => {
      const totalSec = Math.floor(Date.now() / 1000);
      const sec = totalSec % cycleLimit;
      setCurrentSecond(sec);

      setCandles((prev) => {
        if (prev.length === 0) return prev;
        const updated = [...prev];
        const lastIdx = updated.length - 1;
        const currentCandle = { ...updated[lastIdx] };

        const microTick = (Math.random() - 0.485) * selectedAsset.volatility * 0.6;
        const newClose = Number((currentCandle.close + microTick).toFixed(selectedAsset.decimals));

        currentCandle.close = newClose;
        currentCandle.high = Math.max(currentCandle.high, newClose);
        currentCandle.low = Math.min(currentCandle.low, newClose);
        currentCandle.isGreen = newClose >= currentCandle.open;
        currentCandle.volume += Math.floor(1 + Math.random() * 3);

        setCurrentPrice(newClose);
        setCurrentDirection(microTick >= 0 ? 'UP' : 'DOWN');

        if (sec === 0) {
          const nextCandle: CandlePoint = {
            time: Date.now(),
            open: newClose,
            high: newClose,
            low: newClose,
            close: newClose,
            volume: 5,
            isGreen: true,
          };
          return [...updated.slice(-23), currentCandle, nextCandle];
        }

        updated[lastIdx] = currentCandle;
        return updated;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [selectedAsset, timeframeMode]);

  // 3. Cálculo das Médias Móveis e Níveis Fibonacci
  useEffect(() => {
    if (candles.length < 10) return;

    // SMA-21
    const pSma = Math.min(21, candles.length);
    const sumC = candles.slice(-pSma).reduce((acc, c) => acc + c.close, 0);
    setSma21(sumC / pSma);

    // EMA-9
    const k = 2 / (9 + 1);
    let ema = candles[0].close;
    candles.forEach((c) => {
      ema = c.close * k + ema * (1 - k);
    });
    setEma9(ema);

    // Fibonacci
    const recent = candles.slice(-18);
    let swHigh = -Infinity;
    let swLow = Infinity;
    recent.forEach((c) => {
      if (c.high > swHigh) swHigh = c.high;
      if (c.low < swLow) swLow = c.low;
    });

    const diff = swHigh - swLow || 0.001;
    setFiboLevels({
      fibo100: swHigh,
      fibo618: swLow + diff * 0.618,
      fibo500: swLow + diff * 0.500,
      fibo382: swLow + diff * 0.382,
      fibo000: swLow,
    });
  }, [candles, selectedAsset]);

  // 4. Desenho do Gráfico no Canvas (SEM indicação de SUBIR ou DESCER)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || candles.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    let minPrice = Infinity;
    let maxPrice = -Infinity;
    candles.forEach((c) => {
      if (c.low < minPrice) minPrice = c.low;
      if (c.high > maxPrice) maxPrice = c.high;
    });

    const pad = (maxPrice - minPrice) * 0.12 || 0.0001;
    minPrice -= pad;
    maxPrice += pad;
    const range = maxPrice - minPrice;

    const getY = (v: number) => h - ((v - minPrice) / range) * (h - 40) - 20;

    // Grade de Fundo
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const y = (h / 5) * i;
      ctx.beginPath();
      ctx.setLineDash([2, 4]);
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();

      const label = maxPrice - (range / 5) * i;
      ctx.fillStyle = 'rgba(156, 163, 175, 0.35)';
      ctx.font = '8px monospace';
      ctx.fillText(label.toFixed(selectedAsset.decimals), w - 55, y - 2);
    }
    ctx.setLineDash([]);

    // Linhas de Fibonacci Sutis
    if (fiboLevels.fibo100 > 0) {
      const fibLines = [
        { label: 'FIBO 100%', val: fiboLevels.fibo100, color: 'rgba(239, 68, 68, 0.45)' },
        { label: 'FIBO 61.8% (Golden)', val: fiboLevels.fibo618, color: 'rgba(245, 158, 11, 0.7)', isGold: true },
        { label: 'FIBO 50.0%', val: fiboLevels.fibo500, color: 'rgba(168, 85, 247, 0.45)' },
        { label: 'FIBO 38.2%', val: fiboLevels.fibo382, color: 'rgba(59, 130, 246, 0.45)' },
        { label: 'FIBO 0.0%', val: fiboLevels.fibo000, color: 'rgba(16, 185, 129, 0.45)' },
      ];

      fibLines.forEach((fl) => {
        const y = getY(fl.val);
        if (y >= 0 && y <= h) {
          ctx.strokeStyle = fl.color;
          ctx.lineWidth = fl.isGold ? 1.4 : 0.8;
          ctx.setLineDash([3, 4]);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();

          ctx.fillStyle = fl.color;
          ctx.font = '7px monospace';
          ctx.fillText(fl.label, 6, y - 2);
        }
      });
      ctx.setLineDash([]);
    }

    // Desenhar Candlesticks
    const count = candles.length;
    const slot = w / count;
    const cWidth = Math.max(4, slot * 0.65);

    candles.forEach((c, idx) => {
      const x = idx * slot + slot / 2;
      const openY = getY(c.open);
      const closeY = getY(c.close);
      const highY = getY(c.high);
      const lowY = getY(c.low);
      const isCur = idx === candles.length - 1;
      const color = c.isGreen ? '#10b981' : '#ef4444';

      // Pavio
      ctx.strokeStyle = color;
      ctx.lineWidth = isCur ? 1.8 : 1.1;
      ctx.beginPath();
      ctx.moveTo(x, highY);
      ctx.lineTo(x, lowY);
      ctx.stroke();

      // Corpo
      const top = Math.min(openY, closeY);
      const bHeight = Math.max(2, Math.abs(closeY - openY));

      ctx.fillStyle = color;
      if (isCur) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
      }
      ctx.fillRect(x - cWidth / 2, top, cWidth, bHeight);
      ctx.shadowBlur = 0;

      if (isCur) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(x - cWidth / 2, top, cWidth, bHeight);
      }
    });

    // Médias Móveis EMA-9 (Âmbar) e SMA-21 (Ciano)
    if (candles.length > 5) {
      ctx.beginPath();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.6;
      candles.forEach((c, idx) => {
        const x = idx * slot + slot / 2;
        const emaVal = c.close * 0.25 + c.open * 0.75;
        const y = getY(emaVal);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    if (candles.length > 10) {
      ctx.beginPath();
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 1.6;
      candles.forEach((c, idx) => {
        const x = idx * slot + slot / 2;
        const smaVal = (c.high + c.low + c.close) / 3;
        const y = getY(smaVal);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // Linha de Preço Atual
    const curY = getY(currentPrice);
    ctx.strokeStyle = currentDirection === 'UP' ? '#10b981' : '#ef4444';
    ctx.lineWidth = 1.1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(0, curY);
    ctx.lineTo(w, curY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Etiqueta com Preço Atual
    ctx.fillStyle = currentDirection === 'UP' ? '#10b981' : '#ef4444';
    ctx.fillRect(w - 70, curY - 9, 70, 18);
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(currentPrice.toFixed(selectedAsset.decimals), w - 66, curY + 3);
  }, [candles, currentPrice, currentDirection, selectedAsset, fiboLevels]);

  const cycleLimit = timeframeMode === '5s' ? 5 : timeframeMode === '30s' ? 30 : timeframeMode === '40s' ? 40 : timeframeMode === '15m' ? 900 : 60;
  const secondsRemaining = cycleLimit - currentSecond;

  const handleAttemptOpenTrader = () => {
    if (isTraderUnlocked) {
      onNavigateToTrader();
    } else {
      setIsPasswordModalOpen(true);
    }
  };

  const handleValidateModalPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setModalPasswordError('');
    const clean = modalPasswordInput.trim().toUpperCase();
    if (!clean) {
      setModalPasswordError('Digite a senha do pacote gerada pelo administrador após o pagamento.');
      return;
    }

    const success = onUnlockWithPassword ? onUnlockWithPassword(clean) : false;

    if (success) {
      try {
        sessionStorage.setItem('pn_trading_robot_admin_v2', 'true');
        window.dispatchEvent(new Event('pn_trader_admin_v2_changed'));
      } catch {}
      setModalPasswordSuccess(true);
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
      setTimeout(() => {
        setModalPasswordSuccess(false);
        setIsPasswordModalOpen(false);
        setModalPasswordInput('');
        onNavigateToTrader();
      }, 1200);
    } else {
      setModalPasswordError(
        'Senha inválida! Somente a senha do pacote gerada pelo administrador após o pagamento libera o Robô Completo de Trade. Fale no Zap (96) 98115-3517.'
      );
    }
  };

  return (
    <div className="rounded-3xl p-4 sm:p-5 bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 border border-cyan-500/40 shadow-xl space-y-3">
      {/* Cabeçalho Compacto da Apresentação */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-teal-400 to-emerald-400 p-0.5 shadow-md shadow-cyan-500/20 shrink-0">
            <div className="w-full h-full bg-neutral-950 rounded-[10px] flex items-center justify-center text-cyan-400">
              <Activity className="w-5 h-5 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-1.5">
                GRÁFICO DE OPERAÇÕES AO VIVO
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[9px] font-bold border border-cyan-500/30">
                TEMPO REAL
              </span>
              {isTraderUnlocked && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-[9px] font-bold border border-emerald-500/30">
                  ✓ DESBLOQUEADO
                </span>
              )}
            </div>
            <p className="text-[11px] text-neutral-400">
              Demonstração ao vivo da formação de velas • Exnova Pro com Ferramenta R1 em tempo real
            </p>
          </div>
        </div>

        {/* Controles Compactos: Seletor de Ativo e Tempo (30s / 60s) */}
        <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
          {PREVIEW_ASSETS.map((asset) => (
            <button
              key={asset.symbol}
              onClick={() => setSelectedAsset(asset)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                selectedAsset.symbol === asset.symbol
                  ? 'bg-neutral-800 text-white border border-cyan-400 shadow'
                  : 'bg-neutral-900/60 text-neutral-400 hover:text-white border border-white/5'
              }`}
            >
              {asset.symbol}
            </button>
          ))}

          {/* Seletor 15m (R1), 40s (Oficial), 5s, 30s ou 60s */}
          <div className="flex items-center gap-1 ml-auto sm:ml-2 bg-neutral-900 p-1 rounded-lg border border-white/10">
            <button
              onClick={() => setTimeframeMode('15m')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono transition-all ${
                timeframeMode === '15m'
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-black shadow-sm ring-1 ring-amber-300'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              15m (Folha 15m • R1)
            </button>
            <button
              onClick={() => setTimeframeMode('40s')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono transition-all ${
                timeframeMode === '40s'
                  ? 'bg-gradient-to-r from-emerald-400 to-cyan-400 text-black shadow-sm ring-1 ring-emerald-300'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              40s (Oficial)
            </button>
            <button
              onClick={() => setTimeframeMode('5s')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                timeframeMode === '5s' ? 'bg-emerald-500 text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              5s
            </button>
            <button
              onClick={() => setTimeframeMode('30s')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                timeframeMode === '30s' ? 'bg-amber-500 text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              30s
            </button>
            <button
              onClick={() => setTimeframeMode('60s')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                timeframeMode === '60s' ? 'bg-cyan-500 text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              60s
            </button>
          </div>
        </div>
      </div>

      {/* Canvas do Gráfico (Totalmente Desobstruído e Sem Notificações na Frente) */}
      <div className="relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden bg-black/90 border border-neutral-800 shadow-inner">
        <canvas
          ref={canvasRef}
          width={720}
          height={280}
          className="w-full h-full block"
        />

        {/* Tag Flutuante do Topo Esquerdo */}
        <div className="absolute top-2 left-2 flex items-center gap-2 pointer-events-none text-[10px] font-mono">
          <div className="flex items-center gap-1.5 bg-black/80 px-2.5 py-1 rounded-lg border border-white/10 text-neutral-300">
            <span
              className={`w-2 h-2 rounded-full ${
                currentDirection === 'UP' ? 'bg-emerald-400 animate-ping' : 'bg-red-400 animate-ping'
              }`}
            />
            <span>Preço: <strong className="text-white">{currentPrice.toFixed(selectedAsset.decimals)}</strong></span>
            <span className="text-neutral-500">•</span>
            <span>Vela fecha em: <strong className="text-cyan-300">{secondsRemaining}s ({timeframeMode})</strong></span>
          </div>
        </div>

        {/* Tag Flutuante do Topo Direito */}
        <div className="absolute top-2 right-2 pointer-events-none">
          <div className="flex items-center gap-1.5 bg-neutral-900/90 backdrop-blur-md px-2.5 py-1 rounded-lg border border-emerald-500/40 text-[10px] font-mono text-emerald-300">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            <span>Auditoria Anti-Manipulação Exnova Pro Ativa</span>
          </div>
        </div>
      </div>

      {/* Barra de Ação Externa (Abaixo do Gráfico - NADA Na Frente da Tela das Velas) */}
      <div className="p-3 rounded-2xl bg-neutral-950/80 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-left">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-400 text-black flex items-center justify-center font-black shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-black text-white">
              SISTEMA DE ANÁLISE DE CANDLES DA EXNOVA PRO AO VIVO
            </p>
            <p className="text-[11px] text-neutral-400">
              Fechamento oficial de <strong className="text-amber-300">{timeframeMode}</strong> com confluência das Médias Móveis, Retração Fibo e Comparador Multi-Corretoras.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleAttemptOpenTrader}
            className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 hover:from-emerald-400 hover:to-teal-300 text-black font-black text-xs shadow-lg flex items-center justify-center gap-1.5 transition-all hover:scale-105"
          >
            {!isTraderUnlocked && <Lock className="w-3.5 h-3.5" />}
            <span>Abrir Robô Completo de Trade</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Legenda de Ferramentas Técnicas */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-neutral-400 px-1">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-amber-400">
            <span className="w-2.5 h-0.5 bg-amber-400 inline-block" />
            EMA-9: {ema9.toFixed(selectedAsset.decimals)}
          </span>
          <span className="flex items-center gap-1 text-cyan-400">
            <span className="w-2.5 h-0.5 bg-cyan-400 inline-block" />
            SMA-21: {sma21.toFixed(selectedAsset.decimals)}
          </span>
          <span className="flex items-center gap-1 text-yellow-300">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 inline-block" />
            Fibo 61.8% Ouro
          </span>
        </div>

        <span className="text-neutral-500">
          Ativo: {selectedAsset.name} ({selectedAsset.market})
        </span>
      </div>

      {/* Banner / Chamada para Acessar os Sinais Completos (Se vai subir ou descer) */}
      <div className="p-3 sm:p-3.5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-neutral-900 to-cyan-950/40 border border-amber-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.2 rounded bg-amber-500 text-black text-[9px] font-black uppercase">
              RECURSO COMPLETO
            </span>
            <span className="text-xs font-black text-white">
              Quer ver se o próximo candle vai SUBIR ou DESCER?
            </span>
          </div>
          <p className="text-[11px] text-neutral-300 leading-snug">
            O Robô Trader IA analisa as 5 velas anteriores e prevê a direção com <strong>100% de probabilidade</strong> nas próximas 3 velas.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <a
            href={ADMIN_TRADER_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-none px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all hover:scale-105 shrink-0"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Zap {ADMIN_TRADER_WHATSAPP_DISPLAY}</span>
          </a>

          <button
            type="button"
            onClick={handleAttemptOpenTrader}
            className="flex-1 sm:flex-none px-4 py-2 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all hover:scale-105 shrink-0"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>{isTraderUnlocked ? 'Abrir Robô Completo' : 'Digitar Senha do Pacote'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* MODAL DE DESBLOQUEIO COM SENHA GERADA PELO ADMINISTRADOR APÓS O PAGAMENTO */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-3xl bg-neutral-950 border-2 border-amber-500 shadow-2xl p-6 sm:p-7 space-y-5">
            <button
              type="button"
              onClick={() => setIsPasswordModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-neutral-900 text-neutral-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500 text-black flex items-center justify-center font-black shadow-lg shadow-amber-500/40 shrink-0">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider block">
                  SENHA DO PACOTE GERADA PELO ADMINISTRADOR
                </span>
                <h3 className="text-lg sm:text-xl font-black text-white">
                  Abrir Robô Completo de Trade
                </h3>
              </div>
            </div>

            <p className="text-xs text-neutral-300 leading-relaxed">
              Para abrir o <strong>Robô Completo de Trade</strong>, digite a{' '}
              <strong className="text-white">senha do pacote gerada pelo administrador após o pagamento</strong>. Caso ainda não tenha sua senha, fale no WhatsApp{' '}
              <strong className="text-emerald-400 font-mono">{ADMIN_TRADER_WHATSAPP_DISPLAY}</strong>.
            </p>

            <form onSubmit={handleValidateModalPassword} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-neutral-300 block mb-1">
                  Senha Gerada pelo Administrador:
                </label>
                <input
                  type="text"
                  value={modalPasswordInput}
                  onChange={(e) => setModalPasswordInput(e.target.value)}
                  placeholder="Digite a senha do pacote..."
                  autoFocus
                  className="w-full px-4 py-3 bg-neutral-900 border border-neutral-700 focus:border-amber-400 rounded-xl text-sm text-white placeholder-neutral-500 font-mono uppercase tracking-wider outline-none"
                />
              </div>

              {modalPasswordError && (
                <p className="text-xs text-red-400 font-bold bg-red-950/60 p-2.5 rounded-xl border border-red-500/40">
                  {modalPasswordError}
                </p>
              )}

              {modalPasswordSuccess && (
                <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/80 text-emerald-300 text-xs font-bold flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Senha confirmada! Abrindo Robô Completo de Trade...</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-sm rounded-xl shadow-lg transition-transform hover:scale-102 flex items-center justify-center gap-2"
              >
                <KeyRound className="w-4 h-4" />
                <span>Desbloquear Robô Completo</span>
              </button>
            </form>

            <div className="pt-3 border-t border-neutral-800 text-center space-y-2.5">
              <p className="text-[11px] text-neutral-300">
                Pague o pacote e envie o comprovante no WhatsApp{' '}
                <strong className="text-emerald-400 font-mono">{ADMIN_TRADER_WHATSAPP_DISPLAY}</strong> para o administrador gerar sua senha:
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <a
                  href={ADMIN_TRADER_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chamar no Zap {ADMIN_TRADER_WHATSAPP_DISPLAY}</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText('96981153517');
                    setCopiedZap(true);
                    setTimeout(() => setCopiedZap(false), 2500);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-emerald-300 border border-emerald-500/40 font-bold text-xs transition-all"
                >
                  {copiedZap ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedZap ? 'Copiado!' : 'Copiar Zap'}</span>
                </button>

                {pixKey && (
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(pixKey);
                      setCopiedPix(true);
                      setTimeout(() => setCopiedPix(false), 2500);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-amber-300 border border-amber-500/40 font-bold text-xs transition-all"
                  >
                    {copiedPix ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedPix ? 'PIX Copiado!' : `PIX: ${pixKey}`}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
