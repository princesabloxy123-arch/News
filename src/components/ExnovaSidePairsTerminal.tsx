import React, { useState, useMemo } from 'react';
import {
  Zap,
  LineChart,
  BarChart2,
  Flame,
  Search,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Layers,
  Activity,
  CheckCircle2,
} from 'lucide-react';
import { BrokerPairConfig } from '../services/brokerRealtimeDataService';

interface ExnovaSidePairsTerminalProps {
  pairs: BrokerPairConfig[];
  selectedPairId?: string;
  onSelectPair: (pair: BrokerPairConfig) => void;
  isOpen: boolean;
  onToggleOpen: () => void;
}

type SectionFilter = 'all' | 'digital' | 'forex' | 'blitz' | 'stocks' | 'crypto';

export const ExnovaSidePairsTerminal: React.FC<ExnovaSidePairsTerminalProps> = ({
  pairs,
  selectedPairId,
  onSelectPair,
  isOpen,
  onToggleOpen,
}) => {
  const [activeSection, setActiveSection] = useState<SectionFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filtrar apenas pares da Exnova Pro
  const exnovaPairs = useMemo(() => {
    return pairs.filter((p) => p.brokerId === 'exnova');
  }, [pairs]);

  // Filtrar por aba e busca
  const filteredPairs = useMemo(() => {
    return exnovaPairs.filter((p) => {
      // Filtro de Seção
      if (activeSection !== 'all') {
        if (p.exnovaSection !== activeSection) {
          // Fallback para mapeamento por categoria se exnovaSection não definido
          if (activeSection === 'crypto' && p.category !== 'crypto_gold') return false;
          if (activeSection === 'stocks' && p.category !== 'stocks') return false;
          if (activeSection === 'forex' && p.category !== 'forex_major') return false;
          if (activeSection === 'digital' && p.category !== 'otc_247') return false;
          if (activeSection === 'blitz' && !p.id.includes('BLITZ')) return false;
        }
      }

      // Filtro de Busca
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesSymbol = p.symbol.toLowerCase().includes(query);
        const matchesName = p.name.toLowerCase().includes(query);
        const matchesSection = p.exnovaSection?.toLowerCase().includes(query);
        return matchesSymbol || matchesName || matchesSection;
      }

      return true;
    });
  }, [exnovaPairs, activeSection, searchQuery]);

  // Contadores de pares por categoria
  const counts = useMemo(() => {
    return {
      all: exnovaPairs.length,
      digital: exnovaPairs.filter((p) => p.exnovaSection === 'digital' || p.category === 'otc_247').length,
      forex: exnovaPairs.filter((p) => p.exnovaSection === 'forex' || p.category === 'forex_major').length,
      blitz: exnovaPairs.filter((p) => p.exnovaSection === 'blitz' || p.id.includes('BLITZ')).length,
      stocks: exnovaPairs.filter((p) => p.exnovaSection === 'stocks' || p.category === 'stocks').length,
      crypto: exnovaPairs.filter((p) => p.exnovaSection === 'crypto' || p.category === 'crypto_gold').length,
    };
  }, [exnovaPairs]);

  return (
    <aside
      className={`transition-all duration-300 flex flex-col rounded-3xl bg-neutral-950/95 border-2 border-amber-500/40 shadow-2xl overflow-hidden shrink-0 ${
        isOpen ? 'w-full lg:w-96 xl:w-[420px]' : 'w-full lg:w-14'
      }`}
    >
      {/* Cabeçalho do Terminal Lateral */}
      <div className="p-3.5 bg-gradient-to-r from-amber-950/80 via-neutral-900 to-neutral-950 border-b border-amber-500/30 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 via-yellow-400 to-amber-600 flex items-center justify-center text-neutral-950 font-black shadow-md shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          {isOpen && (
            <div className="truncate">
              <div className="flex items-center gap-1.5">
                <h3 className="text-xs sm:text-sm font-black text-white tracking-wide truncate">
                  TERMINAL EXNOVA PRO
                </h3>
                <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-black font-black text-[9px] uppercase shrink-0">
                  AO VIVO
                </span>
              </div>
              <p className="text-[10px] text-neutral-400 font-mono truncate">
                {exnovaPairs.length} Pares de Negociação • 0ms DMA
              </p>
            </div>
          )}
        </div>

        {/* Botão de Expandir / Recolher */}
        <button
          type="button"
          onClick={onToggleOpen}
          className="p-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-amber-300 hover:text-white border border-amber-500/30 transition-all shrink-0 cursor-pointer"
          title={isOpen ? 'Recolher Terminal Lateral' : 'Abrir Terminal Lateral'}
        >
          {isOpen ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Conteúdo Expansível do Terminal */}
      {isOpen && (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Barra de Busca de Moedas */}
          <div className="p-2.5 border-b border-white/10 bg-black/40">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar moeda (Ex: EUR, BTC, Blitz, AAPL)..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-neutral-900/90 border border-white/10 text-xs text-white placeholder-neutral-500 font-mono focus:outline-none focus:border-amber-400 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white text-xs font-mono"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Abas das 5 Categorias: Digitais, Forex, Blitz, Ações, Criptomoedas */}
          <div className="p-2 border-b border-white/10 bg-black/60 flex items-center gap-1 overflow-x-auto scrollbar-none text-[11px] font-mono">
            <button
              type="button"
              onClick={() => setActiveSection('all')}
              className={`px-2.5 py-1 rounded-lg font-black transition-all shrink-0 ${
                activeSection === 'all'
                  ? 'bg-amber-400 text-black shadow'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              TODOS ({counts.all})
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('digital')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all shrink-0 flex items-center gap-1 ${
                activeSection === 'digital'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Zap className="w-3 h-3 text-purple-300" />
              <span>DIGITAIS ({counts.digital})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('forex')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all shrink-0 flex items-center gap-1 ${
                activeSection === 'forex'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <LineChart className="w-3 h-3 text-blue-300" />
              <span>FOREX ({counts.forex})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('blitz')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all shrink-0 flex items-center gap-1 ${
                activeSection === 'blitz'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 ring-1 ring-rose-400 animate-pulse'
                  : 'bg-neutral-900 text-amber-300 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Activity className="w-3 h-3 text-yellow-300" />
              <span>BLITZ 5S ({counts.blitz})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('stocks')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all shrink-0 flex items-center gap-1 ${
                activeSection === 'stocks'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <BarChart2 className="w-3 h-3 text-emerald-300" />
              <span>AÇÕES ({counts.stocks})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('crypto')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all shrink-0 flex items-center gap-1 ${
                activeSection === 'crypto'
                  ? 'bg-amber-500 text-black shadow-md shadow-amber-500/30 font-black'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Flame className="w-3 h-3 text-amber-400" />
              <span>CRIPTO ({counts.crypto})</span>
            </button>
          </div>

          {/* Notificação Geral: Todos os Pares em Operação na Exnova Pro */}
          <div className="px-3 py-2 bg-gradient-to-r from-emerald-950/80 via-neutral-900 to-amber-950/80 border-b border-white/10 flex items-center justify-between gap-2 text-[10px] font-mono">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-white font-black uppercase">
                EXNOVA PRO: {exnovaPairs.length} PARES EM OPERAÇÃO
              </span>
            </div>
            <span className="px-2 py-0.5 rounded bg-amber-400 text-black font-black text-[9px]">
              FERRAMENTA R1 CONECTADA
            </span>
          </div>

          {/* Lista com Gráficos das Moedas em Tempo Real */}
          <div className="flex-1 overflow-y-auto p-2.5 space-y-2 max-h-[640px] scrollbar-thin">
            {filteredPairs.length === 0 ? (
              <div className="p-8 text-center text-neutral-500 font-mono text-xs">
                Nenhum par encontrado nesta categoria.
              </div>
            ) : (
              filteredPairs.map((pair) => {
                const isSelected = selectedPairId === pair.id;
                const isUp = (pair.change24h ?? 0) >= 0;
                const currentPrice = (pair.price ?? pair.basePrice).toFixed(pair.decimals);

                // Badge de Seção
                const sectionColor =
                  pair.exnovaSection === 'blitz'
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    : pair.exnovaSection === 'digital'
                    ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                    : pair.exnovaSection === 'stocks'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : pair.exnovaSection === 'crypto'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-blue-500/20 text-blue-300 border-blue-500/40';

                const sectionLabel =
                  pair.exnovaSection === 'blitz'
                    ? '⚡ BLITZ 5s'
                    : pair.exnovaSection === 'digital'
                    ? 'DIGITAL'
                    : pair.exnovaSection === 'stocks'
                    ? 'AÇÕES'
                    : pair.exnovaSection === 'crypto'
                    ? 'CRIPTO'
                    : 'FOREX';

                return (
                  <div
                    key={pair.id}
                    onClick={() => onSelectPair(pair)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
                      isSelected
                        ? 'bg-gradient-to-r from-amber-950/70 via-neutral-900 to-amber-950/40 border-amber-400 shadow-lg shadow-amber-500/20 ring-2 ring-amber-400/50'
                        : 'bg-black/60 hover:bg-neutral-900/80 border-white/10 hover:border-amber-500/50'
                    }`}
                  >
                    {/* Notificação de Operação Ao Vivo Exnova */}
                    <div className="flex items-center justify-between text-[9px] font-mono px-2 py-0.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 mb-2">
                      <span className="flex items-center gap-1 font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
                        EM OPERAÇÃO AO VIVO
                      </span>
                      <span className="text-amber-400 font-bold">
                        {pair.serverNode || 'Nó DMA 1ms'}
                      </span>
                    </div>

                    {/* Linha Superior: Nome, Símbolo e Payout */}
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="truncate">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-black text-white text-xs truncate">
                            {pair.symbol}
                          </span>
                          <span
                            className={`px-1.5 py-0.2 rounded font-mono text-[9px] font-bold border uppercase shrink-0 ${sectionColor}`}
                          >
                            {sectionLabel}
                          </span>
                        </div>
                        <span className="text-[10px] text-neutral-400 truncate block">
                          {pair.name}
                        </span>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] font-black font-mono block">
                          {pair.payout}% PAYOUT
                        </span>
                      </div>
                    </div>

                    {/* Linha Central: Mini-Gráfico Real (Sparkline SVG) e Preço */}
                    <div className="flex items-center justify-between gap-3 my-2 pt-1.5 border-t border-white/5">
                      {/* Mini-Gráfico ao Vivo */}
                      <div className="flex-1 h-9 flex items-center justify-center">
                        <MiniSparklineChart
                          data={pair.sparkline || [pair.basePrice]}
                          isUp={isUp}
                          decimals={pair.decimals}
                        />
                      </div>

                      {/* Cotação e Variação */}
                      <div className="text-right shrink-0 font-mono">
                        <div className="text-xs font-black text-white tracking-tight">
                          {currentPrice}
                        </div>
                        <div
                          className={`text-[10px] font-bold flex items-center justify-end gap-0.5 ${
                            isUp ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {isUp ? (
                            <TrendingUp className="w-3 h-3" />
                          ) : (
                            <TrendingDown className="w-3 h-3" />
                          )}
                          <span>
                            {isUp ? '+' : ''}
                            {pair.change24h ?? 0}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Linha Inferior: Sinal Previsto e Botão de Abertura */}
                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/5 text-[10px] font-mono">
                      <div className="flex items-center gap-1">
                        <span className="text-neutral-400 text-[9px]">Sinal Previsto:</span>
                        <span
                          className={`px-1.5 py-0.5 rounded font-black text-[9px] flex items-center gap-0.5 ${
                            pair.signal === 'CALL'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          }`}
                        >
                          {pair.signal === 'CALL' ? '▲ SUBIR (CALL)' : '▼ DESCER (PUT)'}
                          <span className="text-[8px] opacity-80">
                            {pair.signalConfidence || 97}%
                          </span>
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectPair(pair);
                        }}
                        className={`px-2 py-0.5 rounded-lg text-[9px] font-bold transition-all flex items-center gap-1 ${
                          isSelected
                            ? 'bg-amber-400 text-black font-black'
                            : 'bg-neutral-800 hover:bg-amber-400 hover:text-black text-neutral-300'
                        }`}
                      >
                        <span>{isSelected ? 'No Gráfico' : 'Abrir'}</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </button>
                    </div>

                    {/* Indicador de Seleção Ativa */}
                    {isSelected && (
                      <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-amber-400 rounded-bl-lg shadow-sm" />
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Rodapé do Terminal Lateral */}
          <div className="p-2.5 bg-black/80 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-neutral-400">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Nó DMA 1ms Exnova</span>
            </div>
            <span className="text-amber-400 font-bold">
              {filteredPairs.length} de {exnovaPairs.length} Pares Ativos
            </span>
          </div>
        </div>
      )}
    </aside>
  );
};

/**
 * Componente de Mini-Gráfico Real (Sparkline SVG) com Gradiente e Linha Suave
 */
interface MiniSparklineChartProps {
  data: number[];
  isUp: boolean;
  decimals: number;
}

const MiniSparklineChart: React.FC<MiniSparklineChartProps> = ({ data, isUp }) => {
  const points = useMemo(() => {
    if (!data || data.length < 2) {
      return '0,18 40,18 80,18 120,18';
    }

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;

    const width = 120;
    const height = 32;
    const padding = 2;

    return data
      .map((val, idx) => {
        const x = (idx / (data.length - 1)) * width;
        const normalized = (val - min) / range;
        const y = height - padding - normalized * (height - padding * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [data]);

  const strokeColor = isUp ? '#34d399' : '#f87171'; // emerald-400 ou rose-400
  const fillColor = isUp ? 'rgba(52, 211, 153, 0.15)' : 'rgba(248, 113, 113, 0.15)';

  return (
    <div className="w-full h-full flex items-center justify-center">
      <svg viewBox="0 0 120 32" className="w-full h-8 overflow-visible">
        <defs>
          <linearGradient id={`grad-${isUp ? 'up' : 'down'}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.3" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Polígono preenchido com gradiente sob a curva */}
        {points.length > 5 && (
          <polygon
            points={`0,32 ${points} 120,32`}
            fill={`url(#grad-${isUp ? 'up' : 'down'})`}
          />
        )}

        {/* Linha do gráfico da cotação */}
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />

        {/* Ponto pulsante do último preço */}
        {data.length > 0 && (
          <circle
            cx="120"
            cy={points.split(' ').pop()?.split(',')[1] || '16'}
            r="2.5"
            fill={strokeColor}
            className="animate-pulse"
          />
        )}
      </svg>
    </div>
  );
};
