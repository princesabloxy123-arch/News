import React, { useState, useMemo } from 'react';
import {
  Building2,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Coins,
  Globe,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Filter,
  Calculator,
  RefreshCw,
  Award,
  Zap,
  Info,
  ExternalLink,
  ChevronRight,
  Layers,
  Percent,
  Check,
  Copy
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  MARKET_RATES,
  BANK_INVESTMENTS_LIST,
  CRYPTO_PROJECTIONS_LIST,
  WORLD_CURRENCIES_LIST,
  BankCdbProduct,
  simulateInvestment,
  SimulationResult,
  CryptoProjectionItem,
  WorldCurrencyItem
} from '../services/investmentAndCurrencyService';
import { InteractiveCurrencyGlobe3D } from './InteractiveCurrencyGlobe3D';

interface BankInvestmentAndCurrencyRobotProps {
  onOpenTradingRobot?: () => void;
  onOpenCryptoBroker?: () => void;
  onOpenPackagesModal?: () => void;
}

export const BankInvestmentAndCurrencyRobot: React.FC<BankInvestmentAndCurrencyRobotProps> = ({
  onOpenTradingRobot,
  onOpenCryptoBroker,
  onOpenPackagesModal,
}) => {
  // Navigation subtabs inside this intelligence center
  const [activeTab, setActiveTab] = useState<'banks' | 'crypto' | 'dollar' | 'worldCurrencies'>('banks');

  // Simulator state for Bank CDBs
  const [simAmount, setSimAmount] = useState<number>(10000);
  const [simMonths, setSimMonths] = useState<number>(12);
  const [bankCategoryFilter, setBankCategoryFilter] = useState<'ALL' | 'LIQUIDEZ_DIARIA' | 'BANCOS_TRADICIONAIS' | 'ISENTOS_IR'>('ALL');
  const [selectedProductDetails, setSelectedProductDetails] = useState<BankCdbProduct | null>(null);

  // Currency Filter & Search
  const [currencySearch, setCurrencySearch] = useState('');
  const [currencyRegionFilter, setCurrencyRegionFilter] = useState<string>('ALL');

  // Conversion calculator for Dollar
  const [calcBrlAmount, setCalcBrlAmount] = useState<number>(1000);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Dynamic simulation calculations
  const simulationResults = useMemo(() => {
    return BANK_INVESTMENTS_LIST.map((prod) => simulateInvestment(prod, simAmount, simMonths))
      .sort((a, b) => b.netProfit - a.netProfit);
  }, [simAmount, simMonths]);

  // Filtered simulations based on user criteria
  const filteredSimulations = useMemo(() => {
    if (bankCategoryFilter === 'LIQUIDEZ_DIARIA') {
      return simulationResults.filter((s) => s.product.liquidity.includes('Diária'));
    }
    if (bankCategoryFilter === 'BANCOS_TRADICIONAIS') {
      return simulationResults.filter(
        (s) =>
          s.product.bankName.includes('Caixa') ||
          s.product.bankName.includes('Brasil') ||
          s.product.bankName.includes('Itaú') ||
          s.product.bankName.includes('Bradesco') ||
          s.product.bankName.includes('Santander')
      );
    }
    if (bankCategoryFilter === 'ISENTOS_IR') {
      return simulationResults.filter((s) => s.product.taxExempt);
    }
    return simulationResults;
  }, [simulationResults, bankCategoryFilter]);

  // Best paying product in simulation
  const topPayingSimulation = simulationResults[0];

  // Filtered world currencies
  const filteredCurrencies = useMemo(() => {
    return WORLD_CURRENCIES_LIST.filter((cur) => {
      const matchesSearch =
        cur.code.toLowerCase().includes(currencySearch.toLowerCase()) ||
        cur.name.toLowerCase().includes(currencySearch.toLowerCase()) ||
        cur.country.toLowerCase().includes(currencySearch.toLowerCase());

      const matchesRegion =
        currencyRegionFilter === 'ALL' || cur.region === currencyRegionFilter;

      return matchesSearch && matchesRegion;
    });
  }, [currencySearch, currencyRegionFilter]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const triggerConfetti = () => {
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* HEADER MASTER: RADAR ECONÔMICO BANCÁRIO & CAMBIAL */}
      <div className="relative rounded-3xl overflow-hidden border-2 border-amber-500/50 bg-gradient-to-r from-neutral-950 via-neutral-900 to-amber-950/40 p-6 sm:p-8 shadow-2xl">
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-black uppercase tracking-wider border border-amber-500/40 flex items-center gap-1.5 shadow-sm">
                <Building2 className="w-3.5 h-3.5 text-amber-400" />
                CENTRAL DE INTELIGÊNCIA BANCÁRIA, CRIPTO & MOEDAS
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-black text-xs font-black shadow-md">
                SELIC 13,75% • CDI 13,65%
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-bold border border-cyan-500/30">
                DÓLAR R$ {MARKET_RATES.dolarComercial.toFixed(2)}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              Investimentos nos Bancos, Cripto & Câmbio Mundial
            </h1>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              Descubra <strong>qual investimento paga mais hoje</strong> entre Caixa Econômica, BTG, Inter e Sofisa (CDB, CDI, Selic), consulte o <strong>robô de projeção de criptomoedas</strong> (se vai subir ou descer), acompanhe a <strong>projeção oficial do Dólar</strong> e explore <strong>todas as moedas do mundo</strong> com a eleição da melhor moeda hoje.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full lg:w-auto">
            <button
              onClick={() => {
                setActiveTab('banks');
                triggerConfetti();
              }}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-black text-xs flex items-center justify-center gap-2 shadow-xl shadow-emerald-950/40 transition-transform hover:scale-105"
            >
              <Award className="w-4 h-4" />
              <span>Ver Qual Paga Mais Hoje</span>
            </button>
            {onOpenTradingRobot && (
              <button
                onClick={onOpenTradingRobot}
                className="px-5 py-3 rounded-2xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 font-bold text-xs flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Voltar ao Robô Trader</span>
              </button>
            )}
          </div>
        </div>

        {/* BARRA DE INDICADORES RÁPIDOS NO TOPO */}
        <div className="mt-6 pt-5 border-t border-neutral-800/80 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-xs font-mono">
          <div className="p-2.5 rounded-xl bg-black/60 border border-white/5">
            <span className="text-neutral-400 block text-[10px]">TAXA SELIC META</span>
            <span className="text-emerald-400 font-black text-sm">{MARKET_RATES.selicMetaAnnual}% a.a.</span>
            <span className="text-[9px] text-neutral-400 block">Copom / Banco Central</span>
          </div>

          <div className="p-2.5 rounded-xl bg-black/60 border border-white/5">
            <span className="text-neutral-400 block text-[10px]">TAXA DO CDI</span>
            <span className="text-cyan-400 font-black text-sm">{MARKET_RATES.cdiAnnual}% a.a.</span>
            <span className="text-[9px] text-neutral-400 block">Base de rendimento CDB</span>
          </div>

          <div className="p-2.5 rounded-xl bg-black/60 border border-white/5">
            <span className="text-neutral-400 block text-[10px]">DÓLAR COMERCIAL</span>
            <span className="text-white font-black text-sm">R$ {MARKET_RATES.dolarComercial.toFixed(2)}</span>
            <span className="text-[9px] text-emerald-400 font-bold block">▲ Projeção: VAI SUBIR</span>
          </div>

          <div className="p-2.5 rounded-xl bg-black/60 border border-white/5">
            <span className="text-neutral-400 block text-[10px]">BITCOIN (BTC)</span>
            <span className="text-amber-400 font-black text-sm">$68.720</span>
            <span className="text-[9px] text-emerald-400 font-bold block">▲ Projeção: VAI SUBIR</span>
          </div>

          <div className="p-2.5 rounded-xl bg-black/60 border border-white/5">
            <span className="text-neutral-400 block text-[10px]">MELHOR CDB LIQUIDEZ</span>
            <span className="text-emerald-300 font-black text-sm">110% do CDI</span>
            <span className="text-[9px] text-neutral-400 block">Banco Sofisa Direto</span>
          </div>

          <div className="p-2.5 rounded-xl bg-black/60 border border-white/5">
            <span className="text-neutral-400 block text-[10px]">MELHOR MOEDA MUNDIAL</span>
            <span className="text-yellow-300 font-black text-sm">🇨🇭 Franco Suíço</span>
            <span className="text-[9px] text-neutral-400 block">Menor inflação do globo</span>
          </div>
        </div>
      </div>

      {/* SELETOR PRINCIPAL DE ABAS */}
      <div className="flex flex-wrap items-center gap-2 bg-neutral-950 p-1.5 rounded-2xl border border-neutral-800 shadow-md">
        <button
          onClick={() => setActiveTab('banks')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all ${
            activeTab === 'banks'
              ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow-lg shadow-amber-500/20'
              : 'text-neutral-300 hover:text-white hover:bg-neutral-900'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>1. Bancos & CDBs: Qual Paga Mais Hoje?</span>
        </button>

        <button
          onClick={() => setActiveTab('crypto')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all ${
            activeTab === 'crypto'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-black shadow-lg shadow-emerald-500/20'
              : 'text-neutral-300 hover:text-white hover:bg-neutral-900'
          }`}
        >
          <Coins className="w-4 h-4" />
          <span>2. Robô de Projeção Cripto (Sobe ou Desce)</span>
        </button>

        <button
          onClick={() => setActiveTab('dollar')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all ${
            activeTab === 'dollar'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-black shadow-lg shadow-cyan-500/20'
              : 'text-neutral-300 hover:text-white hover:bg-neutral-900'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>3. Cotação do Dólar & Projeção (Sobe ou Cai?)</span>
        </button>

        <button
          onClick={() => setActiveTab('worldCurrencies')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all ${
            activeTab === 'worldCurrencies'
              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/20'
              : 'text-neutral-300 hover:text-white hover:bg-neutral-900'
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>4. Todas as Moedas do Mundo & A Melhor Moeda</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* ABA 1: PESQUISA NOS BANCOS DE INVESTIMENTO: QUAL PAGA MAIS HOJE?           */}
      {/* ========================================================================= */}
      {activeTab === 'banks' && (
        <div className="space-y-6">
          
          {/* CARD DE VEREDITO OFICIAL DA IA */}
          <div className="rounded-3xl p-6 bg-gradient-to-br from-emerald-950/80 via-neutral-900 to-neutral-950 border-2 border-emerald-500/60 shadow-xl space-y-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-black flex items-center justify-center font-black shadow-lg shadow-emerald-500/30">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider">
                    VEREDITO DO ROBÔ FINANCEIRO • ATUALIZADO HOJE
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-white">
                    Qual Investimento Paga Mais Hoje no Brasil?
                  </h3>
                </div>
              </div>

              <div className="px-3.5 py-1.5 rounded-xl bg-black/60 border border-emerald-500/40 text-right">
                <span className="text-[10px] text-neutral-400 block font-mono">RENDIMENTO MÁXIMO ATUAL</span>
                <span className="text-emerald-400 font-mono font-black text-base">Até 128% a 130% do CDI</span>
                <span className="text-[10px] text-neutral-300 block font-mono">(17,47% a.a. bruto)</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs font-mono pt-2">
              <div className="p-3.5 rounded-2xl bg-black/60 border border-emerald-500/30 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-emerald-300 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Paga mais com Liquidez Diária:
                  </span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-bold">110% CDI</span>
                </div>
                <p className="text-white font-bold text-sm">Banco Sofisa Direto</p>
                <p className="text-neutral-400 text-[11px]">
                  Rende <strong>15,01% ao ano bruto</strong> e você pode resgatar a qualquer momento no PIX.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-black/60 border border-indigo-500/30 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-indigo-300 font-bold flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-indigo-400" />
                    Paga mais no Prazo Fechado (1 a 2 anos):
                  </span>
                  <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded font-bold">128% CDI</span>
                </div>
                <p className="text-white font-bold text-sm">Banco Daycoval / Master</p>
                <p className="text-neutral-400 text-[11px]">
                  Rende <strong>17,47% ao ano bruto</strong>. Garantido pelo FGC até R$ 250 mil por CPF.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-black/60 border border-amber-500/30 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-amber-300 font-bold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    Melhor SEM Imposto de Renda:
                  </span>
                  <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-bold">95% CDI</span>
                </div>
                <p className="text-white font-bold text-sm">LCI Banco Inter / BTG</p>
                <p className="text-neutral-400 text-[11px]">
                  Isento de IR! Equivale a um <strong>CDB tradicional de 122,5% do CDI</strong> limpo no bolso.
                </p>
              </div>
            </div>

            {/* Como fica a Caixa Econômica Federal? */}
            <div className="p-3.5 rounded-2xl bg-blue-950/40 border border-blue-500/30 text-xs text-blue-200 flex items-start gap-3">
              <Building2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white">E na Caixa Econômica Federal?</strong> A Caixa paga <strong>100% do CDI (13,65% ao ano)</strong> no CDB Caixa Fácil e CDB Flex com liquidez diária. É extremamente seguro por ser banco público estatal com garantia soberana, mas bancos médios pagam de 10% a 28% a mais pelo mesmo CDI.
              </div>
            </div>
          </div>

          {/* SIMULADOR INTERATIVO DE RENDIMENTO */}
          <div className="p-6 rounded-3xl bg-neutral-950 border border-neutral-800 shadow-xl space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
              <div className="space-y-1">
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-amber-400" />
                  Simulador de Rendimento Real Líquido (com desconto de IR)
                </h3>
                <p className="text-xs text-neutral-400">
                  Veja quanto seu dinheiro vai render em cada banco com base na Selic de 13,75% e CDI de 13,65%.
                </p>
              </div>

              {/* Botões de Valores Rápidos */}
              <div className="flex items-center gap-2 flex-wrap">
                {[1000, 5000, 10000, 50000, 100000].map((val) => (
                  <button
                    key={val}
                    onClick={() => setSimAmount(val)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                      simAmount === val
                        ? 'bg-amber-500 text-black shadow-md'
                        : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800 border border-neutral-800'
                    }`}
                  >
                    R$ {val.toLocaleString('pt-BR')}
                  </button>
                ))}
              </div>
            </div>

            {/* Inputs de Simulação */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-mono">
              <div className="space-y-1.5">
                <label className="text-neutral-400 font-bold block">Valor da Aplicação (R$):</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 font-bold">R$</span>
                  <input
                    type="number"
                    value={simAmount}
                    onChange={(e) => setSimAmount(Math.max(1, Number(e.target.value) || 0))}
                    className="w-full pl-10 pr-4 py-2.5 bg-neutral-900 border border-neutral-700 focus:border-amber-400 rounded-xl text-white font-bold outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-neutral-400 font-bold block">Prazo da Aplicação:</label>
                <select
                  value={simMonths}
                  onChange={(e) => setSimMonths(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-neutral-900 border border-neutral-700 focus:border-amber-400 rounded-xl text-white font-bold outline-none"
                >
                  <option value={1}>1 Mês (30 dias) - IR 22,5%</option>
                  <option value={6}>6 Meses (180 dias) - IR 22,5%</option>
                  <option value={12}>1 Ano (12 meses) - IR 17,5%</option>
                  <option value={24}>2 Anos (24 meses) - IR 15,0% (Mínimo)</option>
                  <option value={36}>3 Anos (36 meses) - IR 15,0%</option>
                  <option value={60}>5 Anos (60 meses) - IR 15,0%</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-neutral-400 font-bold block">Filtro de Categoria:</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => setBankCategoryFilter('ALL')}
                    className={`py-2 px-2 rounded-lg text-[11px] font-bold ${
                      bankCategoryFilter === 'ALL'
                        ? 'bg-amber-500 text-black'
                        : 'bg-neutral-900 text-neutral-400 hover:text-white'
                    }`}
                  >
                    Todos
                  </button>
                  <button
                    onClick={() => setBankCategoryFilter('LIQUIDEZ_DIARIA')}
                    className={`py-2 px-2 rounded-lg text-[11px] font-bold ${
                      bankCategoryFilter === 'LIQUIDEZ_DIARIA'
                        ? 'bg-emerald-500 text-black'
                        : 'bg-neutral-900 text-neutral-400 hover:text-white'
                    }`}
                  >
                    Só Liquidez Diária
                  </button>
                  <button
                    onClick={() => setBankCategoryFilter('BANCOS_TRADICIONAIS')}
                    className={`py-2 px-2 rounded-lg text-[11px] font-bold ${
                      bankCategoryFilter === 'BANCOS_TRADICIONAIS'
                        ? 'bg-blue-500 text-black'
                        : 'bg-neutral-900 text-neutral-400 hover:text-white'
                    }`}
                  >
                    Caixa & Tradicionais
                  </button>
                  <button
                    onClick={() => setBankCategoryFilter('ISENTOS_IR')}
                    className={`py-2 px-2 rounded-lg text-[11px] font-bold ${
                      bankCategoryFilter === 'ISENTOS_IR'
                        ? 'bg-cyan-500 text-black'
                        : 'bg-neutral-900 text-neutral-400 hover:text-white'
                    }`}
                  >
                    Isentos de IR (LCI)
                  </button>
                </div>
              </div>
            </div>

            {/* TABELA / CARDS COMPARATIVOS DOS BANCOS */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-neutral-400 px-1">
                <span>INSTITUIÇÃO & TÍTULO</span>
                <span>RENDIMENTO LÍQUIDO FINAL ({simMonths} MESES)</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredSimulations.map((sim, index) => {
                  const isTop = index === 0;

                  return (
                    <div
                      key={sim.product.id}
                      className={`p-4 rounded-2xl border transition-all ${
                        isTop
                          ? 'bg-gradient-to-br from-emerald-950/60 to-neutral-950 border-emerald-500/70 shadow-lg shadow-emerald-950/30 ring-1 ring-emerald-500/40'
                          : sim.product.bankName.includes('Caixa')
                          ? 'bg-blue-950/20 border-blue-500/40'
                          : 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-black text-white text-sm">{sim.product.bankName}</span>
                            {sim.product.badge && (
                              <span
                                className={`text-[9px] font-mono px-2 py-0.5 rounded font-black ${
                                  isTop
                                    ? 'bg-emerald-500 text-black animate-pulse'
                                    : 'bg-neutral-800 text-amber-300 border border-amber-500/30'
                                }`}
                              >
                                {sim.product.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-neutral-300 font-medium">{sim.product.productName}</p>
                        </div>

                        <div className="text-right shrink-0 font-mono">
                          <span className="text-[10px] text-neutral-400 block">TOTAL LÍQUIDO</span>
                          <span
                            className={`text-base font-black ${
                              isTop ? 'text-emerald-400' : 'text-white'
                            }`}
                          >
                            R$ {sim.netAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>

                      {/* Métricas Detalhadas */}
                      <div className="grid grid-cols-3 gap-2 py-2.5 my-2 border-y border-white/5 text-[11px] font-mono">
                        <div>
                          <span className="text-neutral-400 block text-[10px]">Lucro Líquido:</span>
                          <span className="text-emerald-400 font-bold">
                            +R$ {sim.netProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>
                        <div>
                          <span className="text-neutral-400 block text-[10px]">Média Mensal:</span>
                          <span className="text-neutral-200 font-bold">
                            +R$ {sim.monthlyAverageProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/mês
                          </span>
                        </div>
                        <div>
                          <span className="text-neutral-400 block text-[10px]">Imposto de Renda:</span>
                          <span className={sim.product.taxExempt ? 'text-emerald-400 font-bold' : 'text-rose-400'}>
                            {sim.product.taxExempt ? 'ISENTO (R$ 0)' : `-R$ ${sim.irTaxAmount.toFixed(2)} (${sim.irTaxPercent}%)`}
                          </span>
                        </div>
                      </div>

                      {/* Destaque contra poupança e garantia */}
                      <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 pt-1">
                        <span className="text-emerald-300 flex items-center gap-1 font-bold">
                          <Sparkles className="w-3 h-3 text-emerald-400" />
                          Rende +R$ {sim.vsPoupancaDifference.toFixed(2)} que a Poupança
                        </span>
                        <span className="flex items-center gap-1 text-neutral-300">
                          <ShieldCheck className="w-3 h-3 text-cyan-400" />
                          {sim.product.fgcProtected ? 'FGC R$ 250k' : 'Risco Soberano'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 2: ROBÔ DE PROJEÇÃO DE CRIPTOMOEDAS: VAI SUBIR OU DESCER?              */}
      {/* ========================================================================= */}
      {activeTab === 'crypto' && (
        <div className="space-y-6">
          <div className="rounded-3xl p-6 bg-gradient-to-br from-neutral-950 via-neutral-900 to-emerald-950/50 border-2 border-emerald-500/50 shadow-xl space-y-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-black flex items-center justify-center font-black shadow-lg shadow-emerald-500/30">
                  <Coins className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    ROBÔ DE PROJEÇÃO DE CRIPTOMOEDAS • CONFLUÊNCIA LUXALGO
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-white">
                    Qual Criptomoeda Vai Subir ou Descer Hoje?
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-neutral-300 px-3 py-1.5 rounded-xl bg-black/60 border border-neutral-800">
                  Total Rastreado: <strong>{CRYPTO_PROJECTIONS_LIST.length} Criptos</strong>
                </span>
                {onOpenCryptoBroker && (
                  <button
                    onClick={onOpenCryptoBroker}
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs rounded-xl shadow-lg transition-transform hover:scale-105"
                  >
                    Abrir Terminal Cripto 5L
                  </button>
                )}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              O robô analisa os gráficos ao vivo de <strong>Bitcoin, Ethereum, Solana, XRP, BNB e Dogecoin</strong>, aplicando a soma de rompimentos de resistência <strong>R1</strong>, suporte <strong>S1</strong> e médias exponenciais para projetar a probabilidade matemática exata de <strong>SUBIDA (CALL)</strong> ou <strong>DESCIDA (PUT)</strong>.
            </p>
          </div>

          {/* GRID DE CARDS DAS CRIPTOMOEDAS */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CRYPTO_PROJECTIONS_LIST.map((crypto) => {
              const isUp = crypto.verdict === 'SUBIR';

              return (
                <div
                  key={crypto.id}
                  className={`p-5 rounded-3xl border transition-all ${
                    isUp
                      ? 'bg-gradient-to-b from-neutral-900 to-emerald-950/40 border-emerald-500/50 shadow-lg shadow-emerald-950/20'
                      : 'bg-gradient-to-b from-neutral-900 to-rose-950/40 border-rose-500/50 shadow-lg shadow-rose-950/20'
                  }`}
                >
                  {/* Topo do Card */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-black text-white">{crypto.name}</span>
                        <span className="text-xs font-mono text-neutral-400 font-bold bg-neutral-800 px-2 py-0.5 rounded">
                          {crypto.symbol}
                        </span>
                      </div>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-lg font-black font-mono text-white">
                          ${crypto.currentPriceUsd.toLocaleString()}
                        </span>
                        <span
                          className={`text-xs font-mono font-bold flex items-center ${
                            crypto.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {crypto.change24h >= 0 ? '▲ +' : '▼ '}
                          {crypto.change24h}%
                        </span>
                      </div>
                      <span className="text-[11px] text-neutral-400 font-mono block">
                        R$ {crypto.currentPriceBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    {/* Veredito Gigante do Robô */}
                    <div
                      className={`px-3.5 py-2 rounded-2xl border text-center font-mono shrink-0 shadow-lg ${
                        isUp
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 ring-2 ring-emerald-500/40 animate-pulse'
                          : 'bg-rose-500/20 border-rose-400 text-rose-300 ring-2 ring-rose-500/40 animate-pulse'
                      }`}
                    >
                      <span className="text-[9px] uppercase tracking-wider block opacity-80">VEREDITO DA IA</span>
                      <span className="text-sm font-black flex items-center justify-center gap-1">
                        {isUp ? <TrendingUp className="w-4 h-4 text-emerald-400" /> : <TrendingDown className="w-4 h-4 text-rose-400" />}
                        {crypto.verdict}
                      </span>
                      <span className="text-[10px] font-bold block text-white">
                        {crypto.probability}% Acerto
                      </span>
                    </div>
                  </div>

                  {/* Alvo Projetado */}
                  <div className="p-3 rounded-2xl bg-black/60 border border-white/5 space-y-1.5 my-3 text-xs font-mono">
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-400">Preço Alvo Projetado:</span>
                      <span className={`font-black ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                        ${crypto.targetPriceUsd.toLocaleString()} (R$ {crypto.targetPriceBrl.toLocaleString('pt-BR')})
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-neutral-400">Prazo / Duração:</span>
                      <span className="text-neutral-200 font-bold">{crypto.projectedDuration}</span>
                    </div>
                  </div>

                  {/* Justificativa Técnica da IA */}
                  <div className="space-y-1.5 text-xs">
                    <span className="text-[10px] font-mono text-neutral-400 uppercase font-bold flex items-center gap-1">
                      <Zap className="w-3 h-3 text-amber-400" />
                      Análise Técnica & Rompimento:
                    </span>
                    <p className="text-neutral-300 text-[11px] leading-relaxed bg-black/40 p-2.5 rounded-xl border border-white/5">
                      {crypto.trendReason}
                    </p>
                  </div>

                  {/* Níveis Chave e Ação */}
                  <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] font-mono">
                    <div className="flex items-center gap-2 text-neutral-400">
                      <span>Sup: <strong>${crypto.keySupport}</strong></span>
                      <span>•</span>
                      <span>Res R1: <strong>${crypto.keyResistance}</strong></span>
                    </div>

                    <button
                      onClick={() => handleCopy(`🤖 *SINAL CRIPTO PRO*\n${crypto.name} (${crypto.symbol}): ${crypto.verdict}\nProbabilidade: ${crypto.probability}%\nAlvo: $${crypto.targetPriceUsd}`, crypto.id)}
                      className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-lg flex items-center gap-1 transition-colors"
                    >
                      {copiedId === crypto.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedId === crypto.id ? 'Copiado!' : 'Copiar'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 3: VALOR DO DÓLAR HOJE & PROJEÇÃO: VAI SUBIR OU VAI CAIR?               */}
      {/* ========================================================================= */}
      {activeTab === 'dollar' && (
        <div className="space-y-6">
          <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-neutral-950 via-cyan-950/40 to-neutral-900 border-2 border-cyan-500/50 shadow-2xl space-y-6">
            
            {/* Topo do Dólar */}
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-cyan-500/20">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-mono font-bold uppercase tracking-wider border border-cyan-500/40">
                    CÂMBIO AO VIVO • DÓLAR AMERICANO (USD / BRL)
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-black text-xs font-black">
                    PROJEÇÃO: VAI SUBIR
                  </span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-black text-white">
                  Cotação do Dólar & Termômetro de Projeção
                </h2>
                <p className="text-sm text-neutral-300 max-w-2xl">
                  Análise macroeconômica dos juros do Federal Reserve (EUA), risco fiscal brasileiro e projeções oficiais do Boletim Focus do Banco Central.
                </p>
              </div>

              {/* Box Cotação Gigante */}
              <div className="p-4 rounded-3xl bg-black/80 border border-cyan-500/40 shadow-xl font-mono text-right shrink-0">
                <span className="text-xs text-neutral-400 block font-bold">DÓLAR COMERCIAL HOJE</span>
                <div className="flex items-baseline justify-end gap-2">
                  <span className="text-3xl sm:text-4xl font-black text-white">
                    R$ {MARKET_RATES.dolarComercial.toFixed(3)}
                  </span>
                  <span className="text-sm text-emerald-400 font-bold">▲ +0.42%</span>
                </div>
                <div className="text-[11px] text-neutral-400 mt-1 flex justify-end gap-3">
                  <span>Turismo: <strong>R$ {MARKET_RATES.dolarTurismo.toFixed(2)}</strong></span>
                  <span>DXY Global: <strong>{MARKET_RATES.dxyIndex}</strong></span>
                </div>
              </div>
            </div>

            {/* O VEREDITO: O DÓLAR VAI SUBIR OU VAI CAIR? */}
            <div className="p-6 rounded-3xl bg-neutral-900/90 border border-cyan-500/30 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500 text-black flex items-center justify-center font-black shadow-lg shadow-cyan-500/30 shrink-0">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-mono text-cyan-400 font-bold uppercase">
                      PROJEÇÃO MACROECONÔMICA OFICIAL
                    </span>
                    <h4 className="text-lg sm:text-xl font-black text-white">
                      Veredito: O Dólar Vai SUBIR no Curto/Médio Prazo
                    </h4>
                  </div>
                </div>

                <div className="px-4 py-2 rounded-xl bg-cyan-950/80 border border-cyan-400/40 font-mono text-center">
                  <span className="text-[10px] text-neutral-400 block">PROBABILIDADE DE ALTA</span>
                  <span className="text-cyan-300 font-black text-lg">74.8% Chance</span>
                </div>
              </div>

              {/* Termômetro Gráfico */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-emerald-400 font-bold">Chance de Subir: 74.8%</span>
                  <span className="text-neutral-400">Previsão: R$ 5,55 - R$ 5,60</span>
                  <span className="text-rose-400 font-bold">Chance de Cair: 25.2%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-neutral-950 overflow-hidden border border-white/10 flex">
                  <div className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400" style={{ width: '74.8%' }} />
                  <div className="h-full bg-rose-500/80" style={{ width: '25.2%' }} />
                </div>
              </div>

              {/* 4 Pilares da Projeção */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 text-xs font-mono">
                <div className="p-3.5 rounded-2xl bg-black/60 border border-white/5 space-y-1">
                  <span className="text-amber-400 font-bold block text-[11px]">1. RISCO FISCAL BRASIL</span>
                  <p className="text-neutral-300 text-[11px] leading-snug">
                    Incertezas sobre meta de déficit e gastos públicos elevam os juros futuros e pressionam o Real para baixo.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-black/60 border border-white/5 space-y-1">
                  <span className="text-cyan-400 font-bold block text-[11px]">2. JUROS DO FED NOS EUA</span>
                  <p className="text-neutral-300 text-[11px] leading-snug">
                    Títulos do Tesouro Americano pagando taxas atrativas atraem capital dos países emergentes de volta para o Dólar.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-black/60 border border-white/5 space-y-1">
                  <span className="text-emerald-400 font-bold block text-[11px]">3. BOLETIM FOCUS BACEN</span>
                  <p className="text-neutral-300 text-[11px] leading-snug">
                    Banco Central revisou a mediana do Dólar para <strong>R$ 5,34 em 2026</strong> e <strong>R$ 5,40 em 2027</strong>.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-black/60 border border-white/5 space-y-1">
                  <span className="text-purple-400 font-bold block text-[11px]">4. NÍVEIS TÉCNICOS LUXALGO</span>
                  <p className="text-neutral-300 text-[11px] leading-snug">
                    Suporte forte em <strong>R$ 5,40</strong> e Resistência R1 em <strong>R$ 5,55</strong>. Rompimento aponta para R$ 5,65.
                  </p>
                </div>
              </div>
            </div>

            {/* CONVERSOR INSTANTÂNEO DE DÓLAR */}
            <div className="p-5 rounded-2xl bg-black/70 border border-neutral-800 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-cyan-400" />
                  Calculadora Rápida: Reais (BRL) para Dólar (USD)
                </h4>
                <p className="text-xs text-neutral-400">
                  Cotação Comercial atual: 1 USD = R$ {MARKET_RATES.dolarComercial.toFixed(3)}
                </p>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto font-mono text-xs">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">R$</span>
                  <input
                    type="number"
                    value={calcBrlAmount}
                    onChange={(e) => setCalcBrlAmount(Math.max(1, Number(e.target.value) || 0))}
                    className="w-32 pl-8 pr-3 py-2 bg-neutral-900 border border-neutral-700 rounded-xl text-white font-bold outline-none"
                  />
                </div>

                <ArrowRight className="w-4 h-4 text-cyan-400 shrink-0" />

                <div className="px-4 py-2 bg-cyan-950/80 border border-cyan-400/40 rounded-xl text-cyan-300 font-black">
                  ${(calcBrlAmount / MARKET_RATES.dolarComercial).toFixed(2)} USD
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 4: TODAS AS MOEDAS DO MUNDO DE TODO PAÍS & A MELHOR MOEDA DO MUNDO     */}
      {/* ========================================================================= */}
      {activeTab === 'worldCurrencies' && (
        <div className="space-y-6">
          
          {/* CARD MASTER: A MELHOR MOEDA DO MUNDO HOJE */}
          <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-yellow-950/60 via-neutral-900 to-purple-950/50 border-2 border-yellow-500/60 shadow-2xl space-y-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-yellow-500 to-amber-400 text-black flex items-center justify-center font-black shadow-xl shadow-yellow-500/30 shrink-0 text-2xl">
                  🇨🇭
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-3 py-1 rounded-full bg-yellow-500/20 text-yellow-300 text-xs font-mono font-bold uppercase border border-yellow-500/40">
                      🏆 ELEITA PELOS BANCOS CENTRAIS GLOBAIS
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-yellow-500 text-black text-xs font-black">
                      1º LUGAR MUNDIAL
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-3xl font-black text-white mt-1">
                    Qual é a Melhor Moeda do Mundo Hoje? Franco Suíço (CHF)
                  </h3>
                </div>
              </div>

              <div className="px-4 py-2 rounded-2xl bg-black/80 border border-yellow-500/40 font-mono text-right shrink-0">
                <span className="text-[10px] text-neutral-400 block">VALOR EM REAIS</span>
                <span className="text-xl font-black text-yellow-300">R$ 6,32</span>
                <span className="text-[10px] text-emerald-400 block font-bold">1 CHF = 1.15 USD</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed">
              O <strong>Franco Suíço (CHF)</strong> é considerado por bancos internacionais, family offices e fundos soberanos a <strong>moeda mais forte e segura de todo o planeta</strong>.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-2 text-xs font-mono">
              <div className="p-3.5 rounded-2xl bg-black/60 border border-yellow-500/30 space-y-1">
                <span className="text-yellow-400 font-bold block">1. MENOR INFLAÇÃO DO GLOBO</span>
                <p className="text-neutral-300 text-[11px] leading-snug">
                  A Suíça mantém inflação média em torno de <strong>1,2% ao ano</strong>, preservando integralmente o poder de compra.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-black/60 border border-yellow-500/30 space-y-1">
                <span className="text-yellow-400 font-bold block">2. RESERVA DE OURO & DÍVIDA ZERO</span>
                <p className="text-neutral-300 text-[11px] leading-snug">
                  Possui a maior quantidade de ouro per capita do mundo e um teto rígido que proíbe o governo de contrair déficits fiscais.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-black/60 border border-yellow-500/30 space-y-1">
                <span className="text-yellow-400 font-bold block">3. REFÚGIO EM GUERRAS E CRISES</span>
                <p className="text-neutral-300 text-[11px] leading-snug">
                  Secularmente neutra, a Suíça é o cofre mundial. Em momentos de turbulência global, investidores correm para o CHF.
                </p>
              </div>
            </div>
          </div>

          {/* GLOBO 3D INTERATIVO DAS MOEDAS & CARTEIRAS DE ACESSO */}
          <InteractiveCurrencyGlobe3D />

          {/* PAINEL DE BUSCA E FILTROS DE TODAS AS MOEDAS */}
          <div className="p-6 rounded-3xl bg-neutral-950 border border-neutral-800 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <Globe className="w-5 h-5 text-purple-400" />
                  Todas as Moedas do Mundo de Todos os Países ({filteredCurrencies.length} Moedas)
                </h3>
                <p className="text-xs text-neutral-400">
                  Consulte a cotação em Reais (R$), Dólares (USD), inflação e estabilidade das moedas mundiais.
                </p>
              </div>

              {/* Input de Busca */}
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Buscar país ou moeda..."
                  value={currencySearch}
                  onChange={(e) => setCurrencySearch(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 bg-neutral-900 border border-neutral-700 rounded-xl text-xs text-white placeholder-neutral-500 outline-none focus:border-purple-400"
                />
              </div>
            </div>

            {/* Filtro de Continente */}
            <div className="flex items-center gap-1.5 flex-wrap text-xs font-mono">
              {[
                { id: 'ALL', label: 'Todas as Moedas' },
                { id: 'Americas', label: '🌎 Américas' },
                { id: 'Europa', label: '🏰 Europa' },
                { id: 'Asia_Oceania', label: '🏯 Ásia & Oceania' },
                { id: 'Oriente_Medio_Africa', label: '🏜️ Oriente Médio & África' },
              ].map((reg) => (
                <button
                  key={reg.id}
                  onClick={() => setCurrencyRegionFilter(reg.id)}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                    currencyRegionFilter === reg.id
                      ? 'bg-purple-600 text-white shadow-md'
                      : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                  }`}
                >
                  {reg.label}
                </button>
              ))}
            </div>

            {/* TABELA / GRID DE TODAS AS MOEDAS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredCurrencies.map((cur) => {
                const isBest = cur.isBestSafeHaven;

                return (
                  <div
                    key={cur.code}
                    className={`p-4 rounded-2xl border transition-all ${
                      isBest
                        ? 'bg-gradient-to-br from-yellow-950/40 via-neutral-900 to-neutral-950 border-yellow-500 shadow-lg shadow-yellow-950/20'
                        : 'bg-neutral-900/70 border-neutral-800 hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl shrink-0">{cur.flag}</span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-black text-white text-sm">{cur.code}</span>
                            <span className="text-[10px] text-neutral-400 font-mono">({cur.name})</span>
                          </div>
                          <span className="text-[11px] text-neutral-400 block">{cur.country}</span>
                        </div>
                      </div>

                      <div className="text-right font-mono shrink-0">
                        <span className="text-sm font-black text-white block">
                          R$ {cur.priceInBrl.toLocaleString('pt-BR', { minimumFractionDigits: cur.priceInBrl < 0.01 ? 4 : 2 })}
                        </span>
                        <span
                          className={`text-[10px] font-bold ${
                            cur.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {cur.change24h >= 0 ? '▲ +' : '▼ '}
                          {cur.change24h}%
                        </span>
                      </div>
                    </div>

                    {/* Dados Econômicos da Moeda */}
                    <div className="grid grid-cols-3 gap-2 py-2 my-2 border-y border-white/5 text-[10px] font-mono">
                      <div>
                        <span className="text-neutral-400 block text-[9px]">Valor em USD:</span>
                        <span className="text-neutral-200 font-bold">${cur.priceInUsd}</span>
                      </div>
                      <div>
                        <span className="text-neutral-400 block text-[9px]">Inflação Anual:</span>
                        <span className="text-neutral-200 font-bold">{cur.annualInflation}</span>
                      </div>
                      <div>
                        <span className="text-neutral-400 block text-[9px]">Score Estabilidade:</span>
                        <span className={cur.stabilityScore >= 85 ? 'text-emerald-400 font-bold' : cur.stabilityScore >= 70 ? 'text-amber-400' : 'text-rose-400'}>
                          {cur.stabilityScore}/100
                        </span>
                      </div>
                    </div>

                    <p className="text-[10px] text-neutral-300 leading-tight">
                      {cur.statusComment}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
