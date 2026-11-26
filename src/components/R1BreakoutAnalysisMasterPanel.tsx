import React, { useState } from 'react';
import {
  Target,
  TrendingUp,
  TrendingDown,
  Activity,
  Sparkles,
  Zap,
  BarChart3,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Flame,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Bell
} from 'lucide-react';
import { R1BreakoutDetailedStats } from '../services/luxAlgoSRService';

interface R1BreakoutAnalysisMasterPanelProps {
  stats?: R1BreakoutDetailedStats;
  currentSymbol: string;
  decimals?: number;
  timeframeMode?: string;
  onOpenImageServerModal?: () => void;
  onPlaceOrder?: (dir: 'CALL' | 'PUT') => void;
  playSound?: (freq: number, type: OscillatorType, dur: number) => void;
}

export const R1BreakoutAnalysisMasterPanel: React.FC<R1BreakoutAnalysisMasterPanelProps> = ({
  stats,
  currentSymbol,
  decimals = 5,
  timeframeMode = '15m',
  onOpenImageServerModal,
  onPlaceOrder,
  playSound,
}) => {
  const [showFutureCandlesList, setShowFutureCandlesList] = useState(false);

  if (!stats) return null;

  const isUpDominant = stats.dominantSumDirection === 'UP';

  return (
    <div className="rounded-3xl bg-neutral-950/95 border-2 border-amber-500/60 shadow-2xl p-4 sm:p-5 space-y-4 backdrop-blur-xl relative overflow-hidden">
      {/* Luz ambiente de fundo */}
      <div
        className={`absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none ${
          isUpDominant ? 'bg-emerald-500' : 'bg-red-500'
        }`}
      />

      {/* 1. CABEÇALHO DO MASTER PAINEL R1 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10 relative">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-500 to-yellow-400 p-0.5 shadow-lg shadow-amber-500/20 shrink-0">
            <div className="w-full h-full bg-neutral-950 rounded-[14px] flex items-center justify-center text-amber-400">
              <Target className="w-5 h-5 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-white font-mono tracking-tight flex items-center gap-1.5">
                <span>FERRAMENTA R1 • LUXALGO BREAKS</span>
                <span className="px-2 py-0.5 rounded bg-amber-500 text-black text-[9px] font-mono font-black">
                  120 VELAS AVALIADAS ({timeframeMode.toUpperCase()})
                </span>
              </h3>
            </div>
            <p className="text-[11px] text-neutral-400 font-mono">
              Folha de 15 Minutos • 70 Candles Anteriores + 50 Atuais • Resposta: <strong className={isUpDominant ? 'text-emerald-400' : 'text-red-400'}>{isUpDominant ? 'VAI SUBIR (CALL ⬆)' : 'VAI DESCER (PUT ⬇)'}</strong>
            </p>
          </div>
        </div>

        {/* Botão de Puxar Imagem do Servidor */}
        <div className="flex items-center gap-2">
          {onOpenImageServerModal && (
            <button
              type="button"
              onClick={() => {
                onOpenImageServerModal();
                playSound?.(750, 'sine', 0.1);
              }}
              className="py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 hover:from-cyan-400 hover:to-teal-300 text-black font-black text-xs font-mono flex items-center gap-1.5 shadow-md shadow-cyan-500/25 transition-transform hover:scale-102 active:scale-98"
            >
              <ImageIcon className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Puxar Imagem Rompimento R1</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. GRADE COMPARATIVA: 70 ANTERIORES VS 50 ATUAIS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono">
        {/* BLOCO 1: 70 CANDLES ANTERIORES */}
        <div className="p-3.5 rounded-2xl bg-black/60 border border-white/10 space-y-2">
          <div className="flex items-center justify-between pb-1 border-b border-white/10">
            <span className="text-[11px] font-black text-amber-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>70 CANDLES ANTERIORES:</span>
            </span>
            <span className="text-[10px] text-neutral-400">
              Velas -120 a -51
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center pt-1">
            <div className="p-2 rounded-xl bg-emerald-950/40 border border-emerald-500/30">
              <span className="text-[9px] text-emerald-300 block font-bold">ROMPIMENTOS P/ CIMA (R1):</span>
              <span className="text-xl font-black text-emerald-400">
                {stats.breaksUp70}x
              </span>
              <span className="text-[9px] text-neutral-400 block mt-0.5">
                Taxa: {stats.upRatio70Percent}%
              </span>
            </div>

            <div className="p-2 rounded-xl bg-red-950/40 border border-red-500/30">
              <span className="text-[9px] text-red-300 block font-bold">ROMPIMENTOS P/ BAIXO:</span>
              <span className="text-xl font-black text-red-400">
                {stats.breaksDown70}x
              </span>
              <span className="text-[9px] text-neutral-400 block mt-0.5">
                Taxa: {stats.downRatio70Percent}%
              </span>
            </div>
          </div>

          <div className="text-[10px] text-neutral-400 flex items-center justify-between pt-1">
            <span>Saldo 70 velas:</span>
            <strong className={stats.dominantDirection70 === 'UP' ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
              {stats.dominantDirection70 === 'UP' ? '▲ Dominância de Alta (Cima)' : '▼ Dominância de Baixa'}
            </strong>
          </div>
        </div>

        {/* BLOCO 2: 50 CANDLES ATUAIS */}
        <div className="p-3.5 rounded-2xl bg-black/60 border border-white/10 space-y-2">
          <div className="flex items-center justify-between pb-1 border-b border-white/10">
            <span className="text-[11px] font-black text-cyan-300 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              <span>50 CANDLES ATUAIS (RECENTES):</span>
            </span>
            <span className="text-[10px] text-neutral-400">
              Velas -50 a Atual
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center pt-1">
            <div className="p-2 rounded-xl bg-emerald-950/40 border border-emerald-500/30">
              <span className="text-[9px] text-emerald-300 block font-bold">ROMPIMENTOS P/ CIMA (R1):</span>
              <span className="text-xl font-black text-emerald-400">
                {stats.breaksUp50}x
              </span>
              <span className="text-[9px] text-neutral-400 block mt-0.5">
                Taxa: {stats.upRatio50Percent}%
              </span>
            </div>

            <div className="p-2 rounded-xl bg-red-950/40 border border-red-500/30">
              <span className="text-[9px] text-red-300 block font-bold">ROMPIMENTOS P/ BAIXO:</span>
              <span className="text-xl font-black text-red-400">
                {stats.breaksDown50}x
              </span>
              <span className="text-[9px] text-neutral-400 block mt-0.5">
                Taxa: {stats.downRatio50Percent}%
              </span>
            </div>
          </div>

          <div className="text-[10px] text-neutral-400 flex items-center justify-between pt-1">
            <span>Saldo 50 velas:</span>
            <strong className={stats.dominantDirection50 === 'UP' ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
              {stats.dominantDirection50 === 'UP' ? '▲ Dominância de Alta (Cima)' : '▼ Dominância de Baixa'}
            </strong>
          </div>
        </div>
      </div>

      {/* 3. SOMATÓRIA REAL E VERDADEIRA (120 VELAS AVALIADAS) */}
      <div
        className={`p-4 rounded-2xl border transition-all font-mono space-y-3 ${
          isUpDominant
            ? 'bg-gradient-to-r from-emerald-950/80 via-neutral-900 to-black border-emerald-400/80 shadow-lg shadow-emerald-500/20'
            : 'bg-gradient-to-r from-red-950/80 via-neutral-900 to-black border-red-400/80 shadow-lg shadow-red-500/20'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-white/10">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 block">
              📊 SOMATÓRIA ESTATÍSTICA REAL (70 ANTERIORES + 50 ATUAIS):
            </span>
            <h4 className="text-base sm:text-lg font-black text-white flex items-center gap-2 mt-0.5">
              <span>{stats.verdictAction}</span>
              <span className="px-2 py-0.5 rounded-lg bg-black/60 text-xs text-amber-300 border border-amber-500/40">
                {isUpDominant ? `${stats.realUpProbabilityPercent}% PROBABILIDADE` : `${stats.realDownProbabilityPercent}% PROBABILIDADE`}
              </span>
            </h4>
          </div>

          <div className="flex items-center gap-3 text-right">
            <div>
              <span className="text-[9px] text-neutral-400 block uppercase">TOTAL ROMPIMENTOS CIMA:</span>
              <span className="text-xl font-black text-emerald-400 font-mono">
                {stats.sumBreaksUp}x ({stats.realUpProbabilityPercent}%)
              </span>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div>
              <span className="text-[9px] text-neutral-400 block uppercase">TOTAL ROMPIMENTOS BAIXO:</span>
              <span className="text-xl font-black text-red-400 font-mono">
                {stats.sumBreaksDown}x ({stats.realDownProbabilityPercent}%)
              </span>
            </div>
          </div>
        </div>

        {/* Barra Visual de Proporção */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] text-neutral-300 font-bold">
            <span className="text-emerald-400">▲ ROMPEU PRA CIMA: {stats.sumBreaksUp}x ({stats.realUpProbabilityPercent}%)</span>
            <span className="text-red-400">▼ ROMPEU PRA BAIXO: {stats.sumBreaksDown}x ({stats.realDownProbabilityPercent}%)</span>
          </div>
          <div className="w-full h-3 rounded-full bg-neutral-900 border border-white/10 overflow-hidden flex">
            <div
              style={{ width: `${stats.realUpProbabilityPercent}%` }}
              className="h-full bg-gradient-to-r from-emerald-600 to-green-400 transition-all duration-500"
            />
            <div
              style={{ width: `${stats.realDownProbabilityPercent}%` }}
              className="h-full bg-gradient-to-r from-red-600 to-rose-400 transition-all duration-500"
            />
          </div>
        </div>

        <p className="text-[11px] text-neutral-300 leading-relaxed">
          {stats.verdictDetail}
        </p>
      </div>

      {/* 4. PROJEÇÃO DO ÚLTIMO CANDLE DE FECHAMENTO PARA MAIS DE 50 CANDLES FUTUROS */}
      <div className="p-4 rounded-2xl bg-neutral-900/90 border border-amber-500/40 font-mono space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-white/10">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
              <span>PROJEÇÃO DE {stats.projectedCandlesCount} VELAS FUTURAS (A PARTIR DO ÚLTIMO FECHAMENTO):</span>
            </span>
            <div className="text-sm font-black text-white mt-0.5">
              {stats.projectedDurationText}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-left sm:text-right">
              <span className="text-[9px] text-neutral-400 block">ÚLTIMO FECHAMENTO:</span>
              <span className="text-xs font-bold text-white">
                {stats.lastClosedPrice.toFixed(decimals)}
              </span>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-[9px] text-neutral-400 block">ALVO PROJETADO (55ª VELA):</span>
              <span className={isUpDominant ? 'text-xs font-black text-emerald-400' : 'text-xs font-black text-red-400'}>
                {stats.projectedTargetPrice.toFixed(decimals)}
              </span>
            </div>
          </div>
        </div>

        {/* Detalhes da Projeção de Rompimento: 10 Velas vs 20 Velas vs 55 Velas */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-black/60 border border-white/10">
            <span className="text-[10px] text-neutral-400 block font-bold">1. IMPACTO INICIAL (10 VELAS):</span>
            <span className={isUpDominant ? 'text-emerald-400 font-black' : 'text-red-400 font-black'}>
              {isUpDominant ? 'Rompe R1 pra SUBIR (+10 velas)' : 'Rejeita R1 pra DESCER (-10 velas)'}
            </span>
            <span className="text-[9px] text-neutral-400 block mt-0.5">
              Alta velocidade de expansão
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-black/60 border border-white/10">
            <span className="text-[10px] text-neutral-400 block font-bold">2. CONSOLIDAÇÃO (20 VELAS):</span>
            <span className={isUpDominant ? 'text-emerald-400 font-black' : 'text-red-400 font-black'}>
              {isUpDominant ? 'Sustentação acima de R1' : 'Descida contínua (-20 velas)'}
            </span>
            <span className="text-[9px] text-neutral-400 block mt-0.5">
              Absorção institucional
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-black/60 border border-amber-500/30">
            <span className="text-[10px] text-amber-300 block font-bold">3. ALVO TOTAL (55 VELAS):</span>
            <span className="text-white font-black">
              {stats.projectedTargetPrice.toFixed(decimals)}
            </span>
            <span className="text-[9px] text-neutral-400 block mt-0.5">
              {isUpDominant ? 'Busca Resistência R2' : 'Busca Suporte S2'}
            </span>
          </div>
        </div>

        {/* Botão de Toggle para ver a lista das 55 velas projetadas */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowFutureCandlesList(!showFutureCandlesList)}
            className="w-full py-2 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white text-[11px] font-bold flex items-center justify-between border border-white/10 transition-colors"
          >
            <span>
              {showFutureCandlesList ? '▲ Ocultar Tabela das 55 Velas Projetadas' : '▼ Visualizar Todas as 55 Velas Projetadas (+1 a +55)'}
            </span>
            {showFutureCandlesList ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showFutureCandlesList && (
            <div className="mt-2 p-3 rounded-xl bg-black/80 border border-white/10 max-h-56 overflow-y-auto space-y-1 scrollbar-thin">
              <div className="grid grid-cols-5 text-[9px] font-bold text-neutral-400 pb-1 border-b border-white/10">
                <span>Vela</span>
                <span>Abertura</span>
                <span>Fechamento</span>
                <span>Dist. R1</span>
                <span>Direção</span>
              </div>
              {stats.futureProjectedCandles.map((c) => (
                <div
                  key={c.index}
                  className="grid grid-cols-5 text-[10px] py-0.5 border-b border-white/5 items-center hover:bg-white/5"
                >
                  <span className="font-bold text-amber-300">{c.label}</span>
                  <span className="text-neutral-300">{c.open.toFixed(decimals)}</span>
                  <span className={c.isGreen ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                    {c.close.toFixed(decimals)}
                  </span>
                  <span className="text-neutral-400">{c.r1DistancePips} pips</span>
                  <span className={c.isGreen ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                    {c.isGreen ? '▲ SUBIDA' : '▼ DESCIDA'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Botão de Operação com base na Projeção R1 */}
        {onPlaceOrder && (
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => onPlaceOrder('CALL')}
              className={`py-3 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-green-500 hover:from-emerald-500 hover:to-green-400 text-black font-black text-xs uppercase flex items-center justify-center gap-1.5 shadow-lg transition-transform active:scale-95 ${
                isUpDominant ? 'ring-2 ring-emerald-300 animate-pulse' : ''
              }`}
            >
              <TrendingUp className="w-4 h-4 stroke-[3]" />
              <span>COMPRAR (CALL ⬆ 55 VELAS)</span>
            </button>

            <button
              type="button"
              onClick={() => onPlaceOrder('PUT')}
              className={`py-3 px-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400 text-white font-black text-xs uppercase flex items-center justify-center gap-1.5 shadow-lg transition-transform active:scale-95 ${
                !isUpDominant ? 'ring-2 ring-red-300 animate-pulse' : ''
              }`}
            >
              <TrendingDown className="w-4 h-4 stroke-[3]" />
              <span>VENDER (PUT ⬇ 55 VELAS)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
