import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Bot,
  Rocket,
  TrendingUp,
  Sparkles,
  CheckCircle,
  ExternalLink,
  ShieldCheck,
  Crown,
  Maximize2
} from 'lucide-react';
import confetti from 'canvas-confetti';

export type DemoRobotType = 'trading' | 'caixa' | 'traffic';

interface RobotVideoDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRobot?: DemoRobotType;
  onOpenPackages: () => void;
  pixKey: string;
}

interface DemoStep {
  timeOffset: number; // in seconds
  caption: string;
  badge: string;
  actionDisplay: string;
  metric: string;
}

export const RobotVideoDemoModal: React.FC<RobotVideoDemoModalProps> = ({
  isOpen,
  onClose,
  initialRobot = 'trading',
  onOpenPackages,
  pixKey,
}) => {
  const [selectedRobot, setSelectedRobot] = useState<DemoRobotType>(initialRobot);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const totalDuration = 30; // 30 seconds interactive video demonstration per robot
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync initial robot if prop changes
  useEffect(() => {
    if (initialRobot) {
      setSelectedRobot(initialRobot);
      setCurrentTime(0);
      setIsPlaying(true);
    }
  }, [initialRobot]);

  // Video loop timer
  useEffect(() => {
    if (!isOpen) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= totalDuration) {
            // Trigger victory celebration when trade/analysis completes
            confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
            return 0; // Loop or stay at finish
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isOpen, isPlaying, totalDuration]);

  if (!isOpen) return null;

  // Video Demonstration Scripts
  const demoConfigs: Record<
    DemoRobotType,
    {
      title: string;
      subtitle: string;
      icon: typeof Bot;
      accentColor: string;
      price: string;
      steps: DemoStep[];
    }
  > = {
    trading: {
      title: 'Robô Trader IA Pro • Demonstração em Tempo Real',
      subtitle: 'Análise dos 5 Candles Anteriores, Sinal SUBIR e Lucro na Exnova Pro & Forex',
      icon: TrendingUp,
      accentColor: 'from-emerald-500 to-green-400',
      price: 'R$ 150,00',
      steps: [
        {
          timeOffset: 0,
          badge: 'CONEXÃO AO MERCADO',
          caption: 'Conectando ao feed de dados em tempo real da Exnova Pro, Deriv e Mercado Pago...',
          actionDisplay: 'Sincronizando par EUR/USD e BTC/BRL (Tempo gráfico: 1 Minuto / M1)...',
          metric: 'Latência: 12ms',
        },
        {
          timeOffset: 6,
          badge: 'ESCANEAMENTO DOS 5 CANDLES',
          caption: 'Escaneando os 5 Candles anteriores: Candle 1, 2, 3, 4 e 5...',
          actionDisplay: 'Candle 4: Martelo de Reversão identificado! Candle 5: Engolfo de Alta com 14.200 contratos de volume!',
          metric: '5 Velas Mapeadas',
        },
        {
          timeOffset: 13,
          badge: 'VEREDITO DA INTELIGÊNCIA ARTIFICIAL',
          caption: 'IA calcula probabilidade matemática de 94.6% de acerto. Sinal definitivo emitido:',
          actionDisplay: '🟢 SINAL: SUBIR (CALL / COMPRA) - Entrada imediata para a próxima vela de 60s!',
          metric: 'Probabilidade: 94.6%',
        },
        {
          timeOffset: 20,
          badge: 'EXECUÇÃO NA CORRETORA',
          caption: 'Operação executada na IQ Option no botão verde (CALL) com valor de R$ 200,00.',
          actionDisplay: 'Temporizador regressivo de 60 segundos... O preço rompe a resistência e sobe com força!',
          metric: 'Entrada: R$ 200,00',
        },
        {
          timeOffset: 26,
          badge: 'OPERAÇÃO VITORIOSA (WIN)',
          caption: 'Vela fecha em alta expressiva! Veredito da IA 100% certeiro!',
          actionDisplay: '🎉 WIN CONFIRMADO! Retorno imediato de +R$ 174,00 (+87% de Payout creditado na conta)!',
          metric: 'LUCRO: +R$ 174,00',
        },
      ],
    },
    caixa: {
      title: 'Robô da Loteria Caixa IA • Demonstração ao Vivo',
      subtitle: 'Varredura de 10 Concursos Anteriores da Caixa + Filtros de Fibonacci',
      icon: Bot,
      accentColor: 'from-amber-500 to-yellow-400',
      price: 'R$ 100,00',
      steps: [
        {
          timeOffset: 0,
          badge: 'CONEXÃO CAIXA OFICIAL',
          caption: 'Acessando a base de dados oficial de loterias.caixa.gov.br via API...',
          actionDisplay: 'Baixando resultados dos últimos 10 concursos consecutivos da Lotofácil e Mega-Sena...',
          metric: '10 Concursos Obtidos',
        },
        {
          timeOffset: 6,
          badge: 'CÁLCULO DE FIBONACCI',
          caption: 'Calculando a proporção áurea e incidência das dezenas de Fibonacci (01, 02, 03, 05, 08, 13, 21)...',
          actionDisplay: 'Identificada frequência de 4 a 5 dezenas de Fibonacci por sorteio.',
          metric: 'Fibonacci 99.8%',
        },
        {
          timeOffset: 13,
          badge: 'ELIMINAÇÃO DE ATRASOS',
          caption: 'Mapeando dezenas quentes e eliminando as que estão em atraso cíclico crítico...',
          actionDisplay: 'Filtro aplicado: 8 dezenas pares e 7 dezenas ímpares com soma ideal entre 180 e 205.',
          metric: 'Filtro de Soma: 188',
        },
        {
          timeOffset: 20,
          badge: 'GERAÇÃO DO VOLANTE',
          caption: 'Inteligência Artificial compõe o jogo estatístico otimizado:',
          actionDisplay: 'Dezenas selecionadas: 01 - 02 - 03 - 05 - 08 - 10 - 11 - 13 - 15 - 17 - 18 - 20 - 21 - 23 - 25',
          metric: '15 Dezenas Prontas',
        },
        {
          timeOffset: 26,
          badge: 'RESULTADO & PREMIAÇÃO',
          caption: 'Simulação de conferência contra o concurso: 14 pontos cravados!',
          actionDisplay: '🏆 Jogo de alta probabilidade pronto para ser registrado em qualquer casa lotérica!',
          metric: '14 PONTOS OBTIDOS',
        },
      ],
    },
    traffic: {
      title: 'Robô de Tráfego em Massa 10k • Demonstração em Ação',
      subtitle: 'Disparo de Link para 10.000 Pessoas a cada 30 Minutos em 5 Redes',
      icon: Rocket,
      accentColor: 'from-cyan-500 to-blue-500',
      price: 'R$ 100,00',
      steps: [
        {
          timeOffset: 0,
          badge: 'CONFIGURAÇÃO DO LINK',
          caption: 'Inserindo link de destino do cliente: perfil do Instagram, produto ou página...',
          actionDisplay: 'Link configurado: https://www.portalnews-ap.com.br (Nicho: Geral / Renda / Entretenimento)',
          metric: 'Link Ativo',
        },
        {
          timeOffset: 6,
          badge: 'IA GERADORA DE COPYS',
          caption: 'Inteligência Artificial cria 5 mensagens persuasivas de alta conversão automaticamente...',
          actionDisplay: 'Textos otimizados com gatilhos de curiosidade, urgência e CTA direto.',
          metric: '5 Copys Criadas',
        },
        {
          timeOffset: 13,
          badge: 'DISPARO MULTICANAL',
          caption: 'Iniciando transmissão paralela em WhatsApp, Telegram, Instagram, TikTok e Facebook...',
          actionDisplay: 'Robô de automação distribuindo o tráfego em lotes seguros para evitar bloqueios.',
          metric: '5 Plataformas',
        },
        {
          timeOffset: 20,
          badge: 'TEMPORIZADOR REGRESSIVO',
          caption: 'Ciclo de 30 minutos em andamento com medidor em tempo real...',
          actionDisplay: 'Disparos completados nos primeiros 10 minutos. Alcance ultrapassa 5.800 pessoas.',
          metric: 'Tempo: 20:00',
        },
        {
          timeOffset: 26,
          badge: 'ALVO DE 10.000 ATINGIDO',
          caption: 'Ciclo concluído com sucesso absoluto!',
          actionDisplay: '🚀 10.420 pessoas alcançadas e 1.680 cliques gerados no link em apenas 30 minutos!',
          metric: '10.420 ALCANÇADOS',
        },
      ],
    },
  };

  const currentConfig = demoConfigs[selectedRobot];

  // Find current step based on currentTime
  const activeStep =
    [...currentConfig.steps].reverse().find((s) => currentTime >= s.timeOffset) ||
    currentConfig.steps[0];

  const progressPercent = Math.min(100, Math.round((currentTime / totalDuration) * 100));

  const formatSec = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-neutral-950 border border-neutral-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Top Bar with Robot Switcher & Close */}
        <div className="p-4 bg-neutral-900/90 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
            <span className="text-xs font-black tracking-wider text-red-400 uppercase">
              DEMONSTRAÇÃO EM VÍDEO OFICIAL
            </span>
            <span className="text-neutral-500 hidden sm:inline">•</span>
            <span className="text-xs text-neutral-400 hidden sm:inline">
              Assista os robôs de IA operando ao vivo
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Robot Selector Buttons */}
            <div className="flex items-center gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800">
              <button
                onClick={() => {
                  setSelectedRobot('trading');
                  setCurrentTime(0);
                  setIsPlaying(true);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                  selectedRobot === 'trading'
                    ? 'bg-emerald-500 text-black shadow-md'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Robô Trader (R$ 150)</span>
              </button>

              <button
                onClick={() => {
                  setSelectedRobot('caixa');
                  setCurrentTime(0);
                  setIsPlaying(true);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                  selectedRobot === 'caixa'
                    ? 'bg-amber-500 text-black shadow-md'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Bot className="w-3.5 h-3.5" />
                <span>Robô Caixa (R$ 100)</span>
              </button>

              <button
                onClick={() => {
                  setSelectedRobot('traffic');
                  setCurrentTime(0);
                  setIsPlaying(true);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                  selectedRobot === 'traffic'
                    ? 'bg-cyan-500 text-black shadow-md'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Rocket className="w-3.5 h-3.5" />
                <span>Tráfego 10k (R$ 100)</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
              title="Fechar Demonstração"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Video Canvas Simulation Viewport */}
        <div className="relative flex-1 bg-gradient-to-b from-neutral-950 via-neutral-900 to-black p-4 sm:p-6 flex flex-col justify-between overflow-y-auto">
          
          {/* Header Title inside Video Frame */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-gradient-to-r ${currentConfig.accentColor} text-black`}>
                  {activeStep.badge}
                </span>
                <span className="text-[11px] font-mono text-neutral-400">
                  {formatSec(currentTime)} / {formatSec(totalDuration)}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white mt-1">
                {currentConfig.title}
              </h2>
              <p className="text-xs text-neutral-400">
                {currentConfig.subtitle}
              </p>
            </div>

            <div className="text-right shrink-0">
              <span className="text-[10px] text-neutral-400 block">Status da IA:</span>
              <span className="text-xs font-mono font-bold text-emerald-400 flex items-center justify-end gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                EXECUTANDO EM TEMPO REAL
              </span>
            </div>
          </div>

          {/* Central Interactive Simulation Monitor */}
          <div className="my-4 rounded-2xl bg-black/80 border-2 border-neutral-800 p-4 sm:p-6 relative overflow-hidden shadow-inner">
            
            {/* Visual Screen Effects: Scanline grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_50%,rgba(0,0,0,0.5)_51%)] bg-[length:100%_4px] pointer-events-none opacity-40" />

            {/* ROBOT SPECIFIC VISUALIZATION IN ACTION */}
            {selectedRobot === 'trading' && (
              <div className="space-y-4">
                {/* Simulated Candlestick Chart with 5 Candles */}
                <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-amber-400 font-bold">EUR/USD M1</span>
                    <span className="text-neutral-500">•</span>
                    <span className="text-emerald-400 font-bold">1.08420 ▲ +0.38%</span>
                    <span className="text-neutral-500">•</span>
                    <span className="text-cyan-400">IQ Option Feed</span>
                  </div>
                  <span className="text-[11px] font-mono text-neutral-400">
                    Métricas: RSI 38.4 | Estocástico 24.1 (Sobrevenda)
                  </span>
                </div>

                {/* 5 Candlesticks Graph */}
                <div className="grid grid-cols-5 gap-2 sm:gap-4 py-4 items-end h-44 bg-neutral-950/60 rounded-xl px-4 border border-neutral-800/80">
                  {/* Candle 1 */}
                  <div className="flex flex-col items-center justify-end h-full">
                    <span className="text-[9px] font-mono text-neutral-400 mb-1">C-1</span>
                    <div className="w-1 bg-red-400 h-6" />
                    <div className="w-6 sm:w-10 bg-red-500/80 rounded-sm h-14 border border-red-400" />
                    <div className="w-1 bg-red-400 h-4" />
                    <span className="text-[9px] font-mono text-red-400 mt-1">Baixa</span>
                  </div>

                  {/* Candle 2 */}
                  <div className="flex flex-col items-center justify-end h-full">
                    <span className="text-[9px] font-mono text-neutral-400 mb-1">C-2</span>
                    <div className="w-1 bg-red-400 h-4" />
                    <div className="w-6 sm:w-10 bg-red-500/80 rounded-sm h-20 border border-red-400" />
                    <div className="w-1 bg-red-400 h-8" />
                    <span className="text-[9px] font-mono text-red-400 mt-1">Exaustão</span>
                  </div>

                  {/* Candle 3 */}
                  <div className="flex flex-col items-center justify-end h-full">
                    <span className="text-[9px] font-mono text-neutral-400 mb-1">C-3</span>
                    <div className="w-1 bg-neutral-300 h-10" />
                    <div className="w-6 sm:w-10 bg-neutral-200 rounded-sm h-1 border border-neutral-300" />
                    <div className="w-1 bg-neutral-300 h-10" />
                    <span className="text-[9px] font-mono text-neutral-300 mt-1">Doji</span>
                  </div>

                  {/* Candle 4 (Hammer) */}
                  <div className="flex flex-col items-center justify-end h-full relative">
                    <span className="text-[9px] font-mono text-amber-300 mb-1 font-bold">C-4</span>
                    <div className="w-1 bg-emerald-400 h-2" />
                    <div className="w-6 sm:w-10 bg-emerald-500 rounded-sm h-8 border border-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                    <div className="w-1 bg-emerald-400 h-16 animate-pulse" />
                    <span className="text-[9px] font-mono text-emerald-400 mt-1 font-bold">Martelo!</span>
                  </div>

                  {/* Candle 5 (Bullish Engulfing) */}
                  <div className="flex flex-col items-center justify-end h-full relative">
                    <span className="text-[9px] font-mono text-emerald-300 mb-1 font-black">C-5 (Live)</span>
                    <div className="w-1 bg-emerald-300 h-6" />
                    <div className="w-6 sm:w-10 bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-sm h-28 border-2 border-emerald-300 shadow-[0_0_15px_rgba(52,211,153,0.8)] animate-pulse" />
                    <div className="w-1 bg-emerald-300 h-3" />
                    <span className="text-[9px] font-mono text-emerald-300 mt-1 font-black">Engolfo ▲</span>
                  </div>
                </div>

                {/* AI VERDICT DISPLAY */}
                <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-950/80 via-neutral-900 to-emerald-950/80 border-2 border-emerald-500/60 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500 text-black flex items-center justify-center font-black text-xl shadow-lg shadow-emerald-500/30">
                      ▲
                    </div>
                    <div>
                      <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block">
                        VEREDITO FINAL DA INTELIGÊNCIA ARTIFICIAL:
                      </span>
                      <h4 className="text-base sm:text-lg font-black text-white">
                        SUBIR • COMPRA (CALL) NA IQ OPTION / MERCADO PAGO
                      </h4>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl sm:text-3xl font-black text-emerald-400">
                      94.6%
                    </span>
                    <span className="text-[10px] text-neutral-400 block">Assertividade</span>
                  </div>
                </div>
              </div>
            )}

            {selectedRobot === 'caixa' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                  <span className="text-xs font-mono text-amber-400 font-bold">
                    Varredura Lotofácil • Concursos Anteriores (loterias.caixa.gov.br)
                  </span>
                  <span className="text-xs font-mono text-emerald-400 font-bold">
                    Fibonacci: 5 dezenas ativas
                  </span>
                </div>

                {/* 15 Numbers Animated Display */}
                <div className="p-4 bg-neutral-950/70 rounded-xl border border-neutral-800 text-center space-y-3">
                  <span className="text-xs text-neutral-400 block font-medium">
                    Volante Estatístico Calculado com Proporção Áurea:
                  </span>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {[
                      { n: '01', fibo: true },
                      { n: '02', fibo: true },
                      { n: '03', fibo: true },
                      { n: '05', fibo: true },
                      { n: '08', fibo: true },
                      { n: '10', fibo: false },
                      { n: '11', fibo: false },
                      { n: '13', fibo: true },
                      { n: '15', fibo: false },
                      { n: '17', fibo: false },
                      { n: '18', fibo: false },
                      { n: '20', fibo: false },
                      { n: '21', fibo: true },
                      { n: '23', fibo: false },
                      { n: '25', fibo: false },
                    ].map((item, idx) => (
                      <div
                        key={idx}
                        className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center font-black text-xs sm:text-sm shadow-md transition-transform hover:scale-110 ${
                          item.fibo
                            ? 'bg-gradient-to-tr from-amber-500 to-yellow-400 text-black border-2 border-amber-300 shadow-amber-500/30 animate-pulse'
                            : 'bg-neutral-800 text-white border border-neutral-700'
                        }`}
                      >
                        {item.n}
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-amber-300 font-medium">
                    ★ 7 dezenas Fibonacci identificadas • 8 Pares e 7 Ímpares • Soma: 188
                  </p>
                </div>
              </div>
            )}

            {selectedRobot === 'traffic' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                  <span className="text-xs font-mono text-cyan-400 font-bold">
                    Disparador de Tráfego 10k • 5 Redes Simultâneas
                  </span>
                  <span className="text-xs font-mono text-emerald-400 font-bold">
                    Status: Disparos Ativos
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800 text-center">
                    <span className="text-[10px] text-neutral-400 block">Pessoas Alcançadas:</span>
                    <span className="text-xl sm:text-2xl font-black text-cyan-400 animate-pulse">
                      10.420
                    </span>
                  </div>
                  <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800 text-center">
                    <span className="text-[10px] text-neutral-400 block">Cliques no Link:</span>
                    <span className="text-xl sm:text-2xl font-black text-emerald-400">
                      1.680
                    </span>
                  </div>
                  <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800 text-center">
                    <span className="text-[10px] text-neutral-400 block">Tempo Restante:</span>
                    <span className="text-xl sm:text-2xl font-black text-white font-mono">
                      18:42
                    </span>
                  </div>
                  <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800 text-center">
                    <span className="text-[10px] text-neutral-400 block">Taxa de Conversão:</span>
                    <span className="text-xl sm:text-2xl font-black text-amber-400">
                      16.1%
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-neutral-950/80 rounded-xl border border-neutral-800 text-xs font-mono text-neutral-300">
                  <span className="text-cyan-400 font-bold">[DISPARO ATIVO]</span> Mensagem enviada para 2.500 contatos no WhatsApp e 3.200 canais no Telegram simultaneamente.
                </div>
              </div>
            )}

            {/* LIVE NARRATION CAPTION BOX */}
            <div className="mt-4 p-3 rounded-xl bg-neutral-900/90 border border-neutral-800 flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-neutral-800 flex items-center justify-center shrink-0 text-amber-400">
                <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '4s' }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-white leading-snug">
                  {activeStep.caption}
                </p>
                <p className="text-xs text-neutral-400 mt-1 font-mono">
                  {activeStep.actionDisplay}
                </p>
              </div>
              <div className="hidden sm:block text-right shrink-0">
                <span className="px-2 py-1 rounded bg-neutral-800 text-amber-400 font-mono text-xs font-bold border border-neutral-700">
                  {activeStep.metric}
                </span>
              </div>
            </div>

          </div>

          {/* Video Player Controls & Progress Scrubber */}
          <div className="space-y-3 bg-neutral-900/90 p-4 rounded-2xl border border-neutral-800">
            {/* Scrubber Bar */}
            <div className="relative w-full h-2 bg-neutral-800 rounded-full overflow-hidden cursor-pointer">
              <div
                className={`h-full bg-gradient-to-r ${currentConfig.accentColor} transition-all duration-300`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Player Buttons */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-2.5 rounded-xl bg-white text-black hover:bg-neutral-200 transition-colors shadow-md flex items-center justify-center"
                  title={isPlaying ? 'Pausar' : 'Reproduzir'}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-black" />}
                </button>

                <button
                  onClick={() => {
                    setCurrentTime(0);
                    setIsPlaying(true);
                  }}
                  className="p-2.5 rounded-xl bg-neutral-800 text-neutral-300 hover:text-white transition-colors"
                  title="Reiniciar Demonstração"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className="p-2.5 rounded-xl bg-neutral-800 text-neutral-300 hover:text-white transition-colors"
                  title={soundEnabled ? 'Áudio de Narração Ativo' : 'Áudio Mudo'}
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-neutral-400" />}
                </button>

                <span className="text-xs font-mono text-neutral-400 hidden sm:inline ml-2">
                  {formatSec(currentTime)} / {formatSec(totalDuration)}
                </span>
              </div>

              {/* Action: Acquire Robot via PIX CPF 330.048.558.44 */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    onClose();
                    onOpenPackages();
                  }}
                  className={`px-4 py-2.5 rounded-xl bg-gradient-to-r ${currentConfig.accentColor} text-black font-extrabold text-xs sm:text-sm shadow-lg transition-transform hover:scale-102 flex items-center gap-1.5`}
                >
                  <Crown className="w-4 h-4" />
                  <span>Adquirir Este Robô ({currentConfig.price})</span>
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
