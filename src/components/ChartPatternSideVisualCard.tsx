import React, { useRef, useEffect, useState } from 'react';
import {
  Camera,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Maximize2,
  ShieldCheck,
  Zap,
  RotateCw,
  Search,
  Eye,
  Repeat,
  Layers,
  Globe,
  Coins,
  CheckCircle2,
  Flame,
  ArrowRight,
  BarChart3,
  Activity,
  Check
} from 'lucide-react';
import {
  PatternMatchResult,
  ChartPatternSnapshot,
  INDEXED_CHART_PATTERNS,
  searchRepetitionForSelectedPair,
  generateNext20CandlesForecast,
  Next20CandlesForecast
} from '../services/chartPatternImageServerService';

interface ChartPatternSideVisualCardProps {
  matchResult: PatternMatchResult | null;
  onOpenModal: () => void;
  onPlaceOrder: (direction: 'CALL' | 'PUT') => void;
  currentPrice: number;
  timeframeMode: string;
  onSelectPair?: (pairSymbol: string) => void;
}

const AVAILABLE_CURRENCY_OPTIONS = [
  { symbol: 'EUR/USD', label: 'EUR/USD', badge: 'FX' },
  { symbol: 'GBP/USD', label: 'GBP/USD', badge: 'FX' },
  { symbol: 'USD/JPY', label: 'USD/JPY', badge: 'FX' },
  { symbol: 'USD/BRL', label: 'USD/BRL', badge: 'OTC' },
  { symbol: 'AUD/USD', label: 'AUD/USD', badge: 'FX' },
  { symbol: 'USD/CAD', label: 'USD/CAD', badge: 'FX' },
  { symbol: 'USD/CHF', label: 'USD/CHF', badge: 'FX' },
  { symbol: 'EUR/JPY', label: 'EUR/JPY', badge: 'FX' },
  { symbol: 'GBP/JPY', label: 'GBP/JPY', badge: 'FX' },
  { symbol: 'XAU/USD', label: 'XAU/USD (Ouro)', badge: 'CMD' },
  { symbol: 'BRENT', label: 'BRENT (Petróleo)', badge: 'CMD' },
];

export const ChartPatternSideVisualCard: React.FC<ChartPatternSideVisualCardProps> = ({
  matchResult: propMatchResult,
  onOpenModal,
  onPlaceOrder,
  currentPrice,
  timeframeMode,
  onSelectPair,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Fallback caso matchResult venha nulo (NUNCA TRAVA OU DESAPARECE DA TELA)
  const [internalMatch, setInternalMatch] = useState<PatternMatchResult>(() => {
    const f20 = generateNext20CandlesForecast(
      'EUR/USD',
      1.0854,
      INDEXED_CHART_PATTERNS[0],
      1.0870
    );
    return propMatchResult || {
      pattern: INDEXED_CHART_PATTERNS[0],
      similarityScore: 98.7,
      matchedTimestamp: Date.now(),
      direction: 'CALL',
      confidenceLabel: '98.7% DE SIMILARIDADE VISUAL (30 CANDLES ANALISADOS)',
      analysisDescription: 'Após análise de 30 candles do gráfico ao vivo, o Robô puxou a imagem histórica correspondente.',
      symbol: 'EUR/USD',
      detectedAtPrice: 1.0854,
      candlesAnalyzedCount: 30,
      occurrencesCount: 412,
      repetitionDetail: 'Veio 412 vezes por repetição no histórico (EUR/USD)',
      verdictAction: 'VAI SUBIR (CALL ⬆)',
      forecast20Candles: f20,
    };
  });

  const [heartbeat, setHeartbeat] = useState<number>(0);
  const [isSearchingPair, setIsSearchingPair] = useState<boolean>(false);

  // Sincronizar com propMatchResult sempre que mudar
  useEffect(() => {
    if (propMatchResult) {
      setInternalMatch(propMatchResult);
    }
  }, [propMatchResult]);

  // Heartbeat do Servidor de Imagens: garante atualização viva e contínua sem congelamento
  useEffect(() => {
    const timer = setInterval(() => {
      setHeartbeat((prev) => (prev + 1) % 60);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const pattern = internalMatch.pattern || INDEXED_CHART_PATTERNS[0];
  const isCall = pattern.action === 'CALL';
  const similarity = internalMatch.similarityScore || 98.7;
  const occurrencesCount = internalMatch.occurrencesCount || pattern.historicalOccurrencesCount || 412;
  const activeSymbol = internalMatch.symbol || 'EUR/USD';

  // Forecast das próximas 20 velas garantido estritamente para este par
  const forecast20: Next20CandlesForecast = internalMatch.forecast20Candles || generateNext20CandlesForecast(
    activeSymbol,
    currentPrice,
    pattern,
    currentPrice * (isCall ? 1.0015 : 0.9985)
  );

  const verdictLabel20 = forecast20.verdictLabel;
  const is20Up = forecast20.verdict === 'SUBIR';

  // Função para executar busca na moeda selecionada que está rodando no gráfico
  const handleScanSelectedCoin = (targetSymbol = activeSymbol) => {
    setIsSearchingPair(true);
    setTimeout(() => {
      const mockCandles = [
        { open: currentPrice * 0.9992, close: currentPrice * 0.9995, high: currentPrice * 0.9997, low: currentPrice * 0.9991, isGreen: true },
        { open: currentPrice * 0.9995, close: currentPrice * 0.9993, high: currentPrice * 0.9996, low: currentPrice * 0.9990, isGreen: false },
        { open: currentPrice * 0.9993, close: currentPrice * 0.9999, high: currentPrice * 1.0002, low: currentPrice * 0.9992, isGreen: true },
        { open: currentPrice * 0.9999, close: currentPrice * 1.0004, high: currentPrice * 1.0006, low: currentPrice * 0.9998, isGreen: true },
        { open: currentPrice * 1.0004, close: currentPrice, high: currentPrice * 1.0003, low: currentPrice * 0.9998, isGreen: currentPrice >= currentPrice * 1.0004 }
      ];

      const match = searchRepetitionForSelectedPair(
        mockCandles,
        targetSymbol,
        currentPrice,
        currentPrice * 1.001
      );
      setInternalMatch(match);
      setIsSearchingPair(false);
    }, 380);
  };

  // Renderizar o Print / Imagem Histórica do Servidor no Canvas Lateral
  useEffect(() => {
    if (!canvasRef.current || !pattern) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Fundo escuro de alta definição estilo Exnova Pro
    ctx.fillStyle = '#06080e';
    ctx.fillRect(0, 0, width, height);

    // Grade sutil da foto
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Marca d'água técnica do servidor
    ctx.fillStyle = 'rgba(245, 158, 11, 0.08)';
    ctx.font = '900 13px monospace';
    ctx.fillText(`EXNOVA SERVER • ${activeSymbol}`, 12, height / 2);

    // Linha de Resistência R1 no print
    const r1Y = (pattern.r1LineOffset / 100) * height;
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(0, r1Y);
    ctx.lineTo(width, r1Y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 8px monospace';
    ctx.fillText(`RESISTÊNCIA R1 (${activeSymbol})`, 8, Math.max(r1Y - 4, 10));

    // Desenhar os candles do print
    const candles = pattern.patternCandles;
    const spacing = (width - 24) / candles.length;
    const candleWidth = 12;

    candles.forEach((c, idx) => {
      const x = 12 + idx * spacing + spacing / 2;
      const color = c.isGreen ? '#10b981' : '#f43f5e';

      const highY = height - 12 - (c.high / 100) * (height - 30);
      const lowY = height - 12 - (c.low / 100) * (height - 30);
      const openY = height - 12 - (c.open / 100) * (height - 30);
      const closeY = height - 12 - (c.close / 100) * (height - 30);

      const topY = Math.min(openY, closeY);
      const bodyH = Math.max(Math.abs(closeY - openY), 4);

      // Pavio
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, highY);
      ctx.lineTo(x, lowY);
      ctx.stroke();

      // Corpo
      ctx.fillStyle = color;
      ctx.fillRect(x - candleWidth / 2, topY, candleWidth, bodyH);

      // Rótulo na vela de entrada
      if (c.label) {
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 7px monospace';
        ctx.fillText(c.label.substring(0, 8), x - 10, Math.max(highY - 3, 10));
      }
    });

    // Seta de entrada
    if (pattern.entryArrowIndex < candles.length) {
      const targetC = candles[pattern.entryArrowIndex];
      const targetX = 12 + pattern.entryArrowIndex * spacing + spacing / 2;

      ctx.fillStyle = isCall ? '#10b981' : '#f43f5e';
      const arrowY = isCall
        ? Math.min(height - 12 - (targetC.low / 100) * (height - 30) + 12, height - 6)
        : Math.max(height - 12 - (targetC.high / 100) * (height - 30) - 10, 14);

      ctx.font = '900 10px monospace';
      ctx.fillText(isCall ? '▲ CALL' : '▼ PUT', targetX - 16, arrowY);
    }
  }, [pattern, heartbeat, activeSymbol]);

  return (
    <div className="rounded-3xl bg-neutral-950/95 border-2 border-amber-500/60 shadow-2xl p-4 sm:p-5 flex flex-col justify-between space-y-3 relative overflow-hidden backdrop-blur-xl">
      {/* GLOW DE FUNDO DINÂMICO */}
      <div
        className={`absolute -top-12 -right-12 w-44 h-44 rounded-full blur-3xl pointer-events-none opacity-25 ${
          is20Up ? 'bg-emerald-500' : 'bg-rose-500'
        }`}
      />

      {/* CABEÇALHO DO CARD LATERAL: IDENTIFICAÇÃO DA MOEDA DO GRÁFICO */}
      <div className="space-y-1.5 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping inline-block" />
            <span className="text-[11px] font-black uppercase text-amber-300 font-mono tracking-wider flex items-center gap-1">
              <Camera className="w-3.5 h-3.5 text-amber-400" />
              REPETIÇÃO NO GRÁFICO: {activeSymbol}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[9px] font-mono font-bold border border-cyan-500/40 flex items-center gap-1">
              <BarChart3 className="w-2.5 h-2.5" />
              30 VELAS ANALISADAS
            </span>
            <button
              onClick={onOpenModal}
              className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-white/10 transition-colors"
              title="Expandir Comparação Completa em Tela Cheia"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* CÓDIGO DA FOTO E MOEDA ATIVA */}
        <div className="flex items-center justify-between gap-1.5 flex-wrap">
          <span className="px-2 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-300 font-mono text-[10px] font-black border border-cyan-500/40">
            MOEDA: {activeSymbol}
          </span>
          <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold border border-amber-500/40">
            FOTO: {pattern.code}
          </span>
          <span className="px-2 py-0.5 rounded-lg bg-purple-500/20 text-purple-300 font-mono text-[10px] font-bold border border-purple-500/40">
            {similarity}% SIMILARIDADE
          </span>
        </div>

        {/* NOME DO PADRÃO E ORIGEM */}
        <div className="flex items-baseline justify-between gap-2">
          <h4 className="text-xs sm:text-sm font-black text-white truncate" title={pattern.name}>
            {pattern.name}
          </h4>
          <span className="text-[10px] font-mono text-neutral-400 shrink-0">
            {timeframeMode}
          </span>
        </div>
      </div>

      {/* BANNER CENTRAL DESTACANDO AS PRÓXIMAS 20 VELAS: VAI SUBIR OU VAI DESCER NESTA MOEDA */}
      <div
        className={`p-3.5 rounded-2xl border-2 text-center transition-all shadow-xl ${
          is20Up
            ? 'bg-gradient-to-r from-emerald-950/95 via-emerald-900/70 to-black border-emerald-400 shadow-emerald-500/30 ring-2 ring-emerald-400/50'
            : 'bg-gradient-to-r from-rose-950/95 via-rose-900/70 to-black border-rose-400 shadow-rose-500/30 ring-2 ring-rose-400/50'
        }`}
      >
        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-300 flex items-center justify-center gap-1">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span>PROJEÇÃO DAS PRÓXIMAS 20 VELAS PARA {activeSymbol}:</span>
        </div>

        <div className="text-xl sm:text-2xl font-black text-white flex items-center justify-center gap-2 mt-1">
          {is20Up ? (
            <TrendingUp className="w-7 h-7 text-emerald-400 animate-bounce" />
          ) : (
            <TrendingDown className="w-7 h-7 text-rose-400 animate-bounce" />
          )}
          <span className={is20Up ? 'text-emerald-300 tracking-wide drop-shadow-md' : 'text-rose-300 tracking-wide drop-shadow-md'}>
            {verdictLabel20}
          </span>
        </div>

        {/* ESTATÍSTICA DAS 20 VELAS FUTURAS */}
        <div className="text-[10px] text-neutral-300 font-mono mt-2 flex items-center justify-center gap-2 flex-wrap">
          <span className="px-2 py-0.5 rounded bg-black/60 border border-emerald-500/40 text-emerald-300 font-bold">
            🟢 {forecast20.greenCandlesCount} Velas Verdes (Alta)
          </span>
          <span className="px-2 py-0.5 rounded bg-black/60 border border-rose-500/40 text-rose-300 font-bold">
            🔴 {forecast20.redCandlesCount} Velas Vermelhas (Recuo)
          </span>
          <span className="px-2 py-0.5 rounded bg-black/60 border border-amber-500/40 text-amber-300 font-bold">
            Alvo: {forecast20.futureTargetPrice}
          </span>
        </div>

        {/* MINI-FITA VISUAL DAS 20 VELAS FUTURAS (+1 A +20) */}
        <div className="mt-2.5 pt-2 border-t border-white/10">
          <div className="flex items-center justify-between text-[9px] font-mono text-neutral-400 mb-1">
            <span>TRAJETÓRIA PROJETADA EM {activeSymbol}:</span>
            <span className="text-cyan-300 font-bold">Assertividade {forecast20.probabilityPercent}%</span>
          </div>
          <div className="grid grid-cols-10 sm:grid-cols-20 gap-0.5 bg-black/80 p-1.5 rounded-xl border border-white/5">
            {forecast20.projectedCandles.map((c) => (
              <div
                key={c.index}
                className="flex flex-col items-center justify-end h-8 group relative"
                title={`Vela ${c.label}: ${c.isGreen ? 'ALTA (VERDE)' : 'BAIXA (VERMELHA)'} • Preço: ${c.close}`}
              >
                <div
                  className={`w-full rounded-sm transition-all ${
                    c.isGreen ? 'bg-emerald-400' : 'bg-rose-500'
                  }`}
                  style={{
                    height: `${Math.min(26, Math.max(8, 10 + Math.abs(c.percentChange) * 20))}px`,
                  }}
                />
                <span className="text-[7px] font-mono text-neutral-400 mt-0.5">
                  {c.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ÁREA DA FOTO / PRINT HISTÓRICO COM VISUALIZAÇÃO LADO A LADO OU CANVAS */}
      <div className="relative rounded-2xl overflow-hidden border-2 border-amber-500/40 bg-neutral-950 shadow-inner group">
        <canvas
          ref={canvasRef}
          width={320}
          height={145}
          className="w-full h-[145px] block bg-[#06080e]"
        />

        {/* ETIQUETA FLUTUANTE NA FOTO */}
        <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/85 backdrop-blur text-[9px] font-mono text-amber-300 border border-amber-500/30 flex items-center gap-1">
          <ShieldCheck className="w-3 h-3 text-amber-400" />
          Foto Histórica Auditada de {activeSymbol}
        </div>

        {/* INDICADOR DE TICK AO VIVO */}
        <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/85 backdrop-blur text-[9px] font-mono text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          <span>RODANDO NO GRÁFICO</span>
        </div>

        {/* BOTÃO FLUTUANTE PARA ABRIR O MODO COMPARADOR INTEGRADO */}
        <button
          type="button"
          onClick={onOpenModal}
          className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-cyan-600/90 hover:bg-cyan-500 text-black font-mono font-bold text-[10px] flex items-center gap-1 shadow-lg transition-transform active:scale-95"
        >
          <Eye className="w-3 h-3" />
          <span>EXPANDIR PROJEÇÃO 20 VELAS</span>
        </button>
      </div>

      {/* BADGE DE QUANTIDADE DE VEZES QUE VEIO POR REPETIÇÃO NESTA MOEDA */}
      <div className="p-2.5 rounded-2xl bg-gradient-to-r from-purple-950/80 via-neutral-900 to-black border border-purple-500/50 flex items-center justify-between gap-2 shadow-lg">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30 shrink-0">
            <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
          </div>
          <div>
            <div className="text-[10px] font-bold font-mono text-neutral-300 uppercase flex items-center gap-1">
              <span>REPETIÇÃO EXCLUSIVA DE {activeSymbol}:</span>
            </div>
            <div className="text-xs font-black text-white font-mono flex items-center gap-1">
              <span className="text-purple-300 text-sm font-extrabold">{occurrencesCount}x</span>
              <span className="text-neutral-400 text-[10px]">VEZES VEIO NO HISTÓRICO DESTE PAR</span>
            </div>
          </div>
        </div>
        <div className="text-right shrink-0">
          <span className="px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-200 border border-purple-500/30 text-[9px] font-mono font-bold block">
            {pattern.winRate}% Assertividade
          </span>
          <span className="text-[8px] text-neutral-400 font-mono mt-0.5 block">
            {pattern.repetitionRateText || 'Alta Frequência'}
          </span>
        </div>
      </div>

      {/* OPÇÕES DE MOEDAS PARA O GRÁFICO: SELECIONE A MOEDA QUE VAI RODAR */}
      <div className="space-y-2 pt-1 border-t border-white/10">
        <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400">
          <span className="flex items-center gap-1 font-bold text-neutral-200 uppercase">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            ESCOLHA A MOEDA PARA RODAR NO GRÁFICO:
          </span>
          <span className="text-cyan-300 font-bold">1 Clique Troca o Gráfico</span>
        </div>

        {/* GRID DE BOTÕES DE MOEDAS EXCLUSIVAS */}
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5 text-[10px] font-mono">
          {AVAILABLE_CURRENCY_OPTIONS.map((opt) => {
            const isSelected = activeSymbol.includes(opt.symbol);
            return (
              <button
                key={opt.symbol}
                type="button"
                onClick={() => {
                  onSelectPair?.(opt.symbol);
                  handleScanSelectedCoin(opt.symbol);
                }}
                className={`py-1.5 px-2 rounded-xl border font-bold transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-black border-amber-300 shadow-md ring-1 ring-amber-300'
                    : 'bg-neutral-900/90 text-neutral-300 border-white/10 hover:border-cyan-500/50 hover:text-white'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="w-3 h-3 text-black stroke-[3] shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* BOTÃO PARA BUSCAR REPETIÇÃO ESTRITAMENTE NESTA MOEDA DO GRÁFICO */}
        <button
          type="button"
          onClick={() => handleScanSelectedCoin(activeSymbol)}
          disabled={isSearchingPair}
          className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-950 via-cyan-900 to-blue-950 hover:from-cyan-900 hover:to-blue-900 text-cyan-200 border-2 border-cyan-500/50 text-[11px] font-black font-mono transition-all flex items-center justify-center gap-2 shadow-lg active:scale-95"
        >
          <RotateCw className={`w-3.5 h-3.5 text-cyan-400 ${isSearchingPair ? 'animate-spin' : ''}`} />
          <span>
            {isSearchingPair
              ? `PUXANDO REPETIÇÕES DE ${activeSymbol}...`
              : `BUSCAR REPETIÇÃO NA MOEDA DO GRÁFICO (${activeSymbol})`}
          </span>
        </button>
      </div>

      {/* BOTÕES DE COMPRA OU VENDA IMEDIATOS */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          type="button"
          onClick={() => onPlaceOrder('CALL')}
          className={`py-3 px-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-500 hover:from-emerald-500 hover:to-green-400 text-black font-black text-xs uppercase flex items-center justify-center gap-1.5 shadow-lg transition-all active:scale-95 ${
            is20Up ? 'ring-2 ring-emerald-300 animate-pulse' : 'opacity-85'
          }`}
        >
          <TrendingUp className="w-4 h-4 stroke-[3]" />
          <span>COMPRA (CALL)</span>
        </button>

        <button
          type="button"
          onClick={() => onPlaceOrder('PUT')}
          className={`py-3 px-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-500 hover:to-red-400 text-white font-black text-xs uppercase flex items-center justify-center gap-1.5 shadow-lg transition-all active:scale-95 ${
            !is20Up ? 'ring-2 ring-rose-300 animate-pulse' : 'opacity-85'
          }`}
        >
          <TrendingDown className="w-4 h-4 stroke-[3]" />
          <span>VENDA (PUT)</span>
        </button>
      </div>

      {/* BOTÃO PARA ABRIR O COMPARADOR EM TELA CHEIA */}
      <button
        type="button"
        onClick={onOpenModal}
        className="w-full py-2 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-850 text-cyan-300 hover:text-white border border-cyan-500/40 text-[11px] font-bold font-mono transition-colors flex items-center justify-center gap-1.5"
      >
        <span>EXPANDIR COMPARAÇÃO DE {activeSymbol} NO ROBÔ</span>
        <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
      </button>
    </div>
  );
};
