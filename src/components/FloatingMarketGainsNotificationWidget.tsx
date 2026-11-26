import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  DollarSign,
  Building2,
  Coins,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  Volume2,
  X,
  ChevronRight,
  Maximize2,
  Minimize2,
  Award,
  Bell,
  Zap,
  Globe2
} from 'lucide-react';
import {
  BANK_INVESTMENTS_LIST,
  CRYPTO_PROJECTIONS_LIST,
  WORLD_CURRENCIES_LIST,
  MARKET_RATES
} from '../services/investmentAndCurrencyService';

interface FloatingMarketGainsNotificationWidgetProps {
  onOpenInvestmentsTab?: () => void;
  onOpenTradingTab?: () => void;
  onAskJhonPerck?: (question: string) => void;
}

export const FloatingMarketGainsNotificationWidget: React.FC<FloatingMarketGainsNotificationWidgetProps> = ({
  onOpenInvestmentsTab,
  onOpenTradingTab,
  onAskJhonPerck,
}) => {
  // Index of the rotating notification
  const [currentNotificationIndex, setCurrentNotificationIndex] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [pulseGlow, setPulseGlow] = useState(false);

  // Top gaining cryptocurrency from live list
  const topGainingCrypto = CRYPTO_PROJECTIONS_LIST.find((c) => c.verdict === 'SUBIR') || CRYPTO_PROJECTIONS_LIST[0];

  // Top paying bank investment product
  const topPayingBank = BANK_INVESTMENTS_LIST.find((b) => b.ratePercentCdi >= 120) || BANK_INVESTMENTS_LIST[1]; // Banco Daycoval 128% CDI
  const topTaxExemptBank = BANK_INVESTMENTS_LIST.find((b) => b.taxExempt) || BANK_INVESTMENTS_LIST[2]; // Banco Inter LCI 95% isento

  // Best currency operating in the market
  const topCurrency = WORLD_CURRENCIES_LIST.find((c) => c.code === 'USD') || WORLD_CURRENCIES_LIST[0];
  const swissCurrency = WORLD_CURRENCIES_LIST.find((c) => c.code === 'CHF') || WORLD_CURRENCIES_LIST[1];

  // List of live compact notification cards
  const notifications = [
    {
      id: 'top-bank-investment',
      badge: 'BANCO QUE PAGA MAIS',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      icon: <Building2 className="w-4 h-4 text-emerald-400" />,
      title: topPayingBank.bankName,
      productName: topPayingBank.productName,
      headline: `Paga ${topPayingBank.ratePercentCdi}% do CDI (17,47% a.a.)`,
      subtext: `Maior lucro garantido pelo FGC • Supera a Poupança em +183%`,
      gainText: '+183% vs Poupança',
      gainColor: 'text-emerald-400',
      actionLabel: 'Ver Simulação do Banco',
      actionType: 'bank',
      speakPhrase: `Meu Senhor, o investimento que está pagando mais lucro no Brasil é o ${topPayingBank.productName} do ${topPayingBank.bankName}, pagando ${topPayingBank.ratePercentCdi}% do CDI com rendimento líquido de 17,47% ao ano e proteção total do FGC!`,
    },
    {
      id: 'top-crypto-gain',
      badge: 'MOEDA COM MAIS GANHO NA BOLSA',
      badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
      icon: <Coins className="w-4 h-4 text-cyan-400" />,
      title: `${topGainingCrypto.name} (${topGainingCrypto.symbol})`,
      productName: `Cotação: R$ ${topGainingCrypto.currentPriceBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      headline: `Alta de +${topGainingCrypto.change24h}% hoje nas exchanges`,
      subtext: `Tendência: ${topGainingCrypto.verdict} com ${topGainingCrypto.probability}% de assertividade do robô`,
      gainText: `+${topGainingCrypto.change24h}% Alta`,
      gainColor: 'text-cyan-400',
      actionLabel: 'Abrir Robô de Moedas',
      actionType: 'crypto',
      speakPhrase: `Meu Senhor, a moeda que está operando com mais ganho na bolsa e no mercado cripto hoje é ${topGainingCrypto.name}, registrando alta forte de mais de ${topGainingCrypto.change24h}% com sinal de compra confirmado!`,
    },
    {
      id: 'tax-exempt-bank',
      badge: 'LUCRO ISENTO DE IMPOSTO DE RENDA',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      icon: <Award className="w-4 h-4 text-amber-400" />,
      title: topTaxExemptBank.bankName,
      productName: topTaxExemptBank.productName,
      headline: `Rende ${topTaxExemptBank.ratePercentCdi}% do CDI 100% LIMPO`,
      subtext: `Equivale a um CDB de 122,5% do CDI • Zero desconto do Leão`,
      gainText: '100% Isento IR',
      gainColor: 'text-amber-400',
      actionLabel: 'Ver LCI / LCA do Banco',
      actionType: 'bank',
      speakPhrase: `Meu Senhor, para não pagar nada de imposto de renda, o ${topTaxExemptBank.bankName} com a LCI de 95% do CDI é a melhor opção, rendendo limpo no bolso o equivalente a 122,5% do CDI!`,
    },
    {
      id: 'currency-exchange',
      badge: 'MOEDAS FORTES DA BOLSA',
      badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      icon: <Globe2 className="w-4 h-4 text-purple-400" />,
      title: `Dólar R$ ${MARKET_RATES.dolarComercial.toFixed(2)} | Franco Suíço R$ 6,55`,
      productName: 'Câmbio Comercial & PTAX em Tempo Real',
      headline: 'Dólar e Franco Suíço em valorização na B3',
      subtext: 'Recomendação do robô para proteção de capital e patrimônio',
      gainText: 'Dólar ↗️ Alta',
      gainColor: 'text-emerald-400',
      actionLabel: 'Ver Cotações Globais',
      actionType: 'crypto',
      speakPhrase: `Meu Senhor, as moedas que estão operando melhor na bolsa para proteção cambial são o Dólar Comercial cotado a R$ ${MARKET_RATES.dolarComercial.toFixed(2)} e o Franco Suíço, considerado o refúgio mais seguro do mundo!`,
    },
  ];

  // Rotate notifications every 7 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setPulseGlow(true);
      setCurrentNotificationIndex((prev) => (prev + 1) % notifications.length);
      setTimeout(() => setPulseGlow(false), 800);
    }, 7000);
    return () => clearInterval(interval);
  }, [notifications.length]);

  if (!isVisible) return null;

  const currentItem = notifications[currentNotificationIndex];

  const handleCardClick = () => {
    if (currentItem.actionType === 'bank' && onOpenInvestmentsTab) {
      onOpenInvestmentsTab();
    } else if (onOpenTradingTab) {
      onOpenTradingTab();
    }
  };

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onAskJhonPerck) {
      onAskJhonPerck(currentItem.speakPhrase);
    } else if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(currentItem.speakPhrase);
        utterance.lang = 'pt-BR';
        utterance.rate = 1.05;
        window.speechSynthesis.speak(utterance);
      } catch {}
    }
  };

  return (
    <div className="fixed top-24 right-3 sm:right-6 z-40 max-w-[310px] sm:max-w-sm pointer-events-auto transition-all duration-300">
      {/* If minimized: compact pill badge */}
      {isMinimized ? (
        <div
          onClick={() => setIsMinimized(false)}
          className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-gradient-to-r from-neutral-950/95 via-neutral-900 to-neutral-950 border border-emerald-500/50 shadow-xl backdrop-blur-md cursor-pointer hover:border-emerald-400 group animate-in fade-in slide-in-from-top-2"
          title="Clique para expandir notificações de moedas e bancos"
        >
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <span className="text-[11px] font-mono font-bold text-emerald-300 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            {currentItem.gainText}
          </span>
          <span className="text-[10px] text-neutral-400 font-medium truncate max-w-[120px]">
            {currentItem.title}
          </span>
          <Maximize2 className="w-3 h-3 text-neutral-400 group-hover:text-white shrink-0 ml-1" />
        </div>
      ) : (
        /* Expanded elegant floating card: "não muito grande porém pequeno" */
        <div
          className={`relative rounded-2xl overflow-hidden border bg-gradient-to-br from-neutral-950/95 via-neutral-900/95 to-neutral-950/98 p-3 sm:p-3.5 shadow-2xl backdrop-blur-lg transition-all duration-500 ${
            pulseGlow
              ? 'border-emerald-400 shadow-emerald-950/80 scale-[1.02]'
              : 'border-emerald-500/40 hover:border-emerald-400 shadow-black/80'
          }`}
        >
          {/* Subtle holographic ambient glows */}
          <div className="absolute -top-10 -right-10 w-28 h-28 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-28 h-28 bg-cyan-500/10 rounded-full blur-xl pointer-events-none" />

          {/* Top Bar: Live Ticker Header, Dots & Action buttons */}
          <div className="relative z-10 flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-black border uppercase tracking-wider ${currentItem.badgeColor}`}>
                {currentItem.badge}
              </span>
            </div>

            <div className="flex items-center gap-1">
              {/* Speaker button: Jhon Perck speaks aloud */}
              <button
                type="button"
                onClick={handleSpeak}
                className="p-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-emerald-300 hover:text-white border border-neutral-800 transition-colors"
                title="Jhon Perck falar dados no alto-falante"
              >
                <Volume2 className="w-3 h-3" />
              </button>

              {/* Minimize button */}
              <button
                type="button"
                onClick={() => setIsMinimized(true)}
                className="p-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-neutral-800 transition-colors"
                title="Minimizar para ícone pequeno"
              >
                <Minimize2 className="w-3 h-3" />
              </button>

              {/* Close button */}
              <button
                type="button"
                onClick={() => setIsVisible(false)}
                className="p-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-neutral-800 transition-colors"
                title="Fechar notificação"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Main Content Area */}
          <div
            onClick={handleCardClick}
            className="relative z-10 cursor-pointer space-y-1.5 group/card"
            title="Clique para ver todos os detalhes e simular"
          >
            {/* Title & Gain */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <div className="p-1 rounded-lg bg-neutral-900 border border-neutral-800 shrink-0">
                  {currentItem.icon}
                </div>
                <h4 className="font-black text-xs sm:text-sm text-white group-hover/card:text-emerald-300 transition-colors tracking-tight truncate">
                  {currentItem.title}
                </h4>
              </div>

              <span className={`font-mono font-black text-xs sm:text-sm flex items-center gap-0.5 shrink-0 ${currentItem.gainColor}`}>
                <ArrowUpRight className="w-3.5 h-3.5 animate-bounce" />
                {currentItem.gainText}
              </span>
            </div>

            {/* Headline */}
            <p className="text-xs font-bold text-neutral-200">
              {currentItem.headline}
            </p>

            {/* Subtext info */}
            <p className="text-[11px] text-neutral-400 leading-snug line-clamp-2">
              {currentItem.subtext}
            </p>

            {/* Bottom Bar: Action link & rotation dots */}
            <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold text-emerald-400 group-hover/card:underline flex items-center gap-1">
                <span>{currentItem.actionLabel}</span>
                <ChevronRight className="w-3 h-3" />
              </span>

              {/* Step indicator dots */}
              <div className="flex items-center gap-1">
                {notifications.map((n, idx) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentNotificationIndex(idx);
                    }}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === currentNotificationIndex
                        ? 'w-4 bg-emerald-400'
                        : 'w-1.5 bg-neutral-700 hover:bg-neutral-500'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
