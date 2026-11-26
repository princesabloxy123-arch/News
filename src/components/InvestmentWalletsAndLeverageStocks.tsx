import React, { useState } from 'react';
import {
  Globe,
  Wallet,
  TrendingUp,
  ShieldCheck,
  Building2,
  ExternalLink,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Award,
  Zap,
  Info,
  DollarSign,
  ChevronRight,
  Coins,
  Percent,
  Check,
  Copy
} from 'lucide-react';
import {
  INVESTMENT_WALLETS_LIST,
  PENSION_PLAN_GUIDES,
  WORLD_CURRENCIES_LIST,
} from '../services/investmentAndCurrencyService';
import { InteractiveCurrencyGlobe3D } from './InteractiveCurrencyGlobe3D';
import { GlobalStocksBrokerAnalyzer } from './GlobalStocksBrokerAnalyzer';

interface InvestmentWalletsAndLeverageStocksProps {
  onOpenTradingRobot?: () => void;
  onOpenPackagesModal?: () => void;
}

export const InvestmentWalletsAndLeverageStocks: React.FC<InvestmentWalletsAndLeverageStocksProps> = ({
  onOpenTradingRobot,
  onOpenPackagesModal,
}) => {
  const [subTab, setSubTab] = useState<'leverageStocks' | 'globe' | 'wallets' | 'pension'>('leverageStocks');
  const [selectedCurrencyCode, setSelectedCurrencyCode] = useState<string>('CHF');

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* HEADER MASTER DA SESSÃO */}
      <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-neutral-950 via-slate-900 to-indigo-950/60 border-2 border-indigo-500/50 shadow-2xl space-y-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-mono font-bold uppercase tracking-wider border border-indigo-500/40 flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-indigo-400" />
                CENTRAL GLOBAL: GLOBO 3D, CARTEIRAS & AÇÕES ALAVANCADAS
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-black text-xs font-black">
                BRASIL & INTERNACIONAL
              </span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              Ações do Mundo, Auditoria de Corretagem & Globo 3D
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Analise no banco do robô <strong>todas as principais ações do mundo</strong> (B3, EUA, Europa, Ásia e Américas) com foco em alavancagem de 1 semana, descubra <strong>qual corretora ou banco cobra a corretagem mais cara</strong> versus as <strong>melhores taxas zero</strong>, explore o <strong>Globo 3D de moedas</strong> e compare <strong>PGBL e VGBL</strong>.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenTradingRobot && (
              <button
                type="button"
                onClick={onOpenTradingRobot}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-xs flex items-center justify-center gap-2 shadow-xl shadow-amber-950/40 transition-transform hover:scale-105"
              >
                <Zap className="w-4 h-4 text-black" />
                <span>Voltar ao Robô Trader</span>
              </button>
            )}
          </div>
        </div>

        {/* NAVEGAÇÃO DE SUB-ABAS */}
        <div className="pt-3 border-t border-white/10 flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setSubTab('leverageStocks')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              subTab === 'leverageStocks'
                ? 'bg-emerald-500 text-black font-black shadow-lg shadow-emerald-500/20'
                : 'bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-800'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>1. Ações do Mundo & Corretagem (1 Semana)</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('globe')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              subTab === 'globe'
                ? 'bg-cyan-500 text-black font-black shadow-lg shadow-cyan-500/20'
                : 'bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-800'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>2. Globo 3D & Acesso às Moedas</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('wallets')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              subTab === 'wallets'
                ? 'bg-indigo-600 text-white font-black shadow-lg shadow-indigo-600/30'
                : 'bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-800'
            }`}
          >
            <Wallet className="w-4 h-4" />
            <span>3. Melhores Carteiras (Nacional e Internacional)</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('pension')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              subTab === 'pension'
                ? 'bg-purple-600 text-white font-black shadow-lg shadow-purple-600/30'
                : 'bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>4. Guia Previdência: PGBL vs VGBL</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SUB-ABA 1: GLOBO 3D DE TODAS AS MOEDAS & QUAL CARTEIRA DÁ ACESSO           */}
      {/* ========================================================================= */}
      {subTab === 'globe' && (
        <div className="space-y-6">
          <InteractiveCurrencyGlobe3D
            selectedCurrencyCode={selectedCurrencyCode}
            onSelectCurrency={(cur) => setSelectedCurrencyCode(cur.code)}
          />

          {/* Tabela Resumo: Todas as Moedas do Globo e a Carteira Recomendada */}
          <div className="p-6 rounded-3xl bg-neutral-950 border border-neutral-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                  <Coins className="w-5 h-5 text-amber-400" />
                  Mapeamento de Moedas Globais: Em Qual Carteira Comprar Cada Uma?
                </h3>
                <p className="text-xs text-neutral-400">
                  Para brasileiros investirem legalmente com a menor taxa de IOF (1,1%) e spread comercial.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {WORLD_CURRENCIES_LIST.slice(0, 12).map((cur) => (
                <div
                  key={cur.code}
                  className="p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 space-y-2 hover:border-cyan-500/40 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{cur.flag}</span>
                      <div>
                        <span className="font-black text-white text-sm">{cur.code}</span>
                        <span className="text-[10px] text-neutral-400 block">{cur.country}</span>
                      </div>
                    </div>

                    <div className="text-right font-mono text-xs">
                      <span className="font-black text-white">R$ {cur.priceInBrl.toFixed(2)}</span>
                      <span className="text-[10px] text-neutral-400 block">${cur.priceInUsd} USD</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/5 space-y-1 text-xs">
                    <span className="text-[10px] text-cyan-400 font-mono font-bold block">
                      Carteiras que dão acesso:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {cur.accessibleWallets.map((w, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded bg-black/60 text-cyan-200 border border-cyan-500/30 text-[10px] font-bold"
                        >
                          {w}
                        </span>
                      ))}
                    </div>
                    <p className="text-[10px] text-neutral-300 leading-snug pt-1">
                      {cur.walletRecommendation}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-ABA 2: AS MELHORES CARTEIRAS DE INVESTIMENTO (NACIONAL E INTERNACIONAL) */}
      {/* ========================================================================= */}
      {subTab === 'wallets' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-950/60 to-neutral-950 border border-indigo-500/40 space-y-2">
            <span className="text-xs font-mono text-indigo-400 font-bold uppercase tracking-wider">
              GUIA DEFINITIVO PARA INVESTIDORES DO BRASIL
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-white">
              As Melhores Carteiras e Corretoras Nacionais e Internacionais
            </h3>
            <p className="text-xs sm:text-sm text-neutral-300">
              Para quem mora no Brasil, a melhor estratégia é combinar uma <strong>carteira multimoeda (Wise)</strong> para viajar e guardar moedas do mundo, uma <strong>corretora americana (Nomad, Avenue ou IBKR)</strong> para comprar ações de Wall Street protegidas pelo SIPC e uma <strong>corretora nacional (BTG Pactual ou XP)</strong> para a renda fixa Selic/CDI no Brasil.
            </p>
          </div>

          {/* GRID DAS CARTEIRAS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {INVESTMENT_WALLETS_LIST.map((wallet) => (
              <div
                key={wallet.id}
                className="p-5 sm:p-6 rounded-3xl bg-neutral-950/90 border border-neutral-800 hover:border-indigo-500/60 transition-all shadow-xl space-y-4"
              >
                {/* Topo da Carteira */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl shrink-0">{wallet.flag}</span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-base sm:text-lg font-black text-white">{wallet.name}</h4>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">
                          {wallet.countryOrigin}
                        </span>
                      </div>
                      <span className="text-xs text-amber-400 font-bold block">{wallet.badge}</span>
                    </div>
                  </div>

                  <span className="text-xs font-mono font-bold bg-neutral-900 px-2.5 py-1 rounded-xl text-neutral-300 shrink-0">
                    ⭐ {wallet.appStoreRating} / 5.0
                  </span>
                </div>

                {/* Destaques de Taxa e Moedas */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-3 rounded-2xl bg-black/60 border border-white/5 text-xs font-mono">
                  <div>
                    <span className="text-neutral-400 block text-[10px]">Taxa IOF:</span>
                    <span className="text-emerald-400 font-bold">{wallet.iofRate}</span>
                  </div>
                  <div>
                    <span className="text-neutral-400 block text-[10px]">Spread Médio:</span>
                    <span className="text-cyan-300 font-bold">{wallet.spreadRate}</span>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="text-neutral-400 block text-[10px]">Proteção:</span>
                    <span className="text-neutral-200 font-bold text-[10px]">{wallet.protection}</span>
                  </div>
                </div>

                {/* Moedas Suportadas */}
                <div className="space-y-1 text-xs">
                  <span className="text-[10px] text-neutral-400 uppercase font-mono font-bold">
                    Moedas e Mercados com Acesso:
                  </span>
                  <p className="text-white font-bold">{wallet.currenciesSupportedCount}</p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {wallet.supportedCurrenciesSummary.map((cur, i) => (
                      <span key={i} className="px-1.5 py-0.5 rounded bg-neutral-900 border border-neutral-700 text-neutral-300 text-[10px] font-mono">
                        {cur}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Por que escolher e para quem serve */}
                <div className="space-y-2 text-xs pt-2 border-t border-white/5">
                  <div>
                    <strong className="text-indigo-300 block mb-0.5">Indicada para:</strong>
                    <p className="text-neutral-300 leading-snug">{wallet.bestFor}</p>
                  </div>
                  <div>
                    <strong className="text-emerald-300 block mb-0.5">Diferencial Exclusivo:</strong>
                    <p className="text-neutral-300 leading-snug">{wallet.whyChoose}</p>
                  </div>
                  <div>
                    <strong className="text-amber-300 block mb-0.5">Acesso a Ações:</strong>
                    <p className="text-neutral-400 text-[11px] leading-snug">{wallet.stocksAccess}</p>
                  </div>
                </div>

                {/* Link de Acesso Oficial */}
                <div className="pt-2 flex items-center justify-between">
                  <a
                    href={wallet.linkWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all hover:scale-102"
                  >
                    <span>Abrir Conta Oficial</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <span className="text-[10px] text-neutral-400 font-mono">Depósito via PIX</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-ABA 1: TODAS AS AÇÕES DO MUNDO & AUDITORIA DE CORRETAGEM (1 SEMANA)   */}
      {/* ========================================================================= */}
      {subTab === 'leverageStocks' && (
        <GlobalStocksBrokerAnalyzer />
      )}

      {/* ========================================================================= */}
      {/* SUB-ABA 4: GUIA DA PREVIDÊNCIA PRIVADA: PGBL VS VGBL                       */}
      {/* ========================================================================= */}
      {subTab === 'pension' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-950/60 to-neutral-950 border border-purple-500/40 space-y-2">
            <span className="text-xs font-mono text-purple-400 font-bold uppercase tracking-wider">
              PLANEJAMENTO TRIBUTÁRIO BRASILEIRO
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-white">
              Previdência Privada: Qual Escolher Entre PGBL e VGBL?
            </h3>
            <p className="text-xs sm:text-sm text-neutral-300">
              A Previdência Privada é o melhor instrumento legal do Brasil para pagar menos imposto de renda, blindar patrimônio e planejar a sucessão familiar sem passar por inventário.
            </p>
          </div>

          {/* Comparativo Card PGBL vs VGBL */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PENSION_PLAN_GUIDES.map((plan) => {
              const isPgbl = plan.term === 'PGBL';

              return (
                <div
                  key={plan.term}
                  className={`p-6 rounded-3xl border shadow-2xl space-y-4 ${
                    isPgbl
                      ? 'bg-gradient-to-b from-neutral-950 to-blue-950/40 border-blue-500/50'
                      : 'bg-gradient-to-b from-neutral-950 to-emerald-950/40 border-emerald-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-3 py-1 rounded-xl text-xs font-mono font-black border ${
                        isPgbl
                          ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                          : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      }`}
                    >
                      {plan.term}
                    </span>
                    <span className="text-xs font-mono text-neutral-400">Previdência Privada</span>
                  </div>

                  <h4 className="text-lg font-black text-white">{plan.title}</h4>

                  <div className="space-y-3 text-xs font-mono">
                    <div className="p-3 rounded-2xl bg-black/60 border border-white/5 space-y-1">
                      <span className="text-neutral-400 block text-[10px]">Para quem é ideal?</span>
                      <p className="text-white font-bold text-[11px] leading-snug">{plan.idealFor}</p>
                    </div>

                    <div className="p-3 rounded-2xl bg-black/60 border border-white/5 space-y-1">
                      <span className="text-emerald-400 block text-[10px]">Dedução no Imposto de Renda:</span>
                      <p className="text-neutral-200 text-[11px] leading-snug">{plan.taxDeduction}</p>
                    </div>

                    <div className="p-3 rounded-2xl bg-black/60 border border-white/5 space-y-1">
                      <span className="text-amber-400 block text-[10px]">Como o IR é cobrado no resgate?</span>
                      <p className="text-neutral-200 text-[11px] leading-snug">{plan.taxBaseOnWithdrawal}</p>
                    </div>

                    <div className="p-3 rounded-2xl bg-black/60 border border-white/5 space-y-1">
                      <span className="text-cyan-400 block text-[10px]">Tabela de Tributação Recomendada:</span>
                      <p className="text-neutral-200 text-[11px] leading-snug">{plan.recommendedTaxTable}</p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs">
                    <strong className="text-white block mb-1">Veredito do Especialista:</strong>
                    <p className="text-neutral-300 text-[11px] leading-relaxed">{plan.summaryVerdict}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Dica de Ouro sobre Tabela Regressiva */}
          <div className="p-5 rounded-3xl bg-neutral-900/90 border border-amber-500/40 flex items-start gap-3.5 text-xs text-neutral-200">
            <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="text-white">Dica de Ouro: Tabela Regressiva da Previdência (Apenas 10% de IR)</strong>
              <p className="text-neutral-300 leading-relaxed">
                Diferente dos CDBs e fundos comuns (onde o menor imposto é de 15%), na Previdência Privada com <strong>Tabela Regressiva</strong> a alíquota cai para apenas <strong>10% após 10 anos</strong>! Além disso, a Previdência NÃO tem come-cotas semestral, permitindo que os juros compostos trabalhem 100% livres de mordida do governo ao longo do tempo.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
