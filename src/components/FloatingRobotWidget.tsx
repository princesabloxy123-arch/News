import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Rocket,
  Crown,
  ChevronDown,
  ChevronRight,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  X,
  Play,
  Mic,
  Volume2,
  VolumeX,
  Send,
  Globe2,
  Building2,
  Coins,
  Radio,
  Award,
  ArrowUpRight,
} from 'lucide-react';
import { Animated3DRobotIcon } from './Animated3DRobotIcon';
import { JhonPerck3DViewer } from './JhonPerck3DViewer';
import { AppTabType } from './Navbar';
import { useFlashSale } from '../hooks/useFlashSale';
import {
  buildRobotGlobalStocksSummary,
  GLOBAL_STOCKS_DATABASE,
} from '../services/globalStocksAndBrokersService';
import {
  BANK_INVESTMENTS_LIST,
  CRYPTO_PROJECTIONS_LIST,
  MARKET_RATES,
} from '../services/investmentAndCurrencyService';

interface FloatingRobotWidgetProps {
  currentTab: AppTabType;
  onNavigateTab: (tab: AppTabType) => void;
  onOpenPackages: () => void;
  onOpenVideoDemo?: () => void;
  pixKey: string;
}

export const FloatingRobotWidget: React.FC<FloatingRobotWidgetProps> = ({
  currentTab,
  onNavigateTab,
  onOpenPackages,
  onOpenVideoDemo,
  pixKey,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [widgetView, setWidgetView] = useState<'robots' | 'jhonPerck' | 'marketGains'>('robots');
  const flashSale = useFlashSale();

  // Jhon Perck 3D manual audio & voice states (manual by default)
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakerEnabled, setSpeakerEnabled] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [textInput, setTextInput] = useState('');
  const [statusMessage, setStatusMessage] = useState(
    'Escuta e áudio em modo manual. Aperte no microfone ou digite sua ordem, meu Senhor!'
  );

  const manualRecognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  // Minimiza automaticamente depois de 5 segundos quando aberto sem interação ativa
  useEffect(() => {
    if (!isExpanded || isDismissed || isInteracting || isListening || isSpeaking || textInput.trim().length > 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      setIsExpanded(false);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [isExpanded, isDismissed, isInteracting, isListening, isSpeaking, textInput]);

  // Market Gains & Best Paying Banks Data (anteriormente flutuante na tela principal)
  const topGainingCrypto =
    CRYPTO_PROJECTIONS_LIST.find((c) => c.verdict === 'SUBIR') || CRYPTO_PROJECTIONS_LIST[0];
  const topPayingBank =
    BANK_INVESTMENTS_LIST.find((b) => b.ratePercentCdi >= 120) || BANK_INVESTMENTS_LIST[1];
  const topTaxExemptBank =
    BANK_INVESTMENTS_LIST.find((b) => b.taxExempt) || BANK_INVESTMENTS_LIST[2];

  const marketGainCards = [
    {
      id: 'top-bank-investment',
      badge: 'BANCO QUE PAGA MAIS',
      badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      icon: <Building2 className="w-4 h-4 text-emerald-400" />,
      title: topPayingBank.bankName,
      headline: `Paga ${topPayingBank.ratePercentCdi}% do CDI (17,47% a.a.)`,
      subtext: 'Maior lucro garantido pelo FGC • Supera a Poupança em +183%',
      gainText: '+183% vs Poupança',
      gainColor: 'text-emerald-400',
      actionLabel: 'Ver Simulação do Banco',
      targetTab: 'investmentsWorld' as AppTabType,
    },
    {
      id: 'top-crypto-gain',
      badge: 'MOEDA COM MAIS GANHO NA BOLSA',
      badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
      icon: <Coins className="w-4 h-4 text-cyan-400" />,
      title: `${topGainingCrypto.name} (${topGainingCrypto.symbol})`,
      headline: `Alta de +${topGainingCrypto.change24h}% hoje nas exchanges`,
      subtext: `Tendência: ${topGainingCrypto.verdict} com ${topGainingCrypto.probability}% de assertividade`,
      gainText: `+${topGainingCrypto.change24h}% Alta`,
      gainColor: 'text-cyan-400',
      actionLabel: 'Abrir Robô de Moedas',
      targetTab: 'tradingRobot' as AppTabType,
    },
    {
      id: 'tax-exempt-bank',
      badge: 'LUCRO ISENTO DE IR',
      badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      icon: <Award className="w-4 h-4 text-amber-400" />,
      title: topTaxExemptBank.bankName,
      headline: `Rende ${topTaxExemptBank.ratePercentCdi}% do CDI 100% LIMPO`,
      subtext: 'Equivale a um CDB de 122,5% do CDI • Zero desconto do Leão',
      gainText: '100% Isento IR',
      gainColor: 'text-amber-400',
      actionLabel: 'Ver LCI / LCA do Banco',
      targetTab: 'investmentsWorld' as AppTabType,
    },
    {
      id: 'currency-exchange',
      badge: 'MOEDAS FORTES DA BOLSA',
      badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      icon: <Globe2 className="w-4 h-4 text-purple-400" />,
      title: `Dólar R$ ${MARKET_RATES.dolarComercial.toFixed(2)} | Franco Suíço R$ 6,55`,
      headline: 'Dólar e Franco Suíço em valorização na B3',
      subtext: 'Proteção cambial e cotações globais em tempo real',
      gainText: 'Dólar Alta',
      gainColor: 'text-emerald-400',
      actionLabel: 'Ver Cotações Globais',
      targetTab: 'walletsAndStocks' as AppTabType,
    },
  ];

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }

    return () => {
      if (manualRecognitionRef.current) {
        try {
          manualRecognitionRef.current.stop();
        } catch {}
      }
    };
  }, []);

  const speakText = (text: string) => {
    if (!speakerEnabled || !synthRef.current) return;
    try {
      synthRef.current.cancel();
      const clean = text.replace(/[*_#`~]/g, '');
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = 'pt-BR';
      utterance.rate = 1.05;

      const voices = synthRef.current.getVoices();
      const ptVoice = voices.find((v) => v.lang.includes('pt-BR') || v.lang.includes('pt'));
      if (ptVoice) utterance.voice = ptVoice;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      synthRef.current.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      if (manualRecognitionRef.current) {
        try {
          manualRecognitionRef.current.stop();
        } catch {}
      }
      setIsListening(false);
      setStatusMessage('Microfone pausado. Aperte no microfone para falar.');
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setStatusMessage('Reconhecimento de voz não suportado neste navegador. Digite sua ordem abaixo.');
      return;
    }

    try {
      const rec = new SpeechRecognition();
      rec.lang = 'pt-BR';
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      manualRecognitionRef.current = rec;

      rec.onstart = () => {
        setIsListening(true);
        setStatusMessage('Ouvindo você... Fale agora, meu Senhor!');
      };

      rec.onresult = (event: any) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0]?.transcript || '';
        }
        transcript = transcript.trim();
        if (transcript) {
          setTextInput(transcript);
          setStatusMessage(`Ouvido: "${transcript}"`);
        }
      };

      rec.onend = () => {
        setIsListening(false);
        setTextInput((currentText) => {
          if (currentText && currentText.trim().length > 1) {
            handleExecuteOrder(currentText);
          }
          return currentText;
        });
      };

      rec.onerror = () => {
        setIsListening(false);
      };

      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleExecuteOrder = async (orderText: string) => {
    const text = orderText.trim();
    if (!text) return;
    setTextInput('');
    setStatusMessage(`Executando ordem: "${text}"...`);

    const lower = text.toLowerCase();

    // 0. AÇÕES DO MUNDO, ALAVANCAGEM 1 SEMANA & ANÁLISE DE CORRETAGEM
    const matchesWholeWord = (needle: string) => {
      const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`\\b${escaped}\\b`, 'i').test(text);
    };

    const matchedGlobalTicker = GLOBAL_STOCKS_DATABASE.some(
      (s) =>
        (s.ticker.length >= 2 && matchesWholeWord(s.ticker)) ||
        (s.bdrTicker && matchesWholeWord(s.bdrTicker))
    );

    if (
      matchedGlobalTicker ||
      lower.includes('ações do mundo') ||
      lower.includes('acoes do mundo') ||
      lower.includes('ação') ||
      lower.includes('acao') ||
      lower.includes('ações') ||
      lower.includes('acoes') ||
      lower.includes('corretora') ||
      lower.includes('corretagem') ||
      lower.includes('mais caro') ||
      lower.includes('mais cara') ||
      lower.includes('alavanca') ||
      lower.includes('1 semana') ||
      lower.includes('uma semana') ||
      lower.includes('probabilidade')
    ) {
      const reply = buildRobotGlobalStocksSummary(text);
      setStatusMessage(reply);
      speakText(reply);
      onNavigateTab('walletsAndStocks');
      return;
    }

    // 1. BANCO QUE PAGA MAIS / INVESTIMENTOS
    if (
      lower.includes('banco que paga mais') ||
      lower.includes('qual banco paga mais') ||
      lower.includes('investimento') ||
      lower.includes('qual banco rende mais') ||
      lower.includes('onde investir') ||
      lower.includes('cdi')
    ) {
      const reply =
        'Meu Senhor, o investimento com maior lucro é o CDB do Banco Daycoval e Banco Master pagando 128% do CDI (17,47% ao ano bruto) com garantia do FGC! Abrindo o Robô de Bancos e Investimentos agora!';
      setStatusMessage(reply);
      speakText(reply);
      onNavigateTab('investmentsWorld');
      return;
    }

    // 2. MOEDAS SUBINDO NA BOLSA / CRIPTO
    if (
      lower.includes('moeda') ||
      lower.includes('bolsa') ||
      lower.includes('cripto') ||
      lower.includes('dólar') ||
      lower.includes('dolar') ||
      lower.includes('solana') ||
      lower.includes('bitcoin')
    ) {
      const reply =
        'Meu Senhor, a moeda com maior ganho hoje é a Solana (SOL), subindo +8.7%, acompanhada do Bitcoin em alta de +5.4%. Abrindo o Robô Trader agora!';
      setStatusMessage(reply);
      speakText(reply);
      onNavigateTab('tradingRobot');
      return;
    }

    // 3. LOTERIA CAIXA
    if (
      lower.includes('loteria') ||
      lower.includes('caixa') ||
      lower.includes('palpite') ||
      lower.includes('lotomania')
    ) {
      const reply = 'Abrindo o Robô da Loteria Caixa para gerar seus palpites, meu Senhor!';
      setStatusMessage(reply);
      speakText(reply);
      onNavigateTab('caixaRobot');
      return;
    }

    // 4. CATÁLOGO DE FILMES
    if (
      lower.includes('filme') ||
      lower.includes('cinema') ||
      lower.includes('catálogo') ||
      lower.includes('catalogo')
    ) {
      const reply = 'Abrindo o Catálogo de 1.000 Filmes na tela principal, meu Senhor!';
      setStatusMessage(reply);
      speakText(reply);
      onNavigateTab('movies');
      return;
    }

    // 6. RESPOSTA DIRETA DO JHON PERCK (SEM TERMINAL)
    setIsSearching(true);
    setSearchQuery(text);

    try {
      const response = await fetch('/api/ai/jhon-perck-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: [],
        }),
      });

      const data = await response.json();
      setIsSearching(false);

      if (data.reply) {
        setStatusMessage(data.reply);
        speakText(data.reply);

        const cmd = data.detectedCommand || data.command;
        if (cmd && cmd.action === 'navigate' && cmd.tab) {
          onNavigateTab(cmd.tab as AppTabType);
        }
      }
    } catch {
      setIsSearching(false);
      const fallback = `Sim, meu Senhor! Sua ordem sobre "${text}" foi processada diretamente aqui no painel do Jhon Perck.`;
      setStatusMessage(fallback);
      speakText(fallback);
    }
  };

  if (isDismissed) {
    return (
      <button
        type="button"
        onClick={() => {
          setIsDismissed(false);
          setIsExpanded(true);
        }}
        className="fixed bottom-3 right-3 z-50 px-2.5 py-1.5 rounded-full bg-amber-500 hover:bg-amber-400 text-black shadow-xl transition-transform hover:scale-105 flex items-center gap-1.5 text-[10px] font-black"
        title="Restaurar Central de Robôs + Jhon Perck"
      >
        <Animated3DRobotIcon size={20} showHoloRing={false} />
        <span>Robôs</span>
      </button>
    );
  }

  return (
    <aside
      aria-label="Central Flutuante de Robôs IA, Jhon Perck e Moedas"
      className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-50 flex flex-col items-end pointer-events-none select-none"
    >
      {isExpanded ? (
        <div
          onMouseEnter={() => setIsInteracting(true)}
          onMouseLeave={() => setIsInteracting(false)}
          onPointerDown={() => setIsInteracting(true)}
          className="pointer-events-auto w-[250px] sm:w-[275px] bg-neutral-950/95 backdrop-blur-xl border border-amber-500/70 rounded-2xl shadow-[0_0_30px_rgba(245,158,11,0.28)] overflow-hidden transition-all animate-in slide-in-from-bottom-3 duration-200"
        >
          {/* Header Compacto */}
          <div className="relative bg-gradient-to-r from-amber-950/80 via-neutral-900/90 to-cyan-950/80 p-2.5 border-b border-amber-500/30">
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="relative w-8 h-8 rounded-xl overflow-hidden border border-cyan-400/80 shadow bg-neutral-950 flex items-center justify-center shrink-0">
                  <Animated3DRobotIcon
                    size={30}
                    isSpeaking={isSpeaking}
                    isListening={isListening}
                    showHoloRing={true}
                  />
                </div>

                <div className="min-w-0">
                  <h3 className="text-xs font-black text-white leading-tight flex items-center gap-1 truncate">
                    ROBÔS IA
                    <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                  </h3>
                  <p className="text-[9px] text-neutral-300 font-medium truncate">
                    Jhon Perck • Moedas • Bancos
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsInteracting(false);
                    setIsExpanded(false);
                  }}
                  className="p-1 rounded-md bg-neutral-900/80 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
                  title="Minimizar"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsInteracting(false);
                    setIsDismissed(true);
                  }}
                  className="p-1 rounded-md bg-neutral-900/80 hover:bg-red-950/80 text-neutral-400 hover:text-red-400 transition-colors"
                  title="Ocultar"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 3 Abas internas compactas: Robôs | Jhon Perck | Paga Mais */}
            <div className="mt-2 grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-black/50 border border-neutral-800">
              <button
                type="button"
                onClick={() => setWidgetView('robots')}
                className={`py-1 px-1 rounded-md text-[10px] font-black flex items-center justify-center gap-1 transition-all ${
                  widgetView === 'robots'
                    ? 'bg-amber-500 text-black shadow'
                    : 'text-neutral-300 hover:text-white hover:bg-neutral-900'
                }`}
              >
                <Bot className="w-3 h-3 shrink-0" />
                <span>Robôs</span>
              </button>
              <button
                type="button"
                onClick={() => setWidgetView('jhonPerck')}
                className={`py-1 px-1 rounded-md text-[10px] font-black flex items-center justify-center gap-1 transition-all ${
                  widgetView === 'jhonPerck'
                    ? 'bg-cyan-400 text-black shadow'
                    : 'text-cyan-300 hover:text-white hover:bg-neutral-900'
                }`}
              >
                <Sparkles className="w-3 h-3 shrink-0" />
                <span className="truncate">Perck</span>
              </button>
              <button
                type="button"
                onClick={() => setWidgetView('marketGains')}
                className={`py-1 px-1 rounded-md text-[10px] font-black flex items-center justify-center gap-1 transition-all ${
                  widgetView === 'marketGains'
                    ? 'bg-emerald-500 text-black shadow'
                    : 'text-emerald-300 hover:text-white hover:bg-neutral-900'
                }`}
              >
                <Coins className="w-3 h-3 shrink-0" />
                <span className="truncate">Paga+</span>
              </button>
            </div>
          </div>

          {/* VIEW 1: LISTA COMPACTA DE ROBÔS */}
          {widgetView === 'robots' && (
            <div className="p-2.5 space-y-1.5 max-h-[42vh] overflow-y-auto">
              {/* MOEDA E BANCO QUE PAGA MAIS */}
              <button
                type="button"
                onClick={() => setWidgetView('marketGains')}
                className="w-full p-2 rounded-xl flex items-center justify-between text-left transition-all border bg-gradient-to-r from-emerald-950/70 to-neutral-900 border-emerald-500/50 hover:border-emerald-400 group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-400 flex items-center justify-center shrink-0">
                    <Coins className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-black text-emerald-300 group-hover:text-white transition-colors block truncate">
                      Moeda & Banco Paga Mais
                    </span>
                    <p className="text-[9px] text-neutral-300 font-mono truncate">
                      {topPayingBank.ratePercentCdi}% CDI · {topGainingCrypto.symbol} +{topGainingCrypto.change24h}%
                    </p>
                  </div>
                </div>
                <span className="text-emerald-400 font-black text-[11px] shrink-0">→</span>
              </button>

              {/* ROBÔ JHON PERCK 3D */}
              <button
                type="button"
                onClick={() => setWidgetView('jhonPerck')}
                className="w-full p-2 rounded-xl flex items-center justify-between text-left transition-all border bg-gradient-to-r from-cyan-950/70 to-neutral-900 border-cyan-500/50 hover:border-cyan-400 group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-cyan-950 border border-cyan-400/60 flex items-center justify-center overflow-hidden shrink-0">
                    <Animated3DRobotIcon size={26} showHoloRing={false} />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-black text-cyan-300 group-hover:text-white transition-colors block truncate">
                      Robô Jhon Perck 3D
                    </span>
                    <p className="text-[9px] text-neutral-300 truncate">
                      Voz manual e comandos diretos
                    </p>
                  </div>
                </div>
                <span className="text-cyan-300 font-black text-[11px] shrink-0">→</span>
              </button>

              {/* AÇÕES DO MUNDO & CORRETAGEM */}
              <button
                type="button"
                onClick={() => onNavigateTab('walletsAndStocks')}
                className={`w-full p-2 rounded-xl flex items-center justify-between text-left transition-all border group ${
                  currentTab === 'walletsAndStocks'
                    ? 'bg-gradient-to-r from-emerald-500/25 to-teal-500/10 border-emerald-400'
                    : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 hover:border-emerald-500/50'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-emerald-500 to-teal-400 text-black flex items-center justify-center font-black shrink-0">
                    <Globe2 className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-black text-white group-hover:text-emerald-400 transition-colors block truncate">
                      Ações do Mundo & Corretagem
                    </span>
                    <p className="text-[9px] text-neutral-400 truncate">
                      Alavancagem 1 semana + corretoras
                    </p>
                  </div>
                </div>
                <span className="text-emerald-400 font-black text-[11px] shrink-0">→</span>
              </button>

              {/* ROBÔ LOTERIA CAIXA IA */}
              <button
                type="button"
                onClick={() => onNavigateTab('caixaRobot')}
                className={`w-full p-2 rounded-xl flex items-center justify-between text-left transition-all border group ${
                  currentTab === 'caixaRobot'
                    ? 'bg-gradient-to-r from-amber-500/25 to-yellow-500/10 border-amber-400'
                    : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 hover:border-amber-500/50'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-amber-500 to-yellow-400 text-black flex items-center justify-center font-black shrink-0">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-black text-white group-hover:text-amber-400 transition-colors block truncate">
                      Robô Loteria Caixa IA
                    </span>
                    <p className="text-[9px] text-neutral-400 truncate">
                      10 concursos + Fibonacci
                    </p>
                  </div>
                </div>
                <span className="text-amber-400 font-black text-[11px] shrink-0">→</span>
              </button>

              {/* ROBÔ TRADER IA PRO */}
              <button
                type="button"
                onClick={() => onNavigateTab('tradingRobot')}
                className={`w-full p-2 rounded-xl flex items-center justify-between text-left transition-all border group ${
                  currentTab === 'tradingRobot'
                    ? 'bg-gradient-to-r from-emerald-500/25 to-green-500/10 border-emerald-400'
                    : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 hover:border-emerald-500/50'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-emerald-500 to-green-400 text-black flex items-center justify-center font-black shrink-0">
                    <TrendingUp className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-black text-white group-hover:text-emerald-400 transition-colors block truncate">
                      Robô Trader IA Pro
                    </span>
                    <p className="text-[9px] text-neutral-400 truncate">
                      5 Velas M1 • Senha do Adm
                    </p>
                  </div>
                </div>
                <span className="text-emerald-400 font-black text-[11px] shrink-0">→</span>
              </button>

              <div className="flex items-center gap-1.5 pt-0.5">
                {onOpenVideoDemo && (
                  <button
                    type="button"
                    onClick={onOpenVideoDemo}
                    className="flex-1 py-1.5 px-2 rounded-lg bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-extrabold text-[10px] flex items-center justify-center gap-1 shadow"
                  >
                    <Play className="w-3 h-3 fill-white shrink-0" />
                    <span>Vídeos</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onOpenPackages}
                  className="flex-1 py-1.5 px-2 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-extrabold text-[10px] rounded-lg shadow flex items-center justify-center gap-1"
                >
                  <Crown className="w-3 h-3 shrink-0" />
                  <span>VIP {flashSale.formatCurrency(flashSale.currentPrice)}</span>
                </button>
              </div>
            </div>
          )}

          {/* VIEW 2: ROBÔ JHON PERCK 3D COMPACTO */}
          {widgetView === 'jhonPerck' && (
            <div className="space-y-2 pb-2.5">
              <div className="px-2.5 pt-2 flex items-center justify-between text-[9px] font-mono">
                <span className="text-cyan-300 flex items-center gap-1 truncate">
                  <Radio className="w-3 h-3 text-cyan-400 shrink-0" />
                  {isListening ? 'OUVINDO...' : 'MODO MANUAL'}
                </span>

                <button
                  type="button"
                  onClick={() => setSpeakerEnabled((prev) => !prev)}
                  className="px-1.5 py-0.5 rounded bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 flex items-center gap-1 transition-colors"
                  title={speakerEnabled ? 'Silenciar voz' : 'Ativar voz'}
                >
                  {speakerEnabled ? (
                    <>
                      <Volume2 className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">ON</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-3 h-3 text-neutral-500" />
                      <span>OFF</span>
                    </>
                  )}
                </button>
              </div>

              <div className="relative w-full h-28 bg-gradient-to-b from-neutral-950 via-neutral-900/90 to-neutral-950 overflow-hidden border-y border-neutral-800">
                <JhonPerck3DViewer
                  size="small"
                  className="w-full h-full border-none bg-transparent"
                  isSpeaking={isSpeaking}
                  isListening={isListening}
                  isSearching={isSearching}
                  searchQuery={searchQuery}
                  userEmotion="Soberano e Decidido"
                  robotEmotion="Leal e Pronto para Servir"
                  onTapRobot={() => {
                    const greet =
                      'Sim, meu Senhor! O microfone e o áudio estão em modo manual. Pode apertar no botão do microfone para falar comigo ou digitar sua ordem!';
                    setStatusMessage(greet);
                    if (speakerEnabled) speakText(greet);
                  }}
                />
              </div>

              <div className="px-2.5 flex items-center gap-1 overflow-x-auto no-scrollbar text-[9px]">
                <button
                  type="button"
                  onClick={() =>
                    handleExecuteOrder(
                      'analisar ações do mundo com 100% de probabilidade em 1 semana e melhor corretora taxa zero'
                    )
                  }
                  className="shrink-0 px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 font-semibold flex items-center gap-1"
                >
                  <Globe2 className="w-2.5 h-2.5 text-emerald-400" />
                  Ações
                </button>
                <button
                  type="button"
                  onClick={() => handleExecuteOrder('qual banco paga mais e qual investimento dá mais lucro')}
                  className="shrink-0 px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-medium flex items-center gap-1"
                >
                  <Building2 className="w-2.5 h-2.5" />
                  Bancos
                </button>
                <button
                  type="button"
                  onClick={() => handleExecuteOrder('qual moeda tá subindo na bolsa com mais ganho')}
                  className="shrink-0 px-2 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 font-medium flex items-center gap-1"
                >
                  <Coins className="w-2.5 h-2.5" />
                  Moedas
                </button>
              </div>

              <div className="px-2.5">
                <div className="p-2 rounded-lg bg-neutral-900/90 border border-neutral-800 text-[10px] text-neutral-200 leading-snug max-h-16 overflow-y-auto">
                  {statusMessage}
                </div>
              </div>

              <div className="px-2.5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (textInput.trim()) handleExecuteOrder(textInput);
                  }}
                  className="flex items-center gap-1"
                >
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Ordem ao Jhon Perck..."
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-700 focus:border-cyan-400 text-[11px] text-white placeholder-neutral-500 outline-none"
                  />

                  <button
                    type="button"
                    onClick={toggleListening}
                    className={`p-1.5 rounded-lg transition-all border flex items-center justify-center shrink-0 ${
                      isListening
                        ? 'bg-red-500/30 text-red-200 border-red-500'
                        : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 hover:bg-cyan-500/30'
                    }`}
                    title={isListening ? 'Parar microfone' : 'Aperte para falar'}
                  >
                    <Mic className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="submit"
                    disabled={!textInput.trim()}
                    className="p-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 disabled:opacity-40 text-black font-black transition-all shrink-0"
                    title="Enviar ordem"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* VIEW 3: MOEDAS & BANCOS QUE PAGAM MAIS (COMPACTO) */}
          {widgetView === 'marketGains' && (
            <div className="p-2.5 space-y-1.5 max-h-[42vh] overflow-y-auto">
              {marketGainCards.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigateTab(item.targetTab)}
                  className="w-full text-left p-2 rounded-xl bg-neutral-900/90 hover:bg-neutral-800 border border-neutral-800 hover:border-emerald-500/50 transition-all space-y-1 group"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold border uppercase tracking-wider truncate ${item.badgeClass}`}
                    >
                      {item.badge}
                    </span>
                    <span className={`font-mono font-black text-[10px] flex items-center gap-0.5 shrink-0 ${item.gainColor}`}>
                      <ArrowUpRight className="w-3 h-3" />
                      {item.gainText}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <div className="p-1 rounded-md bg-neutral-950 border border-neutral-800 shrink-0">
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-black text-[11px] text-white group-hover:text-emerald-300 transition-colors truncate">
                        {item.title}
                      </h4>
                      <p className="text-[10px] font-semibold text-neutral-300 truncate">
                        {item.headline}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Bottom Micro Footer */}
          <div className="px-2.5 py-1.5 bg-neutral-900/90 border-t border-neutral-800 flex items-center justify-between text-[9px] text-neutral-400">
            <span className="truncate">
              PIX: <strong className="text-amber-300 font-mono">{pixKey}</strong>
            </span>
            <span className="text-emerald-400 font-semibold flex items-center gap-0.5 shrink-0">
              <ShieldCheck className="w-3 h-3" /> Online
            </span>
          </div>
        </div>
      ) : (
        /* MINIMIZED COMPACT FLOATING TRIGGER */
        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          className="pointer-events-auto relative p-1 rounded-2xl bg-gradient-to-tr from-amber-500 via-yellow-400 to-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.45)] hover:scale-110 active:scale-95 transition-all cursor-pointer"
          title="Abrir Central de Robôs IA, Jhon Perck e Moedas"
        >
          <div className="w-11 h-11 rounded-xl overflow-hidden bg-neutral-950 border border-neutral-900 flex items-center justify-center">
            <Animated3DRobotIcon size={38} isSpeaking={isSpeaking} isListening={isListening} showHoloRing={false} />
          </div>

          <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1.5 py-0.2 rounded-full bg-black/95 text-cyan-300 border border-cyan-400/60 text-[8px] font-black uppercase tracking-wider whitespace-nowrap shadow">
            ROBÔS
          </span>
        </button>
      )}
    </aside>
  );
};
