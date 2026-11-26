import React, { useMemo, useState } from 'react';
import {
  Search,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Copy,
  Check,
  Calculator,
  Globe2,
  Building2,
  Filter,
  ArrowUpRight,
  ShieldAlert,
  Info,
} from 'lucide-react';
import {
  GLOBAL_STOCKS_DATABASE,
  BROKERS_FEE_ANALYSIS_DATABASE,
  simulateBrokerageCosts,
  GlobalMarketRegion,
  GlobalStockRecord,
} from '../services/globalStocksAndBrokersService';

const REGION_OPTIONS: { id: 'ALL' | GlobalMarketRegion; label: string }[] = [
  { id: 'ALL', label: 'Todas do Mundo' },
  { id: 'BRASIL_B3', label: 'Brasil (B3)' },
  { id: 'EUA_NYSE_NASDAQ', label: 'EUA (NYSE/NASDAQ)' },
  { id: 'EUROPA', label: 'Europa' },
  { id: 'ASIA_PACIFICO', label: 'Ásia & Pacífico' },
  { id: 'AMERICAS_GLOBAL', label: 'Américas & LatAm' },
];

const BROKER_FILTER_OPTIONS = [
  'Todas as Corretoras',
  'Banco Inter',
  'Interactive Brokers',
  'Rico',
  'Clear',
  'Itaú Íon',
  'Nomad Global',
  'Nubank',
  'Toro',
  'Avenue',
  'XP',
  'BTG',
];

const CURRENCY_SYMBOL: Record<GlobalStockRecord['currency'], string> = {
  BRL: 'R$',
  USD: 'US$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
  HKD: 'HK$',
  CHF: 'CHF',
  CAD: 'C$',
  AUD: 'A$',
};

function formatPrice(currency: GlobalStockRecord['currency'], value: number): string {
  const sym = CURRENCY_SYMBOL[currency] || currency;
  const decimals = currency === 'JPY' ? 0 : 2;
  return `${sym} ${value.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

function formatBrl(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function getTrendLabel(trend: GlobalStockRecord['trend7d']): string {
  switch (trend) {
    case 'ROMPIMENTO_IMEDIATO':
      return 'Rompimento Imediato';
    case 'ALTA_FORTE':
      return 'Alta Forte';
    case 'ACUMULACAO_GATILHO':
      return 'Gatilho em Acumulação';
    default:
      return 'Em Observação';
  }
}

export const GlobalStocksBrokerAnalyzer: React.FC = () => {
  const [activeView, setActiveView] = useState<'stocks' | 'brokers'>('stocks');

  // Stock Scanner Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'ALL' | GlobalMarketRegion>('ALL');
  const [brokerFilter, setBrokerFilter] = useState<string>('Todas as Corretoras');
  const [onlyTopConfluence, setOnlyTopConfluence] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'probability' | 'leverage' | 'change24h'>('probability');
  const [selectedStockId, setSelectedStockId] = useState<string>(GLOBAL_STOCKS_DATABASE[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Brokerage Fee Simulator State
  const [monthlyB3Orders, setMonthlyB3Orders] = useState<number>(12);
  const [monthlyUsOrders, setMonthlyUsOrders] = useState<number>(6);
  const [brokerTierFilter, setBrokerTierFilter] = useState<
    'ALL' | 'TAXA_ZERO_MELHOR' | 'CUSTO_INTERMEDIARIO' | 'CORRETAGEM_CARA'
  >('ALL');

  const filteredStocks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return GLOBAL_STOCKS_DATABASE.filter((stock) => {
      if (regionFilter !== 'ALL' && stock.region !== regionFilter) return false;
      if (onlyTopConfluence && stock.weeklyActivationProbability < 98) return false;
      if (brokerFilter !== 'Todas as Corretoras') {
        const needle = brokerFilter.toLowerCase();
        const available =
          stock.availableBrokers.some((b) => b.toLowerCase().includes(needle)) ||
          stock.bestBrokerToBuy.toLowerCase().includes(needle);
        if (!available) return false;
      }
      if (q) {
        const haystack = [
          stock.ticker,
          stock.bdrTicker || '',
          stock.name,
          stock.country,
          stock.exchange,
          stock.sector,
          stock.bestBrokerToBuy,
          ...stock.availableBrokers,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'leverage') {
        return b.weeklyLeveragePotentialPercent - a.weeklyLeveragePotentialPercent;
      }
      if (sortBy === 'change24h') {
        return b.change24hPercent - a.change24hPercent;
      }
      if (b.weeklyActivationProbability !== a.weeklyActivationProbability) {
        return b.weeklyActivationProbability - a.weeklyActivationProbability;
      }
      return b.weeklyLeveragePotentialPercent - a.weeklyLeveragePotentialPercent;
    });
  }, [searchQuery, regionFilter, brokerFilter, onlyTopConfluence, sortBy]);

  const selectedStock = useMemo(() => {
    return (
      filteredStocks.find((s) => s.id === selectedStockId) ||
      filteredStocks[0] ||
      GLOBAL_STOCKS_DATABASE[0]
    );
  }, [filteredStocks, selectedStockId]);

  const feeSimulations = useMemo(() => {
    return simulateBrokerageCosts(monthlyB3Orders, monthlyUsOrders);
  }, [monthlyB3Orders, monthlyUsOrders]);

  const filteredBrokers = useMemo(() => {
    if (brokerTierFilter === 'ALL') return BROKERS_FEE_ANALYSIS_DATABASE;
    return BROKERS_FEE_ANALYSIS_DATABASE.filter((b) => b.feeTier === brokerTierFilter);
  }, [brokerTierFilter]);

  const mostExpensiveSim = feeSimulations[feeSimulations.length - 1];
  const cheapestSim = feeSimulations[0];

  const topConfluenceCount = useMemo(
    () => GLOBAL_STOCKS_DATABASE.filter((s) => s.weeklyActivationProbability >= 98).length,
    []
  );

  const expensiveBrokers = useMemo(
    () => BROKERS_FEE_ANALYSIS_DATABASE.filter((b) => b.feeTier === 'CORRETAGEM_CARA'),
    []
  );

  const zeroFeeBrokers = useMemo(
    () => BROKERS_FEE_ANALYSIS_DATABASE.filter((b) => b.feeTier === 'TAXA_ZERO_MELHOR'),
    []
  );

  const handleCopySetup = (stock: GlobalStockRecord) => {
    const text = [
      `SETUP SEMANAL (7 DIAS) — ${stock.ticker}${stock.bdrTicker ? ` / BDR ${stock.bdrTicker}` : ''} (${stock.name})`,
      `Bolsa: ${stock.exchange} (${stock.country})`,
      `Cotação Atual: ${formatPrice(stock.currency, stock.currentPrice)}`,
      `Gatilho de Ativação: ${formatPrice(stock.currency, stock.activationPrice)}`,
      `Alvo 1 Semana: ${formatPrice(stock.currency, stock.targetPrice1Week)} (+${stock.weeklyLeveragePotentialPercent.toFixed(1)}% potencial)`,
      `Stop Técnico: ${formatPrice(stock.currency, stock.stopLossPrice)}`,
      `Confluência Técnica (7 dias): ${stock.weeklyActivationProbability}% (${stock.technicalSignalsAligned}/${stock.totalTechnicalSignals} indicadores)`,
      `Melhor Corretora Taxa Zero: ${stock.bestBrokerToBuy}`,
      `Catalisador: ${stock.weeklyCatalyst}`,
    ].join('\n');

    navigator.clipboard.writeText(text);
    setCopiedId(stock.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-neutral-800 rounded-xl bg-neutral-950 divide-y lg:divide-y-0 lg:divide-x divide-neutral-800 overflow-hidden">
        <div className="p-4 sm:p-5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
            Banco Mundial do Robô
          </div>
          <div className="mt-1.5 text-2xl font-bold text-white font-mono tabular-nums">
            {GLOBAL_STOCKS_DATABASE.length} Ações
          </div>
          <div className="mt-1 text-xs text-neutral-400">
            B3, Wall Street, Europa, Ásia e LatAm
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
            Confluência 98%–100% (7 dias)
          </div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-400 font-mono tabular-nums">
            {topConfluenceCount} Ativos
          </div>
          <div className="mt-1 text-xs text-neutral-400">
            7/7 sinais técnicos alinhados p/ rompimento
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
            Melhor Taxa Zero (BR + EUA)
          </div>
          <div className="mt-1.5 text-xl sm:text-2xl font-bold text-white truncate">
            Banco Inter / IBKR
          </div>
          <div className="mt-1 text-xs text-emerald-400 font-mono tabular-nums">
            R$ 0,00 B3 · US$ 0,00 EUA
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
            Corretagem Mais Cara (Alerta)
          </div>
          <div className="mt-1.5 text-xl sm:text-2xl font-bold text-rose-400 truncate">
            Santander / BB / XP
          </div>
          <div className="mt-1 text-xs text-rose-300 font-mono tabular-nums">
            R$ 4,90 a R$ 14,90+ por ordem
          </div>
        </div>
      </div>

      {/* Primary View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800 pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveView('stocks')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 border ${
              activeView === 'stocks'
                ? 'bg-emerald-500 text-neutral-950 border-emerald-400'
                : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:text-white'
            }`}
          >
            <Globe2 className="w-4 h-4" />
            <span>Ações do Mundo & Alavancagem (1 Semana)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('brokers')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 border ${
              activeView === 'brokers'
                ? 'bg-emerald-500 text-neutral-950 border-emerald-400'
                : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:text-white'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Corretagem: Mais Caras vs. Melhores Bancos</span>
          </button>
        </div>

        <div className="text-xs text-neutral-400 font-mono tabular-nums">
          {BROKERS_FEE_ANALYSIS_DATABASE.length} bancos e corretoras auditados
        </div>
      </div>

      {/* ===================================================================== */}
      {/* VIEW 1: GLOBAL STOCKS SCANNER & 1-WEEK LEVERAGE PROBABILITY           */}
      {/* ===================================================================== */}
      {activeView === 'stocks' && (
        <div className="space-y-5">
          {/* Controls Toolbar */}
          <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              {/* Search */}
              <div className="md:col-span-5 relative">
                <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar ação, BDR, bolsa, setor ou corretora (ex: NVDA, PRIO3, ASML)..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Broker Filter */}
              <div className="md:col-span-3 relative">
                <Filter className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={brokerFilter}
                  onChange={(e) => setBrokerFilter(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                >
                  {BROKER_FILTER_OPTIONS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort */}
              <div className="md:col-span-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="probability">Maior Probabilidade 7d</option>
                  <option value="leverage">Maior Alavancagem %</option>
                  <option value="change24h">Maior Alta 24h</option>
                </select>
              </div>

              {/* 98-100% Toggle */}
              <div className="md:col-span-2 flex items-center">
                <button
                  type="button"
                  onClick={() => setOnlyTopConfluence((prev) => !prev)}
                  className={`w-full px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    onlyTopConfluence
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:text-white'
                  }`}
                >
                  {onlyTopConfluence ? '98%–100%: ATIVO' : 'Filtrar 98%–100%'}
                </button>
              </div>
            </div>

            {/* Region Filter Tabs */}
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              {REGION_OPTIONS.map((reg) => {
                const count =
                  reg.id === 'ALL'
                    ? GLOBAL_STOCKS_DATABASE.length
                    : GLOBAL_STOCKS_DATABASE.filter((s) => s.region === reg.id).length;
                const active = regionFilter === reg.id;

                return (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() => setRegionFilter(reg.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors font-mono ${
                      active
                        ? 'bg-neutral-100 text-neutral-950 font-semibold'
                        : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                    }`}
                  >
                    {reg.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Split: High-Density Table + Detailed Stock Setup Inspector */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Table (8 cols) */}
            <div className="xl:col-span-8 rounded-xl border border-neutral-800 bg-neutral-950 overflow-hidden">
              <div className="px-4 py-3 border-b border-neutral-800 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">
                  Radar Global de Ativação Semanal ({filteredStocks.length} ações)
                </h3>
                <span className="text-xs text-neutral-400">
                  Clique em uma ação para ver o gatilho, stop e corretora ideal
                </span>
              </div>

              <div className="overflow-x-auto max-h-[620px] overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-neutral-900 border-b border-neutral-800 text-[11px] uppercase tracking-wider text-neutral-400 font-mono">
                    <tr>
                      <th className="py-2.5 px-4">Ativo / Bolsa</th>
                      <th className="py-2.5 px-3 text-right">Cotação</th>
                      <th className="py-2.5 px-3 text-right">Gatilho / Alvo 7d</th>
                      <th className="py-2.5 px-3 text-right">Alavancagem 7d</th>
                      <th className="py-2.5 px-3 text-right">Confluência</th>
                      <th className="py-2.5 px-4">Melhor Corretora</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/80 text-sm">
                    {filteredStocks.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 px-4 text-center text-neutral-400">
                          Nenhuma ação encontrada para os filtros selecionados.
                        </td>
                      </tr>
                    ) : (
                      filteredStocks.map((stock) => {
                        const isSelected = selectedStock?.id === stock.id;
                        const isTop = stock.weeklyActivationProbability >= 99;

                        return (
                          <tr
                            key={stock.id}
                            onClick={() => setSelectedStockId(stock.id)}
                            className={`cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-emerald-500/10'
                                : 'hover:bg-neutral-900/70'
                            }`}
                          >
                            <td className="py-3 px-4">
                              <div className="flex items-baseline gap-2">
                                <span className="font-bold text-white font-mono">
                                  {stock.ticker}
                                </span>
                                {stock.bdrTicker && (
                                  <span className="text-[11px] text-neutral-400 font-mono">
                                    BDR {stock.bdrTicker}
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-neutral-400 truncate max-w-[200px]">
                                {stock.name} · {stock.exchange}
                              </div>
                            </td>

                            <td className="py-3 px-3 text-right font-mono tabular-nums">
                              <div className="text-white font-medium">
                                {formatPrice(stock.currency, stock.currentPrice)}
                              </div>
                              <div
                                className={`text-xs ${
                                  stock.change24hPercent >= 0
                                    ? 'text-emerald-400'
                                    : 'text-rose-400'
                                }`}
                              >
                                {stock.change24hPercent >= 0 ? '+' : ''}
                                {stock.change24hPercent.toFixed(2)}%
                              </div>
                            </td>

                            <td className="py-3 px-3 text-right font-mono tabular-nums">
                              <div className="text-xs text-neutral-300">
                                Ativa: {formatPrice(stock.currency, stock.activationPrice)}
                              </div>
                              <div className="text-xs text-emerald-400 font-semibold">
                                Alvo: {formatPrice(stock.currency, stock.targetPrice1Week)}
                              </div>
                            </td>

                            <td className="py-3 px-3 text-right font-mono tabular-nums">
                              <span className="text-emerald-400 font-bold">
                                +{stock.weeklyLeveragePotentialPercent.toFixed(1)}%
                              </span>
                            </td>

                            <td className="py-3 px-3 text-right font-mono tabular-nums">
                              <div
                                className={`font-bold ${
                                  isTop ? 'text-emerald-400' : 'text-amber-300'
                                }`}
                              >
                                {stock.weeklyActivationProbability}%
                              </div>
                              <div className="text-[11px] text-neutral-500">
                                {stock.technicalSignalsAligned}/{stock.totalTechnicalSignals} sinais
                              </div>
                            </td>

                            <td className="py-3 px-4">
                              <div className="text-xs text-neutral-200 max-w-[180px] truncate">
                                {stock.bestBrokerToBuy}
                              </div>
                              <div className="text-[11px] text-neutral-500">
                                {stock.country}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Selected Stock Detailed Inspector (4 cols) */}
            {selectedStock && (
              <div className="xl:col-span-4 rounded-xl border border-neutral-800 bg-neutral-950 p-5 space-y-4">
                <div className="flex items-start justify-between gap-3 border-b border-neutral-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xl font-bold text-white font-mono">
                        {selectedStock.ticker}
                      </h4>
                      {selectedStock.bdrTicker && (
                        <span className="text-xs font-mono text-neutral-400">
                          / BDR {selectedStock.bdrTicker}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-neutral-300 font-medium">
                      {selectedStock.name}
                    </p>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      {selectedStock.exchange} · {selectedStock.country} · {selectedStock.sector}
                    </p>
                  </div>

                  <div className="text-right font-mono tabular-nums shrink-0">
                    <div className="text-xs text-neutral-400">Confluência 7d</div>
                    <div className="text-2xl font-bold text-emerald-400">
                      {selectedStock.weeklyActivationProbability}%
                    </div>
                    <div className="text-[11px] text-neutral-400">
                      {selectedStock.technicalSignalsAligned}/{selectedStock.totalTechnicalSignals} indicadores
                    </div>
                  </div>
                </div>

                {/* Price Levels Grid */}
                <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
                  <div className="p-3 rounded-lg bg-neutral-900 border border-neutral-800">
                    <div className="text-[11px] text-neutral-400">Cotação Atual</div>
                    <div className="text-base font-bold text-white mt-0.5">
                      {formatPrice(selectedStock.currency, selectedStock.currentPrice)}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-neutral-900 border border-neutral-800">
                    <div className="text-[11px] text-neutral-400">Gatilho de Ativação</div>
                    <div className="text-base font-bold text-amber-300 mt-0.5">
                      {formatPrice(selectedStock.currency, selectedStock.activationPrice)}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-neutral-900 border border-emerald-500/30">
                    <div className="text-[11px] text-neutral-400">Alvo em 1 Semana</div>
                    <div className="text-base font-bold text-emerald-400 mt-0.5">
                      {formatPrice(selectedStock.currency, selectedStock.targetPrice1Week)}
                    </div>
                    <div className="text-[11px] text-emerald-300">
                      +{selectedStock.weeklyLeveragePotentialPercent.toFixed(1)}% potencial
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-neutral-900 border border-neutral-800">
                    <div className="text-[11px] text-neutral-400">Stop Técnico</div>
                    <div className="text-base font-bold text-rose-400 mt-0.5">
                      {formatPrice(selectedStock.currency, selectedStock.stopLossPrice)}
                    </div>
                    <div className="text-[11px] text-neutral-500">Proteção de risco</div>
                  </div>
                </div>

                {/* Technical Signals Summary */}
                <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums border-y border-neutral-800 py-3">
                  <div>
                    <div className="text-neutral-500">Status 7d</div>
                    <div className="text-white font-semibold mt-0.5">
                      {getTrendLabel(selectedStock.trend7d)}
                    </div>
                  </div>
                  <div>
                    <div className="text-neutral-500">RSI (14)</div>
                    <div className="text-white font-semibold mt-0.5">
                      {selectedStock.rsi14.toFixed(1)}
                    </div>
                  </div>
                  <div>
                    <div className="text-neutral-500">Volume</div>
                    <div className="text-emerald-400 font-semibold mt-0.5">
                      {selectedStock.volumeVsAvg.replace(' acima da média', '')}
                    </div>
                  </div>
                </div>

                {/* Weekly Catalyst */}
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    Análise & Catalisador para 1 Semana
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    {selectedStock.weeklyCatalyst}
                  </p>
                </div>

                {/* Best Brokerage Recommendation */}
                <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 space-y-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                    Melhor Corretora / Banco Taxa Zero
                  </div>
                  <div className="text-sm font-semibold text-white">
                    {selectedStock.bestBrokerToBuy}
                  </div>
                  <div className="text-xs text-neutral-400 pt-1">
                    Também disponível em: {selectedStock.availableBrokers.join(', ')}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleCopySetup(selectedStock)}
                    className="flex-1 px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    {copiedId === selectedStock.id ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Setup Semanal Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copiar Setup Semanal</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveView('brokers')}
                    className="px-3 py-2.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 text-xs font-medium flex items-center gap-1.5 transition-colors"
                  >
                    <span>Ver Taxas</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Methodological Transparency Note */}
          <div className="p-3.5 rounded-lg bg-neutral-950 border border-neutral-800 flex items-start gap-2.5 text-xs text-neutral-400">
            <Info className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-neutral-200">Nota Técnica:</strong> O índice de até 100% representa o grau de confluência dos 7 indicadores técnicos monitorados pelo robô (tendência semanal, rompimento de resistência, fluxo de volume institucional, RSI, médias móveis, momentum e catalisador) para fins analíticos e educacionais. Renda variável envolve risco de mercado; utilize sempre o stop técnico e gestão de risco.
            </p>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW 2: BROKERAGE FEE AUDIT (MOST EXPENSIVE VS BEST ZERO-FEE BANKS)   */}
      {/* ===================================================================== */}
      {activeView === 'brokers' && (
        <div className="space-y-6">
          {/* Side-by-Side Executive Verdict: Expensive vs Best */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Most Expensive Brokerages */}
            <div className="rounded-xl border border-rose-500/30 bg-neutral-950 p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-rose-400 text-xs font-semibold uppercase tracking-wider">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Corretagens Mais Caras (Evitar no Plano Padrão)</span>
                  </div>
                  <h3 className="text-lg font-bold text-white mt-1">
                    Onde a Taxa Consome o Seu Lucro Semanal
                  </h3>
                </div>
              </div>

              <div className="divide-y divide-neutral-800">
                {expensiveBrokers
                  .slice()
                  .sort((a, b) => b.b3StockFeeBrl - a.b3StockFeeBrl)
                  .map((broker) => (
                    <div key={broker.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-white text-sm">
                          {broker.name}
                        </span>
                        <span className="font-mono tabular-nums text-xs font-bold text-rose-400 shrink-0">
                          {broker.b3FeeLabel}
                        </span>
                      </div>
                      {broker.expensiveWarning && (
                        <p className="text-xs text-neutral-400 leading-relaxed">
                          {broker.expensiveWarning}
                        </p>
                      )}
                    </div>
                  ))}
              </div>
            </div>

            {/* Best Zero-Fee Brokerages & Banks */}
            <div className="rounded-xl border border-emerald-500/30 bg-neutral-950 p-5 space-y-4">
              <div>
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Melhores Corretoras & Bancos Taxa Zero</span>
                </div>
                <h3 className="text-lg font-bold text-white mt-1">
                  Recomendação do Robô para Comprar Ações no Mundo Todo
                </h3>
              </div>

              <div className="divide-y divide-neutral-800">
                {zeroFeeBrokers.slice(0, 5).map((broker) => (
                  <div key={broker.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white text-sm">
                        {broker.name}
                      </span>
                      <span className="font-mono tabular-nums text-xs font-bold text-emerald-400 shrink-0">
                        {broker.b3StockFeeBrl === 0 && broker.usStockFeeUsd === 0
                          ? 'R$ 0,00 / US$ 0,00'
                          : broker.usStockFeeUsd > 0
                          ? broker.usFeeLabel
                          : broker.b3FeeLabel}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400 leading-relaxed">
                      {broker.bestFor}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Brokerage Cost & Savings Simulator */}
          <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-5 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-800 pb-4">
              <div>
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
                  <Calculator className="w-4 h-4" />
                  <span>Simulador de Custo de Corretagem (Mensal e Anual)</span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white mt-1">
                  Quanto Você Economiza Saindo da Corretora Mais Cara para a Melhor Taxa Zero?
                </h3>
              </div>

              {mostExpensiveSim && cheapestSim && (
                <div className="px-4 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 font-mono tabular-nums shrink-0">
                  <div className="text-[11px] text-emerald-300 uppercase">
                    Economia Anual Estimada
                  </div>
                  <div className="text-xl font-bold text-emerald-400">
                    {formatBrl(cheapestSim.savingsVsMostExpensiveAnnualBrl)} / ano
                  </div>
                </div>
              )}
            </div>

            {/* Simulator Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-lg bg-neutral-900 border border-neutral-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="sim-b3-orders" className="text-neutral-300 font-medium">
                    Ordens de Ações na B3 por mês (compra + venda)
                  </label>
                  <span className="font-mono tabular-nums text-white font-bold">
                    {monthlyB3Orders} ordens/mês
                  </span>
                </div>
                <input
                  id="sim-b3-orders"
                  type="range"
                  min={0}
                  max={60}
                  step={2}
                  value={monthlyB3Orders}
                  onChange={(e) => setMonthlyB3Orders(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div className="p-3.5 rounded-lg bg-neutral-900 border border-neutral-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="sim-us-orders" className="text-neutral-300 font-medium">
                    Ordens de Ações nos EUA / Exterior por mês
                  </label>
                  <span className="font-mono tabular-nums text-white font-bold">
                    {monthlyUsOrders} ordens/mês
                  </span>
                </div>
                <input
                  id="sim-us-orders"
                  type="range"
                  min={0}
                  max={40}
                  step={1}
                  value={monthlyUsOrders}
                  onChange={(e) => setMonthlyUsOrders(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>
            </div>

            {/* Simulator Results Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono tabular-nums">
              {mostExpensiveSim && (
                <div className="p-4 rounded-lg bg-neutral-900 border border-rose-500/30">
                  <div className="text-[11px] text-rose-400 uppercase">Mais Cara no Seu Perfil</div>
                  <div className="text-sm font-bold text-white mt-1 truncate">
                    {mostExpensiveSim.broker.name}
                  </div>
                  <div className="text-xl font-bold text-rose-400 mt-1">
                    {formatBrl(mostExpensiveSim.totalAnnualCostBrl)} / ano
                  </div>
                  <div className="text-xs text-neutral-400 mt-0.5">
                    {formatBrl(mostExpensiveSim.totalAnnualCostBrl / 12)} / mês em taxas
                  </div>
                </div>
              )}

              {cheapestSim && (
                <div className="p-4 rounded-lg bg-neutral-900 border border-emerald-500/30">
                  <div className="text-[11px] text-emerald-400 uppercase">Mais Barata (Taxa Zero)</div>
                  <div className="text-sm font-bold text-white mt-1 truncate">
                    {cheapestSim.broker.name}
                  </div>
                  <div className="text-xl font-bold text-emerald-400 mt-1">
                    {formatBrl(cheapestSim.totalAnnualCostBrl)} / ano
                  </div>
                  <div className="text-xs text-neutral-400 mt-0.5">
                    Nota Geral: {cheapestSim.broker.overallScore}/100
                  </div>
                </div>
              )}

              <div className="p-4 rounded-lg bg-neutral-900 border border-neutral-800">
                <div className="text-[11px] text-neutral-400 uppercase">
                  Acesso Global (Europa & Ásia)
                </div>
                <div className="text-sm font-bold text-white mt-1">
                  Interactive Brokers (IBKR)
                </div>
                <div className="text-xl font-bold text-white mt-1">
                  150+ Bolsas
                </div>
                <div className="text-xs text-neutral-400 mt-0.5">
                  Spread câmbio 0,02% · 33 países
                </div>
              </div>
            </div>
          </div>

          {/* Complete Brokerage Comparison Table */}
          <div className="rounded-xl border border-neutral-800 bg-neutral-950 overflow-hidden">
            <div className="px-4 py-3 border-b border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-white">
                Tabela Completa de Corretagem: Todos os Bancos e Corretoras
              </h3>

              <div className="flex items-center gap-1.5 flex-wrap text-xs font-mono">
                {[
                  { id: 'ALL', label: 'Todos (14)' },
                  { id: 'TAXA_ZERO_MELHOR', label: 'Taxa Zero (Melhores)' },
                  { id: 'CUSTO_INTERMEDIARIO', label: 'Intermediário' },
                  { id: 'CORRETAGEM_CARA', label: 'Mais Caras' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBrokerTierFilter(opt.id as any)}
                    className={`px-2.5 py-1 rounded-md transition-colors ${
                      brokerTierFilter === opt.id
                        ? 'bg-neutral-100 text-neutral-950 font-semibold'
                        : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-neutral-900 border-b border-neutral-800 text-[11px] uppercase tracking-wider text-neutral-400 font-mono">
                  <tr>
                    <th className="py-2.5 px-4">Corretora / Banco</th>
                    <th className="py-2.5 px-3">Taxa B3 (Brasil)</th>
                    <th className="py-2.5 px-3">Taxa EUA / Global</th>
                    <th className="py-2.5 px-3 text-right">Custo Anual Simulado</th>
                    <th className="py-2.5 px-3">Spread Câmbio</th>
                    <th className="py-2.5 px-3">Alavancagem</th>
                    <th className="py-2.5 px-4 text-right">Acesso</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/80 text-xs">
                  {filteredBrokers.map((broker) => {
                    const sim = feeSimulations.find((s) => s.broker.id === broker.id);
                    const isExpensive = broker.feeTier === 'CORRETAGEM_CARA';
                    const isBest = broker.feeTier === 'TAXA_ZERO_MELHOR';

                    return (
                      <tr key={broker.id} className="hover:bg-neutral-900/60 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-white text-sm">
                            {broker.name}
                          </div>
                          <div className="text-[11px] text-neutral-400 mt-0.5 max-w-[260px]">
                            {broker.globalExchangesCount}
                          </div>
                        </td>

                        <td className="py-3.5 px-3 font-mono tabular-nums">
                          <span
                            className={
                              isExpensive
                                ? 'text-rose-400 font-semibold'
                                : isBest
                                ? 'text-emerald-400 font-semibold'
                                : 'text-amber-300 font-semibold'
                            }
                          >
                            {broker.b3FeeLabel}
                          </span>
                        </td>

                        <td className="py-3.5 px-3 font-mono tabular-nums text-neutral-300">
                          {broker.usFeeLabel}
                        </td>

                        <td className="py-3.5 px-3 text-right font-mono tabular-nums">
                          <span
                            className={`font-bold ${
                              (sim?.totalAnnualCostBrl || 0) === 0
                                ? 'text-emerald-400'
                                : isExpensive
                                ? 'text-rose-400'
                                : 'text-amber-300'
                            }`}
                          >
                            {formatBrl(sim?.totalAnnualCostBrl || 0)}
                          </span>
                        </td>

                        <td className="py-3.5 px-3 font-mono tabular-nums text-neutral-300">
                          {broker.fxSpreadPercent > 0 ? `${broker.fxSpreadPercent.toFixed(2)}%` : 'N/A (B3)'}
                        </td>

                        <td className="py-3.5 px-3 text-neutral-300 max-w-[160px]">
                          {broker.intradayLeverageMax}
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <a
                            href={broker.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 font-medium transition-colors"
                          >
                            <span>Site</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
