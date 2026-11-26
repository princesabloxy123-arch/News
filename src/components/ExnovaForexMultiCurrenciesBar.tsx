import React, { useState } from 'react';
import {
  Globe2,
  TrendingUp,
  TrendingDown,
  Sparkles,
  Zap,
  Layers,
  ChevronRight,
  Maximize2,
  Grid2X2,
  Columns,
  Search,
  CheckCircle2,
  Activity
} from 'lucide-react';
import { BrokerPairConfig } from '../services/brokerRealtimeDataService';

export type ForexViewMode = 'single' | 'split2' | 'quad4';

interface ExnovaForexMultiCurrenciesBarProps {
  pairs: BrokerPairConfig[];
  selectedPair: BrokerPairConfig;
  onSelectPair: (pair: BrokerPairConfig) => void;
  viewMode: ForexViewMode;
  onChangeViewMode: (mode: ForexViewMode) => void;
  // Moedas secundárias selecionadas para o modo Multi-Moeda (Split 2x ou Quad 4x)
  secondaryPairs: BrokerPairConfig[];
  onSelectSecondaryPair: (slotIndex: number, pair: BrokerPairConfig) => void;
}

export const ExnovaForexMultiCurrenciesBar: React.FC<ExnovaForexMultiCurrenciesBarProps> = ({
  pairs,
  selectedPair,
  onSelectPair,
  viewMode,
  onChangeViewMode,
  secondaryPairs,
  onSelectSecondaryPair,
}) => {
  const [filterSubcategory, setFilterSubcategory] = useState<'all' | 'majors' | 'cross' | 'exotics'>('all');
  const [search, setSearch] = useState('');

  // Filtrar apenas pares Forex da Exnova
  const forexPairs = pairs.filter(
    (p) => p.brokerId === 'exnova' && (p.exnovaSection === 'forex' || p.category === 'forex_major' || p.sheet === 'forex')
  );

  const filteredForex = forexPairs.filter((p) => {
    // Busca
    if (search.trim()) {
      const q = search.toLowerCase();
      if (!p.symbol.toLowerCase().includes(q) && !p.name.toLowerCase().includes(q)) return false;
    }

    // Subcategorias
    if (filterSubcategory === 'majors') {
      const majors = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'AUD/USD', 'USD/CAD', 'USD/CHF', 'NZD/USD'];
      return majors.some((m) => p.symbol.includes(m));
    }
    if (filterSubcategory === 'cross') {
      const cross = ['EUR/GBP', 'EUR/JPY', 'GBP/JPY', 'AUD/CAD', 'EUR/AUD', 'GBP/AUD', 'AUD/NZD', 'CAD/JPY', 'EUR/CAD', 'NZD/JPY', 'CHF/JPY', 'GBP/CHF'];
      return cross.some((m) => p.symbol.includes(m));
    }
    if (filterSubcategory === 'exotics') {
      const exotics = ['USD/BRL', 'EUR/BRL', 'USD/MXN', 'USD/TRY', 'USD/ZAR'];
      return exotics.some((m) => p.symbol.includes(m));
    }
    return true;
  });

  return (
    <div className="rounded-3xl bg-neutral-950/95 border-2 border-emerald-500/40 backdrop-blur-xl shadow-2xl p-4 sm:p-5 space-y-4">
      
      {/* TOPO: TÍTULO, MULTI-TELA SWITCHER E FILTROS */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 p-0.5 shadow-lg shadow-emerald-500/25 shrink-0">
            <div className="w-full h-full bg-neutral-950 rounded-[14px] flex items-center justify-center text-emerald-400">
              <Globe2 className="w-6 h-6 animate-pulse" />
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base sm:text-lg font-black text-white">
                TODAS AS MOEDAS DE FOREX - EXNOVA PRO
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold border border-emerald-500/30">
                {forexPairs.length} PARES AO VIVO ATIVADOS
              </span>
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] font-bold border border-cyan-500/30">
                NÓ DMA 1ms SEM ATRASO
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-0.5">
              Escolha e alterne entre as moedas de negociação da Exnova ou ative a visualização multi-moedas para operar simultaneamente.
            </p>
          </div>
        </div>

        {/* CONTROLES DE MODO DE VISUALIZAÇÃO MULTI-MOEDA */}
        <div className="flex items-center gap-2 bg-neutral-900/90 p-1.5 rounded-2xl border border-white/10 shrink-0 self-stretch lg:self-center justify-between lg:justify-end">
          <span className="text-[10px] font-mono text-neutral-400 font-bold pl-2 hidden sm:inline">
            MODO DE TELA:
          </span>

          {/* 1 Gráfico Focado */}
          <button
            onClick={() => onChangeViewMode('single')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              viewMode === 'single'
                ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-black shadow-md shadow-emerald-500/20'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
            }`}
            title="1 Gráfico Grande Focado"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>1 MOEDA</span>
          </button>

          {/* 2 Moedas Lado a Lado (Split 2x) */}
          <button
            onClick={() => onChangeViewMode('split2')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              viewMode === 'split2'
                ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-black shadow-md shadow-emerald-500/20'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
            }`}
            title="Comparar 2 Moedas Simultaneamente"
          >
            <Columns className="w-3.5 h-3.5" />
            <span>2 MOEDAS (DIVIDIDO)</span>
          </button>

          {/* Grade 4 Moedas (Quad 4x) */}
          <button
            onClick={() => onChangeViewMode('quad4')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              viewMode === 'quad4'
                ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-black shadow-md shadow-emerald-500/20'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
            }`}
            title="Grade de 4 Moedas Forex em Tempo Real"
          >
            <Grid2X2 className="w-3.5 h-3.5" />
            <span>4 MOEDAS (GRADE 4X)</span>
          </button>
        </div>
      </div>

      {/* FILTROS DE SUBCATEGORIA & CAMPO DE BUSCA */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1 border-t border-white/5">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: `TODAS (${forexPairs.length})` },
            { id: 'majors', label: 'MAJORS PRINCIPAIS (7)' },
            { id: 'cross', label: 'CRUZADOS / CROSS (12)' },
            { id: 'exotics', label: 'EXÓTICOS & REAL (5)' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterSubcategory(cat.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                filterSubcategory === cat.id
                  ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/60 shadow-sm'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white border border-white/5'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-60">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Buscar moeda (ex: EUR/USD, JPY)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-neutral-900 border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-400"
          />
        </div>
      </div>

      {/* CARROSSEL / GRADE INTERATIVA DE TODAS AS MOEDAS FOREX */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 max-h-[260px] overflow-y-auto pr-1">
        {filteredForex.map((pair) => {
          const isSelected = selectedPair.id === pair.id;
          const livePrice = pair.price ?? pair.basePrice;

          return (
            <button
              key={pair.id}
              onClick={() => onSelectPair(pair)}
              className={`p-2.5 rounded-2xl text-left transition-all border relative flex flex-col justify-between group active:scale-95 ${
                isSelected
                  ? 'bg-gradient-to-b from-emerald-950/80 to-neutral-900 border-emerald-400 shadow-lg shadow-emerald-500/20 ring-1 ring-emerald-400'
                  : 'bg-neutral-900/80 hover:bg-neutral-900 border-white/10 hover:border-emerald-500/40'
              }`}
            >
              <div className="flex items-start justify-between w-full">
                <span className="text-xs font-black text-white group-hover:text-emerald-300 transition-colors">
                  {pair.symbol.replace(' (Forex Exnova)', '').replace(' (Forex Comercial)', '')}
                </span>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                  {pair.payout}%
                </span>
              </div>

              <div className="mt-1">
                <div className="text-xs font-mono font-black text-emerald-400">
                  {livePrice.toFixed(pair.decimals)}
                </div>
                <div className="text-[10px] text-neutral-400 flex items-center justify-between mt-0.5">
                  <span>Spread: {pair.spread}p</span>
                  <span className="text-[9px] text-cyan-400 font-mono">1ms</span>
                </div>
              </div>

              {isSelected && (
                <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              )}
            </button>
          );
        })}
      </div>

      {/* SELETORES AUXILIARES QUANDO O MODO SPLIT OU QUAD ESTIVER ATIVO */}
      {viewMode !== 'single' && (
        <div className="p-3.5 rounded-2xl bg-neutral-900/80 border border-cyan-500/30 space-y-2 animate-in fade-in duration-200">
          <div className="flex items-center gap-2 text-xs font-black text-cyan-300">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>MOEDAS ATIVAS NO MODO MULTI-TELA ({viewMode === 'split2' ? '2 MOEDAS' : '4 MOEDAS'}):</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Slot 1 (Principal): {selectedPair.symbol.split(' ')[0]}
            </span>

            {secondaryPairs.slice(0, viewMode === 'split2' ? 1 : 3).map((sec, idx) => (
              <div key={idx} className="flex items-center gap-1.5 bg-neutral-950 px-2.5 py-1 rounded-xl border border-white/10">
                <span className="text-neutral-400 text-[11px]">Slot {idx + 2}:</span>
                <select
                  value={sec.id}
                  onChange={(e) => {
                    const match = forexPairs.find((p) => p.id === e.target.value);
                    if (match) onSelectSecondaryPair(idx, match);
                  }}
                  className="bg-transparent text-cyan-300 font-bold font-mono focus:outline-none text-xs cursor-pointer"
                >
                  {forexPairs.map((p) => (
                    <option key={p.id} value={p.id} className="bg-neutral-900 text-white">
                      {p.symbol.split(' ')[0]} ({p.payout}%)
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
