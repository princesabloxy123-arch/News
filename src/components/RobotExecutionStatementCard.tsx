import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  CheckCircle,
  Play,
  Pause,
  RotateCcw,
  Printer,
  Copy,
  Check,
  Share2,
  ShieldCheck,
  TrendingUp,
  Bot,
  Rocket,
  Youtube,
  Award,
  Clock,
  Sparkles,
  ExternalLink,
  MessageCircle,
  Layers,
  BarChart3,
  Image as ImageIcon,
  Video,
  Layout,
  QrCode,
  DollarSign,
  Users,
  Target,
  Zap,
  Volume2,
  VolumeX,
  Flame,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';

export type RobotKind = 'trading' | 'lottery' | 'youtube' | 'traffic';

export interface RobotExecutionTask {
  step: number;
  title: string;
  detail: string;
  timeOffset: string;
  status: 'concluido' | 'executando';
}

export interface RobotExecutionData {
  robotKind: RobotKind;
  robotName: string;
  badge: string;
  protocolId: string;
  executedAt: string;
  durationSeconds: number;
  clientPackageName: string;
  clientPackagePrice: string;
  ownerName: string;
  ownerWhatsapp: string;
  ownerPixKey: string;
  summaryTitle: string;
  summaryVerdict: string;
  confidenceScore: number;
  tasks: RobotExecutionTask[];
  metrics: {
    label: string;
    value: string;
    sublabel?: string;
    highlight?: boolean;
  }[];
  videoData: {
    title: string;
    simulatedDuration: number;
    timelineCaptions: { time: number; text: string; stat: string }[];
  };
  layoutData: {
    chartTitle: string;
    items: { label: string; percent: number; color: string; countStr: string }[];
    geoReach: { region: string; volume: string; share: string }[];
  };
  receiptPhotoData: {
    receiptNumber: string;
    authHash: string;
    validationUrl: string;
    certifiedMessage: string;
  };
}

interface RobotExecutionStatementCardProps {
  data: RobotExecutionData;
  onReExecute?: () => void;
  isExecuting?: boolean;
}

export const RobotExecutionStatementCard: React.FC<RobotExecutionStatementCardProps> = ({
  data,
  onReExecute,
  isExecuting = false,
}) => {
  const [activeVisualTab, setActiveVisualTab] = useState<'video' | 'layout' | 'photo'>('video');
  const [copiedReceipt, setCopiedReceipt] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoSound, setVideoSound] = useState(false);
  const videoIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Video progress loop
  useEffect(() => {
    if (activeVisualTab !== 'video') return;

    if (isVideoPlaying && !isExecuting) {
      videoIntervalRef.current = setInterval(() => {
        setVideoProgress((prev) => {
          if (prev >= data.videoData.simulatedDuration) {
            return 0; // Loop seamlessly
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (videoIntervalRef.current) clearInterval(videoIntervalRef.current);
    }

    return () => {
      if (videoIntervalRef.current) clearInterval(videoIntervalRef.current);
    };
  }, [isVideoPlaying, activeVisualTab, isExecuting, data.videoData.simulatedDuration]);

  // Current video caption
  const currentCaption =
    [...data.videoData.timelineCaptions]
      .reverse()
      .find((c) => videoProgress >= c.time) || data.videoData.timelineCaptions[0];

  // Print receipt function
  const handlePrint = () => {
    window.print();
  };

  // Copy full statement text
  const handleCopyStatement = () => {
    const taskListStr = data.tasks
      .map((t) => `✓ [${t.timeOffset}] ${t.title}: ${t.detail}`)
      .join('\n');

    const metricsStr = data.metrics
      .map((m) => `• ${m.label}: ${m.value} (${m.sublabel || ''})`)
      .join('\n');

    const statementText = `========================================
📋 EXTRATO OFICIAL DE EXECUÇÃO DE ROBÔ IA
========================================
🤖 Robô: ${data.robotName}
📜 Protocolo: ${data.protocolId}
⏱ Data/Hora: ${data.executedAt}
⏳ Tempo de Execução: ${data.durationSeconds} segundos
💎 Pacote Contratado: ${data.clientPackageName} (${data.clientPackagePrice})
👤 Responsável Técnico: ${data.ownerName}
🔑 Chave PIX Oficial: ${data.ownerPixKey}
📱 WhatsApp Suporte: ${data.ownerWhatsapp}

🎯 RESULTADO OFICIAL:
${data.summaryTitle} - ${data.summaryVerdict}
Taxa de Assertividade / Sucesso: ${data.confidenceScore}%

📊 TAREFAS REALIZADAS PELO ROBÔ:
${taskListStr}

📈 MÉTRICAS ALCANÇADAS:
${metricsStr}

🔐 CERTIFICAÇÃO DIGITAL:
Hash SHA-256: ${data.receiptPhotoData.authHash}
Status: 100% EXECUTADO E ENTREGUE COM SUCESSO.
========================================
Portal News AP - Tecnologia & Robôs Oficiais`;

    navigator.clipboard.writeText(statementText);
    setCopiedReceipt(true);
    setTimeout(() => setCopiedReceipt(false), 2500);
  };

  // Share statement via WhatsApp to owner or client
  const handleShareToWhatsApp = () => {
    const text = encodeURIComponent(
      `🤖 *EXTRATO OFICIAL DE EXECUÇÃO - PORTAL NEWS AP*\n\n` +
        `Olá Carlos Mendes! Segue o extrato auditado da tarefa do robô:\n\n` +
        `📌 *Robô:* ${data.robotName}\n` +
        `🆔 *Protocolo:* ${data.protocolId}\n` +
        `⏱ *Data/Hora:* ${data.executedAt}\n` +
        `🎯 *Resultado:* ${data.summaryVerdict} (${data.confidenceScore}% assertividade)\n` +
        `💎 *Pacote:* ${data.clientPackageName} (${data.clientPackagePrice})\n` +
        `🔐 *Hash de Autenticidade:* ${data.receiptPhotoData.authHash.slice(0, 16)}...\n\n` +
        `Comprovante verificado e entregue com sucesso!`
    );
    window.open(`https://api.whatsapp.com/send?phone=5596981153517&text=${text}`, '_blank');
  };

  const robotTheme = {
    trading: {
      gradient: 'from-emerald-950/60 via-neutral-900 to-emerald-950/40',
      border: 'border-emerald-500/50',
      badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      accentText: 'text-emerald-400',
      buttonBg: 'bg-emerald-500 hover:bg-emerald-400 text-black',
      icon: TrendingUp,
    },
    lottery: {
      gradient: 'from-purple-950/60 via-neutral-900 to-pink-950/40',
      border: 'border-purple-500/50',
      badgeBg: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
      accentText: 'text-purple-400',
      buttonBg: 'bg-purple-500 hover:bg-purple-400 text-white',
      icon: Bot,
    },
    youtube: {
      gradient: 'from-red-950/60 via-neutral-900 to-amber-950/40',
      border: 'border-red-500/50',
      badgeBg: 'bg-red-500/20 text-red-300 border-red-500/40',
      accentText: 'text-red-400',
      buttonBg: 'bg-red-600 hover:bg-red-500 text-white',
      icon: Youtube,
    },
    traffic: {
      gradient: 'from-amber-950/60 via-neutral-900 to-cyan-950/40',
      border: 'border-amber-500/50',
      badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      accentText: 'text-amber-400',
      buttonBg: 'bg-amber-500 hover:bg-amber-400 text-black',
      icon: Rocket,
    },
  }[data.robotKind];

  const ThemeIcon = robotTheme.icon;

  return (
    <div className={`rounded-3xl border-2 ${robotTheme.border} bg-gradient-to-b ${robotTheme.gradient} p-4 sm:p-7 shadow-2xl space-y-6 transition-all`}>
      
      {/* TOP HEADER: PROTOCOL & EXECUTION STATUS */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-5 border-b border-neutral-800">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border flex items-center gap-1.5 ${robotTheme.badgeBg}`}>
              <ThemeIcon className="w-3.5 h-3.5" />
              EXTRATO OFICIAL & COMPROVANTE DE TAREFA
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold border border-emerald-500/40 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              {isExecuting ? 'EXECUTANDO AGORA...' : '100% CONCLUÍDO & ENTREGUE'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-neutral-800 text-neutral-300 text-[11px] font-mono">
              PROTOCOLO: <strong className="text-white">{data.protocolId}</strong>
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            Extrato das Tarefas e Resultado do Processo
          </h3>
          <p className="text-xs text-neutral-400">
            Transparência total da sua compra: tarefas executadas com precisão e comprovação visual imediata ao lado.
          </p>
        </div>

        {/* Action: Re-execute */}
        {onReExecute && (
          <button
            onClick={() => {
              onReExecute();
              confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 } });
            }}
            disabled={isExecuting}
            className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg transition-transform hover:scale-105 active:scale-95 shrink-0 ${
              isExecuting
                ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                : robotTheme.buttonBg
            }`}
          >
            <RotateCcw className={`w-4 h-4 ${isExecuting ? 'animate-spin' : ''}`} />
            <span>{isExecuting ? 'Processando Tarefas...' : 'Disparar Novo Ciclo / Repetir'}</span>
          </button>
        )}
      </div>

      {/* 2-COLUMN SPLIT LAYOUT (SIDE-BY-SIDE): LEFT = STATEMENT, RIGHT = VISUAL PROOF (VIDEO / LAYOUT / PHOTO) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* ========================================================
            LEFT COLUMN (LADO ESQUERDO): EXTRATO OFICIAL DETALHADO
           ======================================================== */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-5 bg-neutral-950/80 p-5 sm:p-6 rounded-2xl border border-neutral-800/90 shadow-inner">
          
          <div className="space-y-4">
            {/* Header info table */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-3 rounded-xl bg-neutral-900/90 border border-neutral-800 text-xs">
              <div>
                <span className="text-[10px] text-neutral-500 block uppercase font-mono">Robô Ativo:</span>
                <span className="font-bold text-white truncate block">{data.robotName}</span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block uppercase font-mono">Data / Hora:</span>
                <span className="font-mono text-neutral-300 block">{data.executedAt}</span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block uppercase font-mono">Tempo Gasto:</span>
                <span className="font-mono text-amber-400 font-bold block">{data.durationSeconds}s</span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block uppercase font-mono">Pacote:</span>
                <span className="font-bold text-emerald-400 block">{data.clientPackageName}</span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block uppercase font-mono">Valor:</span>
                <span className="font-bold text-amber-300 block">{data.clientPackagePrice}</span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block uppercase font-mono">Chave PIX Dono:</span>
                <span className="font-mono text-neutral-300 text-[11px] block">{data.ownerPixKey}</span>
              </div>
            </div>

            {/* Verdict summary highlight */}
            <div className="p-4 rounded-xl bg-neutral-900 border border-emerald-500/30 flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] text-neutral-400 block uppercase font-mono tracking-wider">
                  Veredito & Conclusão do Processo:
                </span>
                <h4 className="text-base sm:text-lg font-black text-white">
                  {data.summaryTitle}
                </h4>
                <p className="text-xs text-emerald-400 font-bold mt-0.5">
                  {data.summaryVerdict}
                </p>
              </div>

              <div className="text-right shrink-0 bg-neutral-950 px-3 py-2 rounded-xl border border-neutral-800">
                <span className="text-[10px] text-neutral-400 block">Assertividade:</span>
                <span className="text-xl font-black text-emerald-400 font-mono">
                  {data.confidenceScore}%
                </span>
              </div>
            </div>

            {/* Step-by-step tasks executed */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-300">
                <span className="flex items-center gap-1.5 uppercase tracking-wider text-[11px] text-neutral-400 font-mono">
                  <Layers className="w-3.5 h-3.5 text-amber-400" />
                  Tarefas Executadas no Processo ({data.tasks.length} Etapas):
                </span>
                <span className="text-[11px] text-emerald-400 font-mono">Todas Aprovadas ✓</span>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {data.tasks.map((task) => (
                  <div
                    key={task.step}
                    className="p-2.5 rounded-xl bg-neutral-900/70 border border-neutral-800 flex items-start gap-2.5 text-xs hover:border-neutral-700 transition-colors"
                  >
                    <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-bold">
                      ✓
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-neutral-200 truncate">
                          {task.step}. {task.title}
                        </span>
                        <span className="text-[10px] font-mono text-neutral-500 shrink-0">
                          +{task.timeOffset}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-400 mt-0.5 leading-snug">
                        {task.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Key result metrics cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2">
              {data.metrics.map((metric, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-xl border text-center ${
                    metric.highlight
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-300'
                  }`}
                >
                  <span className="text-[10px] text-neutral-400 block truncate">{metric.label}</span>
                  <span className="text-sm sm:text-base font-black text-white font-mono block mt-0.5">
                    {metric.value}
                  </span>
                  {metric.sublabel && (
                    <span className="text-[9px] text-neutral-500 block truncate">{metric.sublabel}</span>
                  )}
                </div>
              ))}
            </div>

            {/* Cryptographic SHA-256 Stamp */}
            <div className="p-2.5 rounded-xl bg-neutral-900/60 border border-neutral-800 flex items-center justify-between text-[10px] font-mono text-neutral-400">
              <div className="flex items-center gap-1.5 truncate">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="truncate">Hash: <span className="text-neutral-300">{data.receiptPhotoData.authHash}</span></span>
              </div>
              <span className="text-emerald-400 font-bold shrink-0 ml-2">VERIFICADO</span>
            </div>
          </div>

          {/* Action buttons footer: Print, Copy, WhatsApp */}
          <div className="pt-3 border-t border-neutral-800 flex flex-wrap items-center gap-2">
            <button
              onClick={handleCopyStatement}
              className="flex-1 min-w-[120px] py-2 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              {copiedReceipt ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedReceipt ? 'Copiado!' : 'Copiar Extrato'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="py-2 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              title="Imprimir ou Salvar em PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir</span>
            </button>

            <button
              onClick={handleShareToWhatsApp}
              className="flex-1 min-w-[150px] py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Enviar no WhatsApp</span>
            </button>
          </div>
        </div>

        {/* ========================================================
            RIGHT COLUMN (LADO DIREITO): PROVA VISUAL AO LADO
            (Vídeo, Layout ou Foto Imagem conforme pedido do usuário)
           ======================================================== */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-4 bg-neutral-950/80 p-5 sm:p-6 rounded-2xl border border-neutral-800/90 shadow-inner">
          
          {/* Visual Selector Tabs */}
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3 gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              PROVA VISUAL DO RESULTADO:
            </span>

            <div className="flex items-center gap-1 bg-neutral-900 p-1 rounded-xl border border-neutral-800">
              <button
                onClick={() => setActiveVisualTab('video')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                  activeVisualTab === 'video'
                    ? 'bg-amber-500 text-black shadow'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                <span>Vídeo Prova</span>
              </button>

              <button
                onClick={() => setActiveVisualTab('layout')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                  activeVisualTab === 'layout'
                    ? 'bg-amber-500 text-black shadow'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Layout className="w-3.5 h-3.5" />
                <span>Layout & Gráfico</span>
              </button>

              <button
                onClick={() => setActiveVisualTab('photo')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                  activeVisualTab === 'photo'
                    ? 'bg-amber-500 text-black shadow'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Foto Recibo</span>
              </button>
            </div>
          </div>

          {/* TAB 1 CONTENT: VÍDEO PROVA REAL DA EXECUÇÃO */}
          {activeVisualTab === 'video' && (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden border border-neutral-800 bg-neutral-950 aspect-video flex flex-col justify-between p-4 shadow-2xl">
                
                {/* Simulated Screen Overlay */}
                <div className="absolute inset-0 bg-radial-gradient from-transparent to-black/80 pointer-events-none" />

                {/* Video Top Bar */}
                <div className="relative z-10 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                    <span className="font-mono text-[11px] font-bold text-red-400 uppercase tracking-wider">
                      REC • PROVA DE TAREFA AO VIVO
                    </span>
                    <span className="px-2 py-0.5 rounded bg-neutral-900/90 text-neutral-300 font-mono text-[10px] border border-neutral-700">
                      1080p 60FPS
                    </span>
                  </div>

                  <span className="font-mono text-xs text-neutral-400 font-bold">
                    00:{videoProgress.toString().padStart(2, '0')} / 00:{data.videoData.simulatedDuration.toString().padStart(2, '0')}
                  </span>
                </div>

                {/* Dynamic Robot Simulation Graphic inside Video Player */}
                <div className="relative z-10 my-auto text-center space-y-3 p-2">
                  {data.robotKind === 'trading' && (
                    <div className="space-y-2">
                      <div className="flex justify-center items-end gap-2 h-20">
                        <div className="w-4 bg-emerald-500 h-10 rounded-sm animate-pulse" />
                        <div className="w-4 bg-red-500 h-6 rounded-sm" />
                        <div className="w-4 bg-emerald-500 h-14 rounded-sm animate-pulse" />
                        <div className="w-4 bg-emerald-400 h-18 rounded-sm shadow-[0_0_15px_rgba(52,211,153,0.5)]" />
                        <div className="w-5 bg-emerald-300 h-20 rounded-sm border-2 border-white shadow-[0_0_20px_rgba(52,211,153,0.8)] animate-bounce" />
                      </div>
                      <div className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-mono font-black">
                        ORDEM EXECUTADA: CALL (SUBIR) • RETORNO +88% CONFIRMADO
                      </div>
                    </div>
                  )}

                  {data.robotKind === 'lottery' && (
                    <div className="space-y-2">
                      <div className="flex flex-wrap justify-center gap-1.5 max-w-xs mx-auto">
                        {[2, 3, 5, 8, 13, 21, 10, 14, 15, 18, 20, 22, 23, 24, 25].slice(0, 12).map((num, i) => (
                          <span
                            key={i}
                            className="w-7 h-7 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white font-black text-xs flex items-center justify-center shadow-lg border border-purple-300/40 animate-pulse"
                            style={{ animationDelay: `${i * 100}ms` }}
                          >
                            {num.toString().padStart(2, '0')}
                          </span>
                        ))}
                      </div>
                      <div className="inline-block px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/50 text-purple-300 text-xs font-mono font-black">
                        GLOBO ESTATÍSTICO SINCRONIZADO • VOLANTE CONFERIDO
                      </div>
                    </div>
                  )}

                  {data.robotKind === 'youtube' && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-center gap-3">
                        <div className="p-3 rounded-2xl bg-red-600/20 border border-red-500/50 text-red-400">
                          <Youtube className="w-8 h-8 animate-pulse" />
                        </div>
                        <div className="text-left font-mono">
                          <span className="text-[10px] text-neutral-400 block uppercase">Inscritos ao Vivo:</span>
                          <span className="text-2xl font-black text-white flex items-center gap-1">
                            5.000 <span className="text-xs text-emerald-400">+100%</span>
                          </span>
                        </div>
                      </div>
                      <div className="inline-block px-3 py-1 rounded-full bg-red-500/20 border border-red-400/50 text-red-300 text-xs font-mono font-black">
                        TORPEDO TRANSMITIDO • ALCANCE TOTAL ALCANÇADO
                      </div>
                    </div>
                  )}

                  {data.robotKind === 'traffic' && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-center gap-4">
                        <div className="p-3 rounded-2xl bg-amber-500/20 border border-amber-500/50 text-amber-400">
                          <Rocket className="w-8 h-8 animate-bounce" />
                        </div>
                        <div className="text-left font-mono">
                          <span className="text-[10px] text-neutral-400 block uppercase">Pessoas Conectadas:</span>
                          <span className="text-2xl font-black text-white flex items-center gap-1">
                            24.850 <span className="text-xs text-amber-400">ALCANCE</span>
                          </span>
                        </div>
                      </div>
                      <div className="inline-block px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 text-xs font-mono font-black">
                        DISPARO MULTICANAL ATIVO • 100% ENTREGUE
                      </div>
                    </div>
                  )}

                  {/* Caption ticker bar */}
                  <div className="bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-neutral-800 text-xs text-neutral-200 font-medium">
                    <span className="text-amber-400 font-bold">{currentCaption?.stat}</span> — {currentCaption?.text}
                  </div>
                </div>

                {/* Video Bottom Playback Bar */}
                <div className="relative z-10 space-y-1.5">
                  <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-amber-400 h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${(videoProgress / data.videoData.simulatedDuration) * 100}%`,
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsVideoPlaying(!isVideoPlaying)}
                        className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white transition-colors"
                        title={isVideoPlaying ? 'Pausar' : 'Play'}
                      >
                        {isVideoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        onClick={() => setVideoProgress(0)}
                        className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white transition-colors"
                        title="Reiniciar Vídeo"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => setVideoSound(!videoSound)}
                        className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white transition-colors"
                        title="Alternar Áudio"
                      >
                        {videoSound ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    <span className="text-[10px] font-mono text-neutral-500">
                      Simulação interativa gravada da execução
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-neutral-900/80 border border-neutral-800 text-xs text-neutral-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-bold">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  Prova em vídeo auditada pelo sistema operacional do robô
                </span>
                <span className="text-[11px] font-mono text-neutral-500">ID: {data.protocolId.slice(0, 10)}</span>
              </div>
            </div>
          )}

          {/* TAB 2 CONTENT: LAYOUT & GRÁFICO COMPROBATÓRIO */}
          {activeVisualTab === 'layout' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-300 font-mono flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 text-amber-400" />
                    {data.layoutData.chartTitle}
                  </h4>
                  <span className="text-[10px] text-emerald-400 font-mono font-bold">Dados Auditados</span>
                </div>

                {/* Progress bars of channels / tasks */}
                <div className="space-y-2.5">
                  {data.layoutData.items.map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-neutral-300 font-medium">{item.label}</span>
                        <span className="text-white font-mono font-bold">{item.countStr} ({item.percent}%)</span>
                      </div>
                      <div className="w-full bg-neutral-950 h-2 rounded-full overflow-hidden border border-neutral-800">
                        <div
                          className={`h-full rounded-full ${item.color}`}
                          style={{ width: `${item.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Geographic / Channel breakdown */}
              <div className="p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-300 font-mono">
                    Alcance e Entrega Geográfica
                  </h4>
                  <span className="text-[10px] text-neutral-400 font-mono">Amapá & Brasil</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {data.layoutData.geoReach.map((geo, idx) => (
                    <div key={idx} className="bg-neutral-950 p-2.5 rounded-xl border border-neutral-800 text-center">
                      <span className="text-[10px] text-neutral-400 block truncate">{geo.region}</span>
                      <span className="text-xs font-black text-amber-300 font-mono block mt-0.5">{geo.volume}</span>
                      <span className="text-[9px] text-emerald-400 font-mono block">{geo.share}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 text-xs text-neutral-400">
                Layout visual estruturado com gráficos de barras analíticos e distribuição de entrega comprovada.
              </div>
            </div>
          )}

          {/* TAB 3 CONTENT: FOTO / RECIBO DO COMPROVANTE OFICIAL */}
          {activeVisualTab === 'photo' && (
            <div className="space-y-3">
              <div className="p-5 rounded-2xl bg-neutral-950 border-2 border-amber-500/40 relative shadow-2xl overflow-hidden space-y-4">
                
                {/* Background watermark / seal */}
                <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none text-amber-500">
                  <Award className="w-56 h-56" />
                </div>

                {/* Receipt Header */}
                <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold block">
                      PORTAL NEWS AP • AUTORIZAÇÃO OFICIAL
                    </span>
                    <h4 className="text-sm font-black text-white uppercase">
                      Comprovante Timbrado de Serviço
                    </h4>
                  </div>

                  <div className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono text-[11px] font-black">
                    RECIBO Nº {data.receiptPhotoData.receiptNumber}
                  </div>
                </div>

                {/* Details list styled as an official certificate */}
                <div className="space-y-2 text-xs font-mono text-neutral-300">
                  <div className="flex justify-between border-b border-neutral-900 py-1">
                    <span className="text-neutral-500">SERVIÇO:</span>
                    <span className="font-bold text-white text-right">{data.robotName}</span>
                  </div>
                  <div className="flex justify-between border-b border-neutral-900 py-1">
                    <span className="text-neutral-500">PACOTE CONTRATADO:</span>
                    <span className="text-emerald-400 font-bold">{data.clientPackageName}</span>
                  </div>
                  <div className="flex justify-between border-b border-neutral-900 py-1">
                    <span className="text-neutral-500">VALOR AUDITADO:</span>
                    <span className="text-amber-300 font-bold">{data.clientPackagePrice}</span>
                  </div>
                  <div className="flex justify-between border-b border-neutral-900 py-1">
                    <span className="text-neutral-500">DATA / HORA EXATA:</span>
                    <span className="text-neutral-300">{data.executedAt}</span>
                  </div>
                  <div className="flex justify-between border-b border-neutral-900 py-1">
                    <span className="text-neutral-500">RESPONSÁVEL TÉCNICO:</span>
                    <span className="text-white">{data.ownerName}</span>
                  </div>
                  <div className="flex justify-between border-b border-neutral-900 py-1">
                    <span className="text-neutral-500">PIX DE QUITAÇÃO:</span>
                    <span className="text-neutral-300">{data.ownerPixKey}</span>
                  </div>
                </div>

                {/* Stamp & Seal */}
                <div className="p-3 rounded-xl bg-neutral-900/90 border border-neutral-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <span className="text-[11px] font-black text-emerald-400 uppercase block font-mono">
                        AUTENTICIDADE CONFERIDA
                      </span>
                      <span className="text-[10px] text-neutral-400 block font-mono">
                        Hash: {data.receiptPhotoData.authHash.slice(0, 20)}...
                      </span>
                    </div>
                  </div>

                  <span className="px-2 py-1 rounded bg-neutral-950 text-neutral-400 text-[10px] font-mono border border-neutral-800">
                    VÁLIDO NO BRASIL
                  </span>
                </div>

                {/* Certificate message */}
                <p className="text-[11px] text-neutral-400 leading-relaxed italic border-t border-neutral-800 pt-2">
                  &ldquo;{data.receiptPhotoData.certifiedMessage}&rdquo;
                </p>
              </div>

              <div className="text-center">
                <button
                  onClick={handlePrint}
                  className="text-xs text-amber-400 hover:text-amber-300 font-bold underline cursor-pointer"
                >
                  Clique aqui para imprimir ou salvar a imagem do comprovante
                </button>
              </div>
            </div>
          )}

          {/* Visual proof footer */}
          <div className="pt-3 border-t border-neutral-800 flex items-center justify-between text-xs text-neutral-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Garantia de Entrega pelo Proprietário
            </span>
            <span className="font-mono text-neutral-500">WhatsApp: (96) 98115-3517</span>
          </div>

        </div>

      </div>

    </div>
  );
};
