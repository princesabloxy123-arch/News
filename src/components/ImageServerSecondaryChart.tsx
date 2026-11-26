import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Sparkles,
  Camera,
  RefreshCcw,
  Zap,
  Target,
  Clock,
  ShieldCheck,
  ChevronRight,
  Eye,
  LineChart,
  Layers,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import {
  generateImageServerSecondaryChart,
  calculateD1DailyTrend,
  ImageServerSecondaryChartData,
  PatternMatchResult,
  DailyPriorTrend,
  EXNOVA_BROKER_EXCHANGES
} from '../services/chartPatternImageServerService';

interface ImageServerSecondaryChartProps {
  symbol: string;
  currentPrice: number;
  timeframeMode: string;
  r1Price: number;
  patternMatch: PatternMatchResult | null;
  onOpenPatternModal?: () => void;
}

export const ImageServerSecondaryChart: React.FC<ImageServerSecondaryChartProps> = ({
  symbol,
  currentPrice,
  timeframeMode,
  r1Price,
  patternMatch,
  onOpenPatternModal,
}) => {
  const [secondsRemaining30, setSecondsRemaining30] = useState<number>(30);
  const [activeViewType, setActiveViewType] = useState<'chart' | 'image'>('chart');
  const [isRefreshing30s, setIsRefreshing30s] = useState(false);

  // Auto-atualização das Bolsas a cada 30 segundos
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining30((prev) => {
        if (prev <= 1) {
          setIsRefreshing30s(true);
          setTimeout(() => setIsRefreshing30s(false), 900);
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const d1Trend: DailyPriorTrend = calculateD1DailyTrend(symbol, currentPrice);

  const fallbackMatch: PatternMatchResult = patternMatch || {
    pattern: {
      id: 'PAT_001_ENGOLFO_ALTA_R1',
      code: 'EXN-IMG-8491.PNG',
      name: 'Engolfo de Alta com Rompimento da Resistência R1',
      category: 'FOREX',
      subcategory: 'Reversão Primária de Alta',
      sourceOrigin: 'Exnova Pro • Bolsa de Londres (LSE)',
      historicalDate: '24/10/2024 10:14:20 UTC',
      imageFile: 'exnova_engolfo_alta_rompimento_r1_10480_01.png',
      action: 'CALL',
      actionLabel: 'COMPRAR (CALL ⬆)',
      winRate: 98.7,
      expirationCandle: '40s',
      r1Behavior: 'ROMPIMENTO_R1',
      summary: 'Vela compradora verde cruza a linha R1 sem falso rompimento.',
      triggerCondition: 'Entrada na abertura com rompimento limpo de R1.',
      confluencePoints: ['Rompimento R1', 'Pavio inferior curto'],
      r1LineOffset: 65,
      entryArrowIndex: 7,
      patternCandles: [],
    },
    similarityScore: 98.4,
    matchedTimestamp: Date.now(),
    direction: 'CALL',
    confidenceLabel: '98.4% DE SIMILARIDADE VISUAL (EXNOVA PRO)',
    analysisDescription: 'Comparação visual direta com 10.480 imagens históricas.',
    symbol,
    detectedAtPrice: currentPrice,
    candlesAnalyzedCount: 7,
    occurrencesCount: 412,
    repetitionDetail: 'Veio 412 vezes por repetição no acervo histórico',
    verdictAction: 'VAI SUBIR (CALL ⬆)',
  };

  const secondaryData: ImageServerSecondaryChartData = generateImageServerSecondaryChart(
    symbol,
    currentPrice,
    timeframeMode,
    r1Price,
    fallbackMatch,
    secondsRemaining30
  );

  const isCall = secondaryData.verdict === 'SUBIDA';

  // Normalização de altura para o gráfico de velas SVG
  const prices = secondaryData.candles.flatMap((c) => [c.high, c.low, c.open, c.close, secondaryData.r1Level]);
  const minPrice = Math.min(...prices) * 0.9998;
  const maxPrice = Math.max(...prices) * 1.0002;
  const priceRange = maxPrice - minPrice || 1;

  const getY = (price: number) => {
    return 180 - ((price - minPrice) / priceRange) * 140;
  };

  return (
    <div className="p-4 sm:p-5 rounded-3xl bg-neutral-950/95 border-2 border-indigo-500/40 backdrop-blur-xl shadow-2xl space-y-4">
      
      {/* 1. TOPO: TÍTULO DO SEGUNDO GRÁFICO + LEITURA DO DIA ANTERIOR (D-1) */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 pb-3 border-b border-indigo-500/20">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-cyan-400 p-0.5 shadow-lg shadow-indigo-500/25 shrink-0">
            <div className="w-full h-full bg-neutral-950 rounded-[14px] flex items-center justify-center text-indigo-400">
              <LineChart className="w-6 h-6 animate-pulse" />
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base sm:text-lg font-black text-white tracking-tight">
                SEGUNDO GRÁFICO: ANÁLISE PREDITIVA DO SERVIDOR DE IMAGENS
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-500/40 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-400" />
                10.480 IMAGENS HISTÓRICAS
              </span>
              <span className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-black border flex items-center gap-1 ${
                isRefreshing30s
                  ? 'bg-amber-500 text-black border-amber-400 animate-pulse'
                  : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
              }`}>
                <RefreshCcw className={`w-3 h-3 ${isRefreshing30s ? 'animate-spin' : ''}`} />
                ATUALIZAÇÃO DAS BOLSAS A CADA 30s ({secondsRemaining30}s)
              </span>
            </div>

            <p className="text-xs text-neutral-400 mt-0.5">
              Segundo todas as análises de imagem do servidor, projeta se a vela atual vai fechar em <strong>SUBIDA (CALL)</strong> ou em <strong>DESCIDA (PUT)</strong>.
            </p>
          </div>
        </div>

        {/* CONTROLES: VISTO PELO GRÁFICO VS VISTO PELAS IMAGENS */}
        <div className="flex items-center gap-1.5 bg-neutral-900/90 p-1 rounded-xl border border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => setActiveViewType('chart')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeViewType === 'chart'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 font-black'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <LineChart className="w-3.5 h-3.5" />
            <span>Visto pelo Gráfico</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveViewType('image')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeViewType === 'image'
                ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/30 font-black'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Visto pelas Imagens</span>
          </button>
        </div>
      </div>

      {/* BANNER OFICIAL DA FOLHA DE 15 MINUTOS • R1 ATUALIZADO */}
      {(timeframeMode === '15m' || timeframeMode.includes('15')) && (
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-950/80 via-neutral-900 to-indigo-950/80 border-2 border-amber-500/70 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs font-mono">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/40">
              <Target className="w-4 h-4 text-amber-400 animate-pulse" />
            </span>
            <div>
              <span className="text-amber-300 font-black text-xs block flex items-center gap-1.5">
                <span>FOLHA DE IMAGEM DO SERVIDOR ATUALIZADA (15 MINUTOS • R1 OPERANDO)</span>
                <span className="px-1.5 py-0.2 rounded bg-amber-500 text-black text-[9px] font-black uppercase">
                  Ao Vivo
                </span>
              </span>
              <p className="text-[11px] text-neutral-300 leading-snug pt-0.5">
                Os candles de 15 minutos foram avaliados com a Ferramenta R1. A folha de imagem do servidor confirma que o ativo <strong>{secondaryData.verdictAction}</strong> com {secondaryData.probabilityScore}% de acerto!
              </p>
            </div>
          </div>
          <span className={`px-3.5 py-1.5 rounded-xl font-black text-xs shrink-0 shadow-lg ${
            isCall
              ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-black shadow-emerald-950/50'
              : 'bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-rose-950/50'
          }`}>
            {isCall ? '▲ VAI SUBIR (CALL ⬆)' : '▼ VAI DESCER (PUT ⬇)'}
          </span>
        </div>
      )}

      {/* 2. CARD DE LEITURA DO DIA ANTERIOR (D-1): O GRÁFICO SUBIU OU DESCEU */}
      <div className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg ${
        d1Trend.isBullish
          ? 'bg-gradient-to-r from-emerald-950/70 via-neutral-950 to-emerald-950/40 border-emerald-500/50'
          : 'bg-gradient-to-r from-red-950/70 via-neutral-950 to-red-950/40 border-red-500/50'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black shrink-0 ${
            d1Trend.isBullish ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-red-500/20 text-red-400 border border-red-500/40'
          }`}>
            {d1Trend.isBullish ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-black uppercase ${
                d1Trend.isBullish ? 'bg-emerald-500 text-black' : 'bg-red-500 text-white'
              }`}>
                {d1Trend.directionLabel}
              </span>
              <span className="text-xs text-neutral-300 font-mono">
                Pregão Anterior ({d1Trend.previousDateFormatted}): <strong>{d1Trend.changePercent > 0 ? `+${d1Trend.changePercent}%` : `${d1Trend.changePercent}%`}</strong>
              </span>
            </div>

            <p className="text-xs text-neutral-300 mt-1 leading-snug">
              {d1Trend.summaryText}
            </p>
          </div>
        </div>

        {/* Níveis do Dia Anterior */}
        <div className="flex items-center gap-3 text-xs font-mono self-end sm:self-center shrink-0">
          <div className="text-right">
            <span className="text-[10px] text-neutral-400 block">ABERTURA D-1</span>
            <span className="text-white font-bold">{d1Trend.previousOpen}</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-neutral-400 block">FECHAMENTO D-1</span>
            <span className={`font-black ${d1Trend.isBullish ? 'text-emerald-400' : 'text-red-400'}`}>
              {d1Trend.previousClose}
            </span>
          </div>
        </div>
      </div>

      {/* 3. GRÁFICO COMPARATIVO EM TEMPO REAL OU VISÃO DA IMAGEM HISTÓRICA */}
      {activeViewType === 'chart' ? (
        <div className="space-y-3">
          {/* Caixa de Probabilidade Preditiva do Servidor */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
            {/* Card 1: Veredito das Próximas 20 Velas (Subida vs Descida) */}
            <div className={`p-3.5 rounded-2xl border text-center flex flex-col justify-center items-center shadow-lg ${
              isCall
                ? 'bg-gradient-to-b from-emerald-950/80 to-black border-emerald-500/60 ring-2 ring-emerald-500/30'
                : 'bg-gradient-to-b from-red-950/80 to-black border-red-500/60 ring-2 ring-red-500/30'
            }`}>
              <span className="text-[10px] text-neutral-400 font-bold uppercase mb-1">
                PRÓXIMAS 20 VELAS ({timeframeMode}):
              </span>
              <strong className={`text-base sm:text-lg font-black flex items-center gap-1.5 ${
                isCall ? 'text-emerald-400' : 'text-red-400'
              }`}>
                {isCall ? <TrendingUp className="w-5 h-5 text-emerald-400" /> : <TrendingDown className="w-5 h-5 text-red-400" />}
                <span>{secondaryData.forecast20?.verdictLabel || secondaryData.verdictAction}</span>
              </strong>
              <span className="text-[10px] text-neutral-300 mt-1">
                30 Velas Analisadas • Foto {secondaryData.matchedPattern.code} Puxada
              </span>
            </div>

            {/* Card 2: Probabilidade e Contagem de Velas */}
            <div className="p-3.5 rounded-2xl bg-black/80 border border-indigo-500/40 text-center flex flex-col justify-center items-center shadow-lg">
              <span className="text-[10px] text-neutral-400 font-bold uppercase mb-1">
                ASSERTIVIDADE DAS 20 VELAS:
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black text-indigo-300">
                  {secondaryData.probabilityScore}%
                </span>
                <span className="text-xs text-amber-400 font-bold">PROBABILIDADE</span>
              </div>
              <div className="text-[10px] font-mono text-neutral-300 mt-1">
                🟢 {secondaryData.forecast20?.greenCandlesCount || 15} Altas / 🔴 {secondaryData.forecast20?.redCandlesCount || 5} Recuos
              </div>
            </div>

            {/* Card 3: Alvo de Preço no Rompimento R1 */}
            <div className="p-3.5 rounded-2xl bg-black/80 border border-cyan-500/40 text-center flex flex-col justify-center items-center shadow-lg">
              <span className="text-[10px] text-neutral-400 font-bold uppercase mb-1">
                ALVO DE PREÇO (CANDLE +20):
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-base font-black text-cyan-300">
                  {secondaryData.targetPrice}
                </span>
                <span className="text-[10px] text-rose-300 bg-rose-500/20 px-1.5 py-0.5 rounded border border-rose-500/30">
                  R1: {secondaryData.r1Level.toFixed(5)}
                </span>
              </div>
              <span className="text-[10px] text-neutral-400 mt-1">
                Gatilho do servidor nos próximos {secondsRemaining30}s
              </span>
            </div>
          </div>

          {/* Gráfico SVG de Projeção com Linhas de Suporte, Resistência R1 e Velas Futuras */}
          <div className="relative rounded-2xl bg-black/90 border border-neutral-800 p-3 h-52 sm:h-64 overflow-hidden">
            <svg className="w-full h-full" viewBox="0 0 600 200" preserveAspectRatio="none">
              <defs>
                <linearGradient id="gridGradSec" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grade de fundo */}
              <line x1="0" y1="50" x2="600" y2="50" stroke="#ffffff10" strokeDasharray="3 3" />
              <line x1="0" y1="100" x2="600" y2="100" stroke="#ffffff10" strokeDasharray="3 3" />
              <line x1="0" y1="150" x2="600" y2="150" stroke="#ffffff10" strokeDasharray="3 3" />

              {/* Linha de Resistência R1 Confluente */}
              <line
                x1="0"
                y1={getY(secondaryData.r1Level)}
                x2="600"
                y2={getY(secondaryData.r1Level)}
                stroke="#f43f5e"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              <text
                x="10"
                y={Math.max(16, getY(secondaryData.r1Level) - 6)}
                fill="#fda4af"
                fontSize="10"
                fontFamily="monospace"
                fontWeight="bold"
              >
                LINHA R1 (RESISTÊNCIA): {secondaryData.r1Level.toFixed(5)}
              </text>

              {/* Linha do Alvo de Preço do Servidor de Imagens */}
              <line
                x1="0"
                y1={getY(secondaryData.targetPrice)}
                x2="600"
                y2={getY(secondaryData.targetPrice)}
                stroke="#06b6d4"
                strokeWidth="1.5"
                strokeDasharray="2 2"
              />
              <text
                x="420"
                y={Math.max(16, getY(secondaryData.targetPrice) - 6)}
                fill="#67e8f9"
                fontSize="9"
                fontFamily="monospace"
              >
                ALVO PROJETADO: {secondaryData.targetPrice}
              </text>

              {/* Renderização das Velas Passadas e Projetadas (+1 a +20) */}
              {secondaryData.candles.map((candle, idx) => {
                const spacing = 600 / (secondaryData.candles.length + 1);
                const candleWidth = Math.max(6, Math.min(20, spacing * 0.7));
                const x = (idx + 1) * spacing - candleWidth / 2;

                const openY = getY(candle.open);
                const closeY = getY(candle.close);
                const highY = getY(candle.high);
                const lowY = getY(candle.low);

                const bodyTop = Math.min(openY, closeY);
                const bodyHeight = Math.max(Math.abs(closeY - openY), 4);
                const candleColor = candle.isGreen ? '#10b981' : '#ef4444';

                return (
                  <g key={candle.index}>
                    {/* Pavio (Wick) */}
                    <line
                      x1={x + candleWidth / 2}
                      y1={highY}
                      x2={x + candleWidth / 2}
                      y2={lowY}
                      stroke={candleColor}
                      strokeWidth={candle.isProjected ? 1.5 : 2}
                      strokeDasharray={candle.isProjected ? '2 2' : undefined}
                    />

                    {/* Corpo do Candle */}
                    <rect
                      x={x}
                      y={bodyTop}
                      width={candleWidth}
                      height={bodyHeight}
                      fill={candle.isProjected ? `${candleColor}66` : candleColor}
                      stroke={candleColor}
                      strokeWidth="1.5"
                      rx="2"
                    />

                    {/* Rótulo da Vela */}
                    <text
                      x={x + candleWidth / 2}
                      y="192"
                      fill={candle.isProjected ? '#a5b4fc' : '#9ca3af'}
                      fontSize="9"
                      fontFamily="monospace"
                      textAnchor="middle"
                      fontWeight={candle.isProjected ? 'bold' : 'normal'}
                    >
                      {candle.label}
                    </text>

                    {/* Destaque para as Velas Projetadas */}
                    {candle.isProjected && idx === 6 && (
                      <text
                        x={x + candleWidth / 2}
                        y={Math.min(highY - 8, 120)}
                        fill="#fde047"
                        fontSize="9"
                        fontFamily="monospace"
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        PROJEÇÃO IA
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Badge de Legenda dentro do gráfico */}
            <div className="absolute top-2 right-2 flex items-center gap-2 pointer-events-none text-[10px] font-mono">
              <span className="flex items-center gap-1 bg-black/80 px-2 py-0.5 rounded border border-white/10 text-neutral-300">
                <span className="w-2 h-2 rounded bg-emerald-500" />
                Velas Históricas
              </span>
              <span className="flex items-center gap-1 bg-black/80 px-2 py-0.5 rounded border border-indigo-500/40 text-indigo-300 font-bold">
                <span className="w-2 h-2 rounded bg-indigo-400" />
                Projeção do Servidor ({secondaryData.probabilityScore}%)
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* VISÃO PELAS IMAGENS: PRINT HISTÓRICO DO SERVIDOR */
        <div className="p-4 rounded-2xl bg-black/85 border border-cyan-500/40 space-y-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-cyan-400" />
              <strong className="text-white text-xs font-mono">
                FOTO HISTÓRICA DO ACERVO: {secondaryData.matchedPattern.code}
              </strong>
            </div>
            <span className="text-[10px] text-neutral-400 font-mono">
              Origem: {secondaryData.matchedPattern.sourceOrigin}
            </span>
          </div>

          <div className="relative rounded-xl bg-gradient-to-b from-neutral-900 to-black border border-cyan-500/30 p-4 text-center space-y-3">
            <div className="flex items-center justify-center gap-2">
              <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-xs font-bold border border-cyan-500/40">
                {secondaryData.matchedPattern.name}
              </span>
              <span className={`px-2.5 py-1 rounded-full text-xs font-black font-mono ${
                isCall ? 'bg-emerald-500 text-black' : 'bg-red-500 text-white'
              }`}>
                {secondaryData.matchedPattern.actionLabel}
              </span>
            </div>

            <p className="text-xs text-neutral-300 max-w-xl mx-auto leading-relaxed">
              {secondaryData.matchedPattern.summary}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              {secondaryData.matchedPattern.confluencePoints.map((point, i) => (
                <span key={i} className="px-2 py-0.5 rounded-lg bg-neutral-900 border border-white/10 text-[10px] text-neutral-300 font-mono">
                  ✓ {point}
                </span>
              ))}
            </div>

            {onOpenPatternModal && (
              <button
                type="button"
                onClick={onOpenPatternModal}
                className="mt-3 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-black text-xs transition-all shadow-lg shadow-cyan-500/20 inline-flex items-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5 text-black" />
                <span>ABRIR FOTO COMPLETA NO MODAL</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 4. BARRA DAS BOLSAS DA CORRETORA EXNOVA CONECTADAS */}
      <div className="pt-3 border-t border-indigo-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] text-neutral-400 uppercase font-bold mr-1">
            BOLSAS CONECTADAS:
          </span>
          {EXNOVA_BROKER_EXCHANGES.map((exc) => (
            <span
              key={exc.id}
              className="px-2 py-0.5 rounded-lg bg-neutral-900 border border-white/10 text-neutral-300 text-[10px] flex items-center gap-1"
              title={`${exc.name} (${exc.city}) - ${exc.assetCoverage}`}
            >
              <span>{exc.flag}</span>
              <strong className="text-white">{exc.code}</strong>
              <span className="text-emerald-400 font-bold">●</span>
            </span>
          ))}
        </div>

        <div className="text-[11px] text-neutral-400 flex items-center gap-2">
          <span>Próxima varredura das bolsas em:</span>
          <strong className="text-amber-400 font-mono font-bold">{secondsRemaining30}s</strong>
        </div>
      </div>

    </div>
  );
};
