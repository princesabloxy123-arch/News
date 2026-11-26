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
        onClick={() => setIsDismissed(false)}
        className="fixed bottom-4 right-4 z-50 p-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-black shadow-2xl transition-transform hover:scale-110 flex items-center gap-1.5 text-xs font-black"
        title="Restaurar Central de Robôs + Jhon Perck"
      >
        <Animated3DRobotIcon size={26} showHoloRing={false} />
        <span>Robôs + Jhon Perck</span>
      </button>
    );
  }

  return (
    <aside
      aria-label="Central Flutuante de Robôs IA, Jhon Perck e Moedas"
      className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end pointer-events-none select-none"
    >
      {isExpanded ? (
        <div className="pointer-events-auto w-[340px] sm:w-[400px] bg-neutral-950/95 backdrop-blur-xl border-2 border-amber-500/70 rounded-3xl shadow-[0_0_50px_rgba(245,158,11,0.35)] overflow-hidden transition-all animate-in slide-in-from-bottom-4 duration-300">
          {/* Header */}
          <div className="relative bg-gradient-to-r from-amber-950/80 via-neutral-900/90 to-cyan-950/80 p-3.5 border-b border-amber-500/30">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="relative w-12 h-12 rounded-2xl overflow-hidden border-2 border-cyan-400/80 shadow-xl bg-neutral-950 flex items-center justify-center shrink-0">
                  <Animated3DRobotIcon
                    size={46}
                    isSpeaking={isSpeaking}
                    isListening={isListening}
                    showHoloRing={true}
                  />
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded bg-amber-500 text-black text-[9px] font-black uppercase tracking-wider">
                      IA ONLINE
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[9px] font-mono border border-cyan-500/30">
                      CENTRAL UNIFICADA
                    </span>
                  </div>
                  <h3 className="text-sm font-black text-white leading-tight mt-0.5 flex items-center gap-1">
                    CENTRAL DE ROBÔS IA
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  </h3>
                  <p className="text-[10px] text-neutral-300 font-medium">
                    Robôs • Jhon Perck 3D • Moedas & Bancos
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsExpanded(false)}
                  className="p-1.5 rounded-lg bg-neutral-900/80 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
                  title="Minimizar aba flutuante"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsDismissed(true)}
                  className="p-1.5 rounded-lg bg-neutral-900/80 hover:bg-red-950/80 text-neutral-400 hover:text-red-400 transition-colors"
                  title="Ocultar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 3 Abas internas unificadas: Robôs IA | Jhon Perck 3D | Moedas & Bancos */}
            <div className="mt-3 grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/50 border border-neutral-800">
              <button
                type="button"
                onClick={() => setWidgetView('robots')}
                className={`py-1.5 px-1.5 rounded-lg text-[11px] font-black flex items-center justify-center gap-1 transition-all ${
                  widgetView === 'robots'
                    ? 'bg-amber-500 text-black shadow-md'
                    : 'text-neutral-300 hover:text-white hover:bg-neutral-900'
                }`}
              >
                <Bot className="w-3.5 h-3.5 shrink-0" />
                <span>Robôs</span>
              </button>
              <button
                type="button"
                onClick={() => setWidgetView('jhonPerck')}
                className={`py-1.5 px-1.5 rounded-lg text-[11px] font-black flex items-center justify-center gap-1 transition-all ${
                  widgetView === 'jhonPerck'
                    ? 'bg-cyan-400 text-black shadow-md'
                    : 'text-cyan-300 hover:text-white hover:bg-neutral-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Jhon Perck</span>
              </button>
              <button
                type="button"
                onClick={() => setWidgetView('marketGains')}
                className={`py-1.5 px-1.5 rounded-lg text-[11px] font-black flex items-center justify-center gap-1 transition-all ${
                  widgetView === 'marketGains'
                    ? 'bg-emerald-500 text-black shadow-md'
                    : 'text-emerald-300 hover:text-white hover:bg-neutral-900'
                }`}
              >
                <Coins className="w-3.5 h-3.5 shrink-0" />
                <span>Paga Mais</span>
              </button>
            </div>
          </div>

          {/* VIEW 1: LISTA UNIFICADA DE TODOS OS ROBÔS */}
          {widgetView === 'robots' && (
            <div className="p-3.5 space-y-2 max-h-[65vh] overflow-y-auto">
              {/* MOEDA E BANCO QUE PAGA MAIS (INTEGRADO AQUI) */}
              <button
                type="button"
                onClick={() => setWidgetView('marketGains')}
                className="w-full p-2.5 rounded-2xl flex items-center justify-between text-left transition-all border bg-gradient-to-r from-emerald-950/70 to-neutral-900 border-emerald-500/50 hover:border-emerald-400 group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-400 flex items-center justify-center shrink-0">
                    <Coins className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-emerald-300 group-hover:text-white transition-colors">
                        Moeda & Banco que Paga Mais
                      </span>
                    </div>
                    <p className="text-[10px] text-neutral-300 font-mono">
                      {topPayingBank.bankName} ({topPayingBank.ratePercentCdi}% CDI) · {topGainingCrypto.symbol} +{topGainingCrypto.change24h}%
                    </p>
                  </div>
                </div>
                <span className="text-emerald-400 font-black text-xs group-hover:translate-x-1 transition-transform">
                  →
                </span>
              </button>

              {/* ROBÔ JHON PERCK 3D */}
              <button
                type="button"
                onClick={() => setWidgetView('jhonPerck')}
                className="w-full p-2.5 rounded-2xl flex items-center justify-between text-left transition-all border bg-gradient-to-r from-cyan-950/70 to-neutral-900 border-cyan-500/50 hover:border-cyan-400 group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-400/60 flex items-center justify-center overflow-hidden shrink-0">
                    <Animated3DRobotIcon size={34} showHoloRing={true} />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-cyan-300 group-hover:text-white transition-colors">
                        Robô Jhon Perck 3D
                      </span>
                      <span className="px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-200 text-[9px] font-bold border border-cyan-500/30">
                        Holograma
                      </span>
                    </div>
                    <p className="text-[10px] text-neutral-300">
                      Voz manual, ações do mundo e comandos diretos
                    </p>
                  </div>
                </div>
                <span className="text-cyan-300 font-black text-xs group-hover:translate-x-1 transition-transform">
                  →
                </span>
              </button>

              {/* AÇÕES DO MUNDO & CORRETAGEM */}
              <button
                type="button"
                onClick={() => onNavigateTab('walletsAndStocks')}
                className={`w-full p-2.5 rounded-2xl flex items-center justify-between text-left transition-all border group ${
                  currentTab === 'walletsAndStocks'
                    ? 'bg-gradient-to-r from-emerald-500/25 to-teal-500/10 border-emerald-400 shadow-md ring-1 ring-emerald-400'
                    : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 hover:border-emerald-500/50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-black flex items-center justify-center font-black shrink-0">
                    <Globe2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-white group-hover:text-emerald-400 transition-colors block">
                      Ações do Mundo & Corretagem
                    </span>
                    <p className="text-[10px] text-neutral-400">
                      Alavancagem 1 semana + ranking de corretoras
                    </p>
                  </div>
                </div>
                <span className="text-emerald-400 font-black text-xs group-hover:translate-x-1 transition-transform">
                  →
                </span>
              </button>

              {/* ROBÔ LOTERIA CAIXA IA */}
              <button
                type="button"
                onClick={() => onNavigateTab('caixaRobot')}
                className={`w-full p-2.5 rounded-2xl flex items-center justify-between text-left transition-all border group ${
                  currentTab === 'caixaRobot'
                    ? 'bg-gradient-to-r from-amber-500/25 to-yellow-500/10 border-amber-400 shadow-md ring-1 ring-amber-400'
                    : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 hover:border-amber-500/50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-black flex items-center justify-center font-black shrink-0">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-white group-hover:text-amber-400 transition-colors">
                        Robô Loteria Caixa IA
                      </span>
                      <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold border border-amber-500/30">
                        Fibonacci
                      </span>
                    </div>
                    <p className="text-[10px] text-neutral-400">
                      Análise dos últimos 10 concursos + probabilidade
                    </p>
                  </div>
                </div>
                <span className="text-amber-400 font-black text-xs group-hover:translate-x-1 transition-transform">
                  →
                </span>
              </button>

              {/* ROBÔ TRADER IA PRO */}
              <button
                type="button"
                onClick={() => onNavigateTab('tradingRobot')}
                className={`w-full p-2.5 rounded-2xl flex items-center justify-between text-left transition-all border group ${
                  currentTab === 'tradingRobot'
                    ? 'bg-gradient-to-r from-emerald-500/25 to-green-500/10 border-emerald-400 shadow-md ring-1 ring-emerald-400'
                    : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 hover:border-emerald-500/50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-green-400 text-black flex items-center justify-center font-black shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-white group-hover:text-emerald-400 transition-colors">
                        Robô Trader IA Pro
                      </span>
                      <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold border border-emerald-500/30">
                        5 Velas M1
                      </span>
                    </div>
                    <p className="text-[10px] text-neutral-400">
                      Análise 5 candles: SUBIR ou DESCER (R$ 150)
                    </p>
                  </div>
                </div>
                <span className="text-emerald-400 font-black text-xs group-hover:translate-x-1 transition-transform">
                  →
                </span>
              </button>

              {onOpenVideoDemo && (
                <button
                  type="button"
                  onClick={onOpenVideoDemo}
                  className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-extrabold text-[11px] flex items-center justify-center gap-1.5 shadow-md"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Assistir Vídeos de Demonstração</span>
                </button>
              )}

              <button
                type="button"
                onClick={onOpenPackages}
                className="w-full py-2.5 px-3 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-black font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2"
              >
                <Crown className="w-4 h-4" />
                <span>Desbloquear Pacote VIP ({flashSale.formatCurrency(flashSale.currentPrice)})</span>
              </button>
            </div>
          )}

          {/* VIEW 2: ROBÔ JHON PERCK 3D INTEGRADO NA MESMA ABA FLUTUANTE */}
          {widgetView === 'jhonPerck' && (
            <div className="space-y-2.5 pb-3">
              <div className="px-3.5 pt-2.5 flex items-center justify-between text-[10px] font-mono">
                <span className="text-cyan-300 flex items-center gap-1">
                  <Radio className="w-3 h-3 text-cyan-400" />
                  {isListening ? 'OUVINDO VOCÊ...' : 'MODO MANUAL • APERTE P/ FALAR'}
                </span>

                <button
                  type="button"
                  onClick={() => setSpeakerEnabled((prev) => !prev)}
                  className="px-2 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 flex items-center gap-1 transition-colors"
                  title={speakerEnabled ? 'Silenciar voz' : 'Ativar voz'}
                >
                  {speakerEnabled ? (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Voz ON</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-neutral-500" />
                      <span>Voz OFF</span>
                    </>
                  )}
                </button>
              </div>

              <div className="relative w-full h-44 bg-gradient-to-b from-neutral-950 via-neutral-900/90 to-neutral-950 overflow-hidden border-y border-neutral-800">
                <JhonPerck3DViewer
                  size="medium"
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

              <div className="px-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[10px]">
                <button
                  type="button"
                  onClick={() =>
                    handleExecuteOrder(
                      'analisar ações do mundo com 100% de probabilidade em 1 semana e melhor corretora taxa zero'
                    )
                  }
                  className="shrink-0 px-2.5 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 font-semibold flex items-center gap-1 transition-colors"
                >
                  <Globe2 className="w-3 h-3 text-emerald-400" />
                  Ações do Mundo
                </button>
                <button
                  type="button"
                  onClick={() => handleExecuteOrder('qual banco paga mais e qual investimento dá mais lucro')}
                  className="shrink-0 px-2.5 py-1 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-medium flex items-center gap-1 transition-colors"
                >
                  <Building2 className="w-3 h-3" />
                  Melhor Banco
                </button>
                <button
                  type="button"
                  onClick={() => handleExecuteOrder('qual moeda tá subindo na bolsa com mais ganho')}
                  className="shrink-0 px-2.5 py-1 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 font-medium flex items-center gap-1 transition-colors"
                >
                  <Coins className="w-3 h-3" />
                  Moedas em Alta
                </button>
              </div>

              <div className="px-3">
                <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800 text-[11px] text-neutral-200 leading-relaxed max-h-24 overflow-y-auto">
                  {statusMessage}
                </div>
              </div>

              <div className="px-3">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (textInput.trim()) handleExecuteOrder(textInput);
                  }}
                  className="flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Dê sua ordem ao Jhon Perck..."
                    className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 focus:border-cyan-400 text-xs text-white placeholder-neutral-500 outline-none"
                  />

                  <button
                    type="button"
                    onClick={toggleListening}
                    className={`p-2 rounded-xl transition-all border flex items-center gap-1 px-2.5 font-mono text-xs ${
                      isListening
                        ? 'bg-red-500/30 text-red-200 border-red-500'
                        : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 hover:bg-cyan-500/30'
                    }`}
                    title={isListening ? 'Parar microfone' : 'Aperte para falar'}
                  >
                    <Mic className="w-4 h-4" />
                    <span className="font-bold hidden sm:inline">{isListening ? 'Ouvindo' : 'Falar'}</span>
                  </button>

                  <button
                    type="submit"
                    disabled={!textInput.trim()}
                    className="p-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 disabled:opacity-40 text-black font-black transition-all"
                    title="Enviar ordem"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* VIEW 3: MOEDAS & BANCOS QUE PAGAM MAIS (INTEGRADO DENTRO DO FLUTUANTE DOS ROBÔS) */}
          {widgetView === 'marketGains' && (
            <div className="p-3.5 space-y-2.5 max-h-[65vh] overflow-y-auto">
              {marketGainCards.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigateTab(item.targetTab)}
                  className="w-full text-left p-3 rounded-2xl bg-neutral-900/90 hover:bg-neutral-800 border border-neutral-800 hover:border-emerald-500/50 transition-all space-y-1.5 group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[9px] font-mono font-bold border uppercase tracking-wider ${item.badgeClass}`}
                    >
                      {item.badge}
                    </span>
                    <span className={`font-mono font-black text-xs flex items-center gap-0.5 shrink-0 ${item.gainColor}`}>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                      {item.gainText}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-neutral-950 border border-neutral-800 shrink-0">
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-black text-xs text-white group-hover:text-emerald-300 transition-colors truncate">
                        {item.title}
                      </h4>
                      <p className="text-[11px] font-semibold text-neutral-200 truncate">
                        {item.headline}
                      </p>
                    </div>
                  </div>

                  <p className="text-[10px] text-neutral-400 leading-snug">
                    {item.subtext}
                  </p>

                  <div className="pt-1 border-t border-neutral-800/80 flex items-center justify-between text-[10px] font-bold text-emerald-400">
                    <span>{item.actionLabel}</span>
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Bottom Micro Footer */}
          <div className="px-4 py-2 bg-neutral-900/90 border-t border-neutral-800 flex items-center justify-between text-[10px] text-neutral-400">
            <span className="flex items-center gap-1">
              Chave PIX: <strong className="text-amber-300 font-mono">{pixKey}</strong>
            </span>
            <span className="text-emerald-400 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> 100% Online
            </span>
          </div>
        </div>
      ) : (
        /* MINIMIZED FLOATING TRIGGER */
        <div className="pointer-events-auto flex items-center gap-2 group">
          <div
            onClick={() => setIsExpanded(true)}
            className="cursor-pointer hidden sm:flex items-center gap-2 py-2 px-3.5 rounded-2xl bg-neutral-950/90 backdrop-blur-md border border-cyan-500/50 shadow-2xl text-xs font-bold text-white hover:scale-105 transition-all"
          >
            <span>Central de Robôs + <strong className="text-cyan-300">Jhon Perck</strong></span>
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded(true)}
            className="relative p-1.5 rounded-3xl bg-gradient-to-tr from-amber-500 via-yellow-400 to-cyan-400 shadow-[0_0_35px_rgba(6,182,212,0.5)] hover:scale-110 active:scale-95 transition-all cursor-pointer"
            title="Abrir Central de Robôs IA, Jhon Perck e Moedas"
          >
            <div className="w-16 h-16 rounded-[20px] overflow-hidden bg-neutral-950 border-2 border-neutral-900 flex items-center justify-center">
              <Animated3DRobotIcon size={58} isSpeaking={isSpeaking} isListening={isListening} showHoloRing={true} />
            </div>

            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-black/95 text-cyan-300 border border-cyan-400/60 text-[9px] font-black uppercase tracking-wider whitespace-nowrap shadow-md">
              ROBÔS IA
            </span>
          </button>
        </div>
      )}
    </aside>
  );
};
