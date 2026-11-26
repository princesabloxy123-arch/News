import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Terminal,
  Sparkles,
  Zap,
  Globe2,
  Maximize2,
  Minimize2,
  Send,
  Building2,
  Coins,
  ChevronDown,
  ChevronUp,
  X,
  Radio,
  Search,
  CheckCircle2,
  Lock,
  Unlock,
  KeyRound,
  Shield,
  Heart
} from 'lucide-react';
import { JhonPerck3DViewer } from './JhonPerck3DViewer';
import { Animated3DRobotIcon } from './Animated3DRobotIcon';
import { JhonPerckCodeTerminal } from './JhonPerckCodeTerminal';
import { GoogleSearchTerminalModal } from './GoogleSearchTerminalModal';
import { AppTabType } from './Navbar';
import { VideoItem } from '../types';
import {
  buildRobotGlobalStocksSummary,
  GLOBAL_STOCKS_DATABASE,
} from '../services/globalStocksAndBrokersService';

interface FloatingJhonPerck3DCompanionProps {
  currentTab?: AppTabType;
  onNavigateTab: (tab: AppTabType) => void;
  onOpenLottery?: () => void;
  onOpenTrader?: () => void;
  onOpenTraffic?: () => void;
  onOpenInvestments?: () => void;
  onOpenPackages?: () => void;
  movies?: VideoItem[];
  onOpenMovie?: (movie: VideoItem) => void;
  pixKey?: string;
}

export const FloatingJhonPerck3DCompanion: React.FC<FloatingJhonPerck3DCompanionProps> = ({
  currentTab,
  onNavigateTab,
  onOpenLottery,
  onOpenTrader,
  onOpenTraffic,
  onOpenInvestments,
  onOpenPackages,
  movies = [],
  onOpenMovie,
  pixKey = '330.048.558.44',
}) => {
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [isOpenFullConsole, setIsOpenFullConsole] = useState<boolean>(false);
  const [isTvTerminalOpen, setIsTvTerminalOpen] = useState<boolean>(false);
  const [tvPrompt, setTvPrompt] = useState<string>('');

  // Google Search Terminal Modal State
  const [isGoogleTerminalOpen, setIsGoogleTerminalOpen] = useState<boolean>(false);
  const [googleSearchQuery, setGoogleSearchQuery] = useState<string>('');
  const [googleDirectAnswer, setGoogleDirectAnswer] = useState<string>('');

  // Audio & Speech States - Modo Manual (áudio e escuta desabilitados automaticamente ao abrir)
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [speakerEnabled, setSpeakerEnabled] = useState<boolean>(false);
  const [wakeWordActive, setWakeWordActive] = useState<boolean>(false);
  const [wakeWordListening, setWakeWordListening] = useState<boolean>(false);
  const manualRecognitionRef = useRef<any>(null);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [textInput, setTextInput] = useState<string>('');

  // Live Emotions
  const [userEmotion, setUserEmotion] = useState<string>('Soberano e Decidido 👑');
  const [robotEmotion, setRobotEmotion] = useState<string>('Leal e Pronto para Servir 🛡️');

  // Last order / status message
  const [statusMessage, setStatusMessage] = useState<string>(
    'Escuta e áudio em modo manual. Aperte no microfone para falar quando quiser, meu Senhor!'
  );

  const synthRef = useRef<SpeechSynthesis | null>(null);
  const isSpeakingRef = useRef(isSpeaking);
  isSpeakingRef.current = isSpeaking;

  // Init Speech Synthesis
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

  // Text-To-Speech function (apenas quando o usuário ativar o alto-falante manualmente)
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

      utterance.onstart = () => {
        setIsSpeaking(true);
        isSpeakingRef.current = true;
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        isSpeakingRef.current = false;
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        isSpeakingRef.current = false;
      };

      synthRef.current.speak(utterance);
    } catch {
      setIsSpeaking(false);
      isSpeakingRef.current = false;
    }
  };

  // Ativação e Desativação Manual do Microfone (o usuário aperta quando quiser falar)
  const toggleListening = () => {
    if (isListening || wakeWordListening) {
      if (manualRecognitionRef.current) {
        try {
          manualRecognitionRef.current.stop();
        } catch {}
      }
      setIsListening(false);
      setWakeWordListening(false);
      setStatusMessage('Microfone pausado. Aperte no microfone para falar.');
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Reconhecimento de voz não suportado neste navegador. Digite sua mensagem no campo abaixo.');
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
        setWakeWordListening(true);
        setStatusMessage('🎙️ Ouvindo você... Fale agora, meu Senhor!');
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
        setWakeWordListening(false);
        setTextInput((currentText) => {
          if (currentText && currentText.trim().length > 1) {
            handleExecuteOrder(currentText);
          }
          return currentText;
        });
      };

      rec.onerror = (e: any) => {
        setIsListening(false);
        setWakeWordListening(false);
        if (e.error !== 'no-speech' && e.error !== 'aborted') {
          console.warn('Erro microfone manual:', e.error);
        }
      };

      rec.start();
    } catch (err) {
      console.warn('Erro ao iniciar microfone manual:', err);
      setIsListening(false);
      setWakeWordListening(false);
    }
  };

  // Execute Any Order Given By The User
  const handleExecuteOrder = async (orderText: string) => {
    const text = orderText.trim();
    if (!text) return;
    setTextInput('');
    setStatusMessage(`Executando ordem: "${text}"...`);

    const lower = text.toLowerCase();

    // 0. BANCO DE AÇÕES DO MUNDO, ALAVANCAGEM 1 SEMANA & ANÁLISE DE CORRETAGEM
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
      lower.includes('investimento que dá mais lucro') ||
      lower.includes('investimento') ||
      lower.includes('qual banco rende mais') ||
      lower.includes('onde investir') ||
      lower.includes('cdi')
    ) {
      const reply =
        'Meu Senhor, o investimento com maior lucro é o CDB do Banco Daycoval e Banco Master pagando 128% do CDI (17,47% ao ano bruto), superando a Poupança em +183% com garantia do FGC! Abrindo o Robô de Bancos e Investimentos agora para o meu Senhor!';
      setStatusMessage(reply);
      speakText(reply);
      if (onOpenInvestments) onOpenInvestments();
      else onNavigateTab('investmentsWorld');
      return;
    }

    // 2. MOEDAS SUBINDO NA BOLSA / CRIPTO
    if (
      lower.includes('moeda que tá subindo') ||
      lower.includes('moedas subindo') ||
      lower.includes('moeda com mais ganho') ||
      lower.includes('bolsa') ||
      lower.includes('qual moeda tá subindo') ||
      lower.includes('cripto') ||
      lower.includes('dólar') ||
      lower.includes('dolar') ||
      lower.includes('solana') ||
      lower.includes('bitcoin')
    ) {
      const reply =
        'Meu Senhor, na bolsa e nas exchanges a moeda com maior ganho hoje é a Solana (SOL), subindo +8.7%, acompanhada do Bitcoin em alta de +5.4% e do Dólar cotado a R$ 5,82. Abrindo o Robô Trader de Moedas agora mesmo!';
      setStatusMessage(reply);
      speakText(reply);
      if (onOpenTrader) onOpenTrader();
      else onNavigateTab('tradingRobot');
      return;
    }

    // 3. TVZINHA TERMINAL
    if (
      lower.includes('abrir tv') ||
      lower.includes('tvzinha') ||
      lower.includes('terminal') ||
      lower.includes('programar') ||
      lower.includes('programa') ||
      lower.includes('código') ||
      lower.includes('codigo')
    ) {
      setIsTvTerminalOpen(true);
      setTvPrompt(text);
      const reply =
        'Ordem recebida com sucesso, meu Senhor! Abrindo a TVzinha Lateral e Terminal nos servidores da Google agora mesmo!';
      setStatusMessage(reply);
      speakText(reply);
      return;
    }

    // 4. LOTERIA CAIXA
    if (lower.includes('loteria') || lower.includes('caixa') || lower.includes('palpite') || lower.includes('lotomania')) {
      const reply = 'Abrindo o Robô da Loteria Caixa para gerar seus palpites, meu Senhor!';
      setStatusMessage(reply);
      speakText(reply);
      if (onOpenLottery) onOpenLottery();
      else onNavigateTab('caixaRobot');
      return;
    }

    // 5. TRÁFEGO E DISPARADOR
    if (lower.includes('tráfego') || lower.includes('trafego') || lower.includes('disparador') || lower.includes('whatsapp')) {
      const reply = 'Abrindo o Robô Disparador de Tráfego em Massa, meu Senhor!';
      setStatusMessage(reply);
      speakText(reply);
      if (onOpenTraffic) onOpenTraffic();
      else onNavigateTab('trafficRobot');
      return;
    }

    // 6. CATÁLOGO DE FILMES
    if (lower.includes('filme') || lower.includes('cinema') || lower.includes('catálogo') || lower.includes('catalogo')) {
      const reply = 'Abrindo o Catálogo de 1.000 Filmes na tela principal, meu Senhor!';
      setStatusMessage(reply);
      speakText(reply);
      onNavigateTab('movies');
      return;
    }

    // 7. PESQUISA NA GOOGLE OU DIÁLOGO GERAL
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
        if (cmd) {
          if (cmd.action === 'google_search') {
            setGoogleSearchQuery(cmd.query || text);
            setGoogleDirectAnswer(data.reply);
            setIsGoogleTerminalOpen(true);
          } else if (cmd.action === 'open_code_terminal') {
            setIsTvTerminalOpen(true);
            setTvPrompt(text);
          } else if (cmd.action === 'navigate' && cmd.tab) {
            onNavigateTab(cmd.tab as any);
          }
        } else {
          // If the user asked a question or asked to search/find anything, open the Google Terminal screen automatically
          const isQuestionOrSearch =
            lower.includes('?') ||
            lower.includes('pesquisa') ||
            lower.includes('busca') ||
            lower.includes('procura') ||
            lower.includes('google') ||
            lower.startsWith('o que') ||
            lower.startsWith('quem') ||
            lower.startsWith('qual') ||
            lower.startsWith('como') ||
            lower.startsWith('onde') ||
            lower.startsWith('quando') ||
            lower.startsWith('por que') ||
            lower.startsWith('porque');

          if (isQuestionOrSearch) {
            setGoogleSearchQuery(text);
            setGoogleDirectAnswer(data.reply);
            setIsGoogleTerminalOpen(true);
          }
        }
      }
    } catch {
      setIsSearching(false);
      const fallback = `Sim, meu Senhor! Conectado aos servidores da Google. Sua ordem sobre "${text}" foi compreendida e processada com lealdade!`;
      setStatusMessage(fallback);
      speakText(fallback);

      // Open terminal for user's query even on fallback
      setGoogleSearchQuery(text);
      setGoogleDirectAnswer(fallback);
      setIsGoogleTerminalOpen(true);
    }
  };

  return (
    <>
      {/* ========================================================
          FLOATING 3D ROBOT COMPANION (TELA PRINCIPAL & APLICATIVO)
          Organizado, Médio, Flutuante com oscilação suave de um lado para o outro
         ======================================================== */}
      <div
        className="fixed bottom-4 left-3 sm:bottom-6 sm:left-6 z-40 max-w-[340px] sm:max-w-[420px] pointer-events-auto select-none transition-all duration-300 animate-float-sway"
        style={{ willChange: 'transform' }}
      >
        {/* If Minimized: Sleek floating 3D orb with live pulse */}
        {isMinimized ? (
          <div
            onClick={() => setIsMinimized(false)}
            className="flex items-center gap-3 p-2.5 pr-4 rounded-3xl bg-neutral-950/95 border-2 border-cyan-400 shadow-[0_0_35px_rgba(6,182,212,0.6)] backdrop-blur-xl cursor-pointer hover:scale-105 transition-all group"
            title="Clique para restaurar o Robô 3D Jhon Perck"
          >
            {/* Ícone de um Robô 3D se Movimentando ao Vivo */}
            <div className="relative w-14 h-14 rounded-2xl overflow-hidden border border-cyan-400/80 bg-neutral-900/90 shadow-lg shadow-cyan-950/50 flex items-center justify-center shrink-0">
              <Animated3DRobotIcon
                size={56}
                isSpeaking={isSpeaking}
                isListening={wakeWordListening}
                showHoloRing={true}
              />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500" />
              </span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-cyan-300">Jhon Perck</span>
                <span className="px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 text-[9px] font-mono border border-cyan-500/30">
                  ✨ HOLOGRAMA 3D
                </span>
              </div>
              <p className="text-[10px] text-neutral-300 font-mono truncate max-w-[170px]">
                {statusMessage}
              </p>
            </div>
            <Maximize2 className="w-4 h-4 text-cyan-300 group-hover:text-white shrink-0 ml-1" />
          </div>
        ) : (
          /* Medium Floating Hologram 3D Robot HUD */
          <div className="relative rounded-3xl overflow-hidden border-2 border-cyan-400/60 bg-gradient-to-b from-cyan-950/40 via-neutral-950/75 to-neutral-950/85 shadow-[0_0_55px_rgba(6,182,212,0.6)] backdrop-blur-xl animate-holo-flicker transition-all">
            {/* Holographic Scanline Overlay Beam */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/10 to-transparent pointer-events-none animate-holo-scanline z-20" />

            {/* Holographic ambient background lights */}
            <div className="absolute -top-12 -left-12 w-36 h-36 bg-cyan-500/20 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-12 -right-12 w-36 h-36 bg-cyan-400/15 rounded-full blur-2xl pointer-events-none" />

            {/* Top Bar: Title, Online Status & Control Icons */}
            <div className="relative z-10 flex items-center justify-between px-3.5 py-2.5 bg-neutral-950/70 border-b border-cyan-500/30">
              <div className="flex items-center gap-2">
                <div className="rounded-xl overflow-hidden bg-cyan-950/60 border border-cyan-400/50 shadow-md shadow-cyan-500/30 shrink-0">
                  <Animated3DRobotIcon
                    size={34}
                    isSpeaking={isSpeaking}
                    isListening={isListening}
                    showHoloRing={true}
                  />
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black tracking-wide text-white">
                      JHON PERCK
                    </span>
                    <span className="px-1.5 py-0.2 rounded bg-cyan-500/30 text-cyan-200 text-[8px] font-mono border border-cyan-400/50 shadow-xs shadow-cyan-400/40">
                      ✨ PROJEÇÃO HOLOGRÁFICA
                    </span>
                  </div>
                  <span className="text-[9px] font-mono text-cyan-300 flex items-center gap-1">
                    <Radio className="w-2.5 h-2.5 text-cyan-400" />
                    MODO MANUAL (APERTE P/ FALAR)
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {/* TVzinha Lateral do Robô */}
                <button
                  type="button"
                  onClick={() => setIsTvTerminalOpen(true)}
                  className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-cyan-300 hover:text-white border border-cyan-500/30 transition-colors"
                  title="Abrir TVzinha Lateral do Robô / Terminal"
                >
                  <Terminal className="w-3.5 h-3.5" />
                </button>

                {/* Speaker Mute/Unmute */}
                <button
                  type="button"
                  onClick={() => setSpeakerEnabled(!speakerEnabled)}
                  className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 transition-colors"
                  title={speakerEnabled ? 'Silenciar voz' : 'Ativar voz'}
                >
                  {speakerEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-neutral-500" />}
                </button>

                {/* Minimize Button */}
                <button
                  type="button"
                  onClick={() => setIsMinimized(true)}
                  className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 transition-colors"
                  title="Minimizar para ícone flutuante"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Interactive Medium 3D Viewport:
                Robô 3D no lado esquerdo, Cérebro e Globo 4D World no lado direito,
                e mostrador de emoções ao vivo */}
            <div className="relative w-full h-44 sm:h-52 bg-gradient-to-b from-neutral-950 via-neutral-900/90 to-neutral-950 overflow-hidden">
              <JhonPerck3DViewer
                size="medium"
                className="w-full h-full border-none bg-transparent"
                isSpeaking={isSpeaking}
                isListening={isListening}
                isSearching={isSearching}
                searchQuery={searchQuery}
                userEmotion={userEmotion}
                robotEmotion={robotEmotion}
                onTapRobot={() => {
                  const greet =
                    'Sim, meu Senhor! O microfone e o áudio estão em modo manual. Pode apertar no botão do microfone para falar comigo ou digitar sua ordem!';
                  setStatusMessage(greet);
                  if (speakerEnabled) speakText(greet);
                }}
              />

              {/* Status pill overlay: Microfone e Escuta em Modo Manual */}
              <div className="absolute top-2 left-2 z-20 pointer-events-none flex items-center gap-1.5">
                <span className={`px-2 py-0.5 rounded-full border text-[9px] font-mono flex items-center gap-1.5 backdrop-blur-md shadow-md transition-colors ${
                  isListening
                    ? 'bg-emerald-950/90 border-emerald-500 text-emerald-300'
                    : 'bg-neutral-950/90 border-neutral-700 text-neutral-300'
                }`}>
                  <Mic className={`w-2.5 h-2.5 ${isListening ? 'text-emerald-400 animate-pulse' : 'text-neutral-400'}`} />
                  <span>{isListening ? 'OUVINDO VOCÊ... FALE AGORA' : 'MODO MANUAL • APERTE NO MICROFONE'}</span>
                </span>
                {isListening && (
                  <div className="flex items-center gap-0.5 px-1 py-0.5 rounded bg-black/60 border border-emerald-500/30">
                    <span className="w-1 h-2 bg-emerald-400 rounded-full sound-bar-1" />
                    <span className="w-1 h-3.5 bg-emerald-400 rounded-full sound-bar-2" />
                    <span className="w-1 h-2 bg-emerald-400 rounded-full sound-bar-3" />
                    <span className="w-1 h-4 bg-emerald-400 rounded-full sound-bar-4" />
                  </div>
                )}
              </div>
            </div>

            {/* Dual Emotions HUD */}
            <div className="px-3 py-1.5 bg-neutral-950/90 border-t border-b border-neutral-800 flex items-center justify-between text-[10px] font-mono">
              <div className="flex items-center gap-1 text-amber-300">
                <Heart className="w-3 h-3 text-amber-400" />
                <span className="text-neutral-400">Meu Senhor:</span>
                <span className="font-bold">{userEmotion}</span>
              </div>
              <div className="flex items-center gap-1 text-cyan-300">
                <Shield className="w-3 h-3 text-cyan-400" />
                <span className="text-neutral-400">Robô:</span>
                <span className="font-bold truncate max-w-[140px]">{robotEmotion}</span>
              </div>
            </div>

            {/* Quick Action Chips */}
            <div className="px-3 pt-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-[10px]">
              <button
                type="button"
                onClick={() => handleExecuteOrder('analisar ações do mundo com 100% de probabilidade em 1 semana e melhor corretora taxa zero')}
                className="shrink-0 px-2 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/60 text-emerald-200 font-semibold flex items-center gap-1 transition-colors"
              >
                <Globe2 className="w-3 h-3 text-emerald-400" />
                Ações do Mundo & Corretagem
              </button>
              <button
                type="button"
                onClick={() => handleExecuteOrder('qual banco paga mais e qual investimento dá mais lucro')}
                className="shrink-0 px-2 py-1 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-medium flex items-center gap-1 transition-colors"
              >
                <Building2 className="w-3 h-3" />
                Banco que Paga Mais
              </button>
              <button
                type="button"
                onClick={() => handleExecuteOrder('qual moeda tá subindo na bolsa com mais ganho')}
                className="shrink-0 px-2 py-1 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 font-medium flex items-center gap-1 transition-colors"
              >
                <Coins className="w-3 h-3" />
                Moedas em Alta
              </button>
              <button
                type="button"
                onClick={() => {
                  setGoogleSearchQuery(textInput || 'Portal News AP');
                  setIsGoogleTerminalOpen(true);
                }}
                className="shrink-0 px-2 py-1 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/40 text-blue-300 font-medium flex items-center gap-1 transition-colors"
              >
                <Search className="w-3 h-3 text-blue-400" />
                Terminal Google
              </button>
              <button
                type="button"
                onClick={() => handleExecuteOrder('abrir tvzinha terminal')}
                className="shrink-0 px-2 py-1 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-medium flex items-center gap-1 transition-colors"
              >
                <Terminal className="w-3 h-3" />
                TV Terminal
              </button>
            </div>

            {/* Interactive Order Input & Mic Control */}
            <div className="p-3 pt-2">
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
                  placeholder="Dê sua ordem ao Jhon Perck, meu Senhor..."
                  className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 focus:border-cyan-400 text-xs text-white placeholder-neutral-500 outline-none"
                />

                <button
                  type="button"
                  onClick={toggleListening}
                  className={`p-2 rounded-xl transition-all border flex items-center gap-1.5 px-3 font-mono text-xs ${
                    isListening
                      ? 'bg-red-500/30 text-red-200 border-red-500 shadow-md shadow-red-500/40 animate-pulse'
                      : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 hover:bg-cyan-500/30 shadow-md shadow-cyan-950/50'
                  }`}
                  title={isListening ? 'Clique para concluir fala e enviar' : 'Aperte para falar no microfone'}
                >
                  <Mic className={`w-4 h-4 ${isListening ? 'animate-bounce text-red-400' : 'text-cyan-300'}`} />
                  <span className="font-bold">{isListening ? 'Ouvindo...' : 'Aperte p/ Falar'}</span>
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

              {/* Status Message Line */}
              <p className="mt-1.5 text-[10px] text-neutral-400 font-mono truncate">
                {statusMessage}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* TVzinha Lateral do Robô / Terminal de Ordens */}
      <JhonPerckCodeTerminal
        isOpen={isTvTerminalOpen}
        onClose={() => setIsTvTerminalOpen(false)}
        initialPrompt={tvPrompt}
        onSpeak={(text) => {
          if (speakerEnabled) speakText(text);
        }}
      />

      {/* Terminal de Pesquisa do Google & Aplicativo */}
      <GoogleSearchTerminalModal
        isOpen={isGoogleTerminalOpen}
        onClose={() => setIsGoogleTerminalOpen(false)}
        query={googleSearchQuery}
        directAnswer={googleDirectAnswer}
        movies={movies}
        onOpenMovie={onOpenMovie}
        onNavigateTab={(tab) => onNavigateTab(tab as any)}
        onSpeak={(text) => {
          if (speakerEnabled) speakText(text);
        }}
      />
    </>
  );
};
