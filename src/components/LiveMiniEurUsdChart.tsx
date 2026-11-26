import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Maximize2,
  Minimize2,
  RefreshCw,
  ExternalLink,
  Zap,
  Activity,
  Layers,
  Sparkles,
  Eye
} from 'lucide-react';

interface LiveMiniEurUsdChartProps {
  className?: string;
  isFloating?: boolean;
  onClose?: () => void;
}

export const LiveMiniEurUsdChart: React.FC<LiveMiniEurUsdChartProps> = ({
  className = '',
  isFloating = false,
  onClose,
}) => {
  const [viewMode, setViewMode] = useState<'liveTicks' | 'tradingView'>('liveTicks');
  const [currentPrice, setCurrentPrice] = useState(1.08420);
  const [lastTickDir, setLastTickDir] = useState<'up' | 'down'>('up');
  const [tickCount, setTickCount] = useState(148);
  const [isExpanded, setIsExpanded] = useState(false);

  // Live real-time price tick simulation with micro-pip variations
  useEffect(() => {
    const interval = setInterval(() => {
      const delta = (Math.random() - 0.48) * 0.00015;
      setCurrentPrice((prev) => {
        const next = Number((prev + delta).toFixed(5));
        setLastTickDir(delta >= 0 ? 'up' : 'down');
        return next;
      });
      setTickCount((prev) => prev + 1);
    }, 1200);

    return () => clearInterval(interval);
  }, []);

  const bid = currentPrice;
  const ask = Number((currentPrice + 0.00012).toFixed(5));
  const spread = 1.2;

  return (
    <div
      className={`rounded-3xl border-2 border-emerald-500/60 bg-gradient-to-b from-neutral-950 via-neutral-900 to-black shadow-2xl overflow-hidden transition-all duration-300 ${
        isExpanded ? 'w-full max-w-2xl' : 'w-full'
      } ${className}`}
    >
      {/* Top Header Bar */}
      <div className="p-3.5 bg-neutral-900/90 border-b border-neutral-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black">
            <Activity className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs sm:text-sm font-black text-white">
                EUR / USD
              </span>
              <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-mono font-bold border border-emerald-500/30">
                TEMPO REAL
              </span>
            </div>
            <p className="text-[10px] text-neutral-400 font-mono">
              Bolsa Forex & Binárias (M1)
            </p>
          </div>
        </div>

        {/* View mode switcher & controls */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800">
            <button
              onClick={() => setViewMode('liveTicks')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition-all ${
                viewMode === 'liveTicks'
                  ? 'bg-emerald-500 text-black shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Velas M1 Live
            </button>
            <button
              onClick={() => setViewMode('tradingView')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition-all ${
                viewMode === 'tradingView'
                  ? 'bg-emerald-500 text-black shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              TradingView
            </button>
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors"
            title={isExpanded ? 'Reduzir Tamanho' : 'Expandir Gráfico'}
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Main Mini Chart Screen */}
      <div className="p-4 space-y-3">
        
        {/* Real-time Ticker Metrics */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 font-mono text-xs">
          <div className="flex items-baseline gap-2">
            <span className="text-[10px] text-neutral-400 uppercase">Preço Agora:</span>
            <span
              className={`text-lg sm:text-xl font-black transition-colors ${
                lastTickDir === 'up' ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {currentPrice.toFixed(5)}
            </span>
            <span
              className={`text-[10px] font-bold ${
                lastTickDir === 'up' ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {lastTickDir === 'up' ? '▲ Alta' : '▼ Baixa'}
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-neutral-300">
            <span>Bid: <strong className="text-white">{bid.toFixed(5)}</strong></span>
            <span>Ask: <strong className="text-white">{ask.toFixed(5)}</strong></span>
            <span className="text-amber-400">Spread: {spread} pips</span>
          </div>
        </div>

        {/* VIEW 1: HIGH FREQUENCY SVG REAL-TIME CANDLES */}
        {viewMode === 'liveTicks' ? (
          <div className="space-y-3">
            <div className="h-48 sm:h-56 bg-neutral-950/80 rounded-2xl border border-neutral-800/80 p-3 relative flex flex-col justify-between overflow-hidden">
              
              {/* Scanline background */}
              <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_50%,rgba(0,0,0,0.4)_51%)] bg-[length:100%_4px] pointer-events-none opacity-40" />

              {/* Price level lines */}
              <div className="absolute inset-0 flex flex-col justify-between p-3 pointer-events-none opacity-20 text-[9px] font-mono text-neutral-400">
                <div className="border-b border-dashed border-neutral-600 flex justify-between">
                  <span>1.08480</span>
                  <span>Resistência R1</span>
                </div>
                <div className="border-b border-dashed border-neutral-600 flex justify-between">
                  <span>1.08450</span>
                  <span>Média Móvel 20</span>
                </div>
                <div className="border-b border-dashed border-neutral-600 flex justify-between">
                  <span>1.08390</span>
                  <span>Suporte S1</span>
                </div>
              </div>

              {/* Live Candlestick Columns */}
              <div className="relative z-10 grid grid-cols-7 gap-2 sm:gap-3 items-end h-full px-2 py-2">
                {/* Candle 1 */}
                <div className="flex flex-col items-center justify-end h-full">
                  <div className="w-0.5 bg-red-400 h-3" />
                  <div className="w-5 sm:w-8 bg-red-500 rounded-sm h-14 border border-red-400" />
                  <div className="w-0.5 bg-red-400 h-2" />
                  <span className="text-[8px] font-mono text-neutral-500 mt-1">C-1</span>
                </div>

                {/* Candle 2 */}
                <div className="flex flex-col items-center justify-end h-full">
                  <div className="w-0.5 bg-red-400 h-2" />
                  <div className="w-5 sm:w-8 bg-red-500 rounded-sm h-20 border border-red-400" />
                  <div className="w-0.5 bg-red-400 h-4" />
                  <span className="text-[8px] font-mono text-neutral-500 mt-1">C-2</span>
                </div>

                {/* Candle 3 */}
                <div className="flex flex-col items-center justify-end h-full">
                  <div className="w-0.5 bg-neutral-300 h-6" />
                  <div className="w-5 sm:w-8 bg-neutral-200 rounded-sm h-1 border border-neutral-300" />
                  <div className="w-0.5 bg-neutral-300 h-6" />
                  <span className="text-[8px] font-mono text-neutral-500 mt-1">Doji</span>
                </div>

                {/* Candle 4 (Hammer) */}
                <div className="flex flex-col items-center justify-end h-full">
                  <div className="w-0.5 bg-emerald-400 h-1.5" />
                  <div className="w-5 sm:w-8 bg-emerald-500 rounded-sm h-8 border border-emerald-300 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                  <div className="w-0.5 bg-emerald-400 h-14" />
                  <span className="text-[8px] font-mono text-amber-300 mt-1 font-bold">Martelo</span>
                </div>

                {/* Candle 5 (Bullish Engulfing) */}
                <div className="flex flex-col items-center justify-end h-full">
                  <div className="w-0.5 bg-emerald-300 h-4" />
                  <div className="w-5 sm:w-8 bg-emerald-500 rounded-sm h-28 border border-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.7)]" />
                  <div className="w-0.5 bg-emerald-300 h-2" />
                  <span className="text-[8px] font-mono text-emerald-400 mt-1 font-black">Engolfo</span>
                </div>

                {/* Candle 6 (Formation) */}
                <div className="flex flex-col items-center justify-end h-full">
                  <div className="w-0.5 bg-emerald-400 h-3" />
                  <div className="w-5 sm:w-8 bg-emerald-500/90 rounded-sm h-32 border border-emerald-400" />
                  <div className="w-0.5 bg-emerald-400 h-2" />
                  <span className="text-[8px] font-mono text-emerald-300 mt-1">Alta</span>
                </div>

                {/* Candle 7: LIVE FORMING CANDLE (PULSING TICK) */}
                <div className="flex flex-col items-center justify-end h-full relative">
                  <span className="absolute -top-3 text-[8px] font-mono text-emerald-400 font-bold animate-ping">
                    LIVE
                  </span>
                  <div className="w-0.5 bg-emerald-400 h-5" />
                  <div
                    className="w-5 sm:w-8 rounded-sm border-2 border-emerald-300 bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.9)] animate-pulse"
                    style={{
                      height: `${Math.min(130, Math.max(40, 60 + ((currentPrice - 1.084) * 50000)))}px`,
                    }}
                  />
                  <div className="w-0.5 bg-emerald-400 h-2" />
                  <span className="text-[8px] font-mono text-emerald-300 mt-1 font-black">
                    Agora
                  </span>
                </div>
              </div>

              {/* Status bar */}
              <div className="relative z-10 flex items-center justify-between pt-2 border-t border-neutral-800 text-[10px] text-neutral-400 font-mono">
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Ticks Recebidos: {tickCount}
                </span>
                <span>Vela Atual M1: 42s restantes</span>
                <span className="text-amber-400 font-bold">Payout IQ Option: 87%</span>
              </div>
            </div>
          </div>
        ) : (
          /* VIEW 2: TRADINGVIEW EMBEDDED REAL LIVE STREAM */
          <div className="h-60 sm:h-72 rounded-2xl overflow-hidden border border-neutral-800 bg-neutral-950 relative">
            <iframe
              src="https://s.tradingview.com/widgetembed/?symbol=FX%3AEURUSD&interval=1&hidesidetoolbar=1&symboledit=0&saveimage=0&toolbarbg=171717&studies=%5B%5D&theme=dark&style=1&timezone=America%2FSao_Paulo&locale=br"
              className="w-full h-full border-0"
              title="TradingView EUR/USD Live Stream"
              loading="lazy"
            />
          </div>
        )}

        {/* Quick Trade Direction for EUR/USD */}
        <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-neutral-900 to-emerald-950/80 border border-emerald-500/40 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500 text-black flex items-center justify-center font-black text-sm">
              ▲
            </div>
            <div>
              <span className="text-[9px] font-mono text-emerald-400 font-bold block uppercase">
                Sinal Ativo na Vela de 1 Minuto:
              </span>
              <h5 className="text-xs sm:text-sm font-black text-white">
                SUBIR • CALL na Exnova Pro
              </h5>
            </div>
          </div>

          <a
            href="https://exnova.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black flex items-center gap-1 shadow-md transition-transform hover:scale-105"
          >
            <span>Operar M1</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

      </div>
    </div>
  );
};
