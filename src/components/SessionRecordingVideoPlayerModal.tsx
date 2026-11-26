import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  FastForward,
  Download,
  FileText,
  Smartphone,
  Laptop,
  MapPin,
  Clock,
  MousePointer,
  Video,
  Film,
  TrendingUp,
  Award,
  Lock,
  Layers,
  ChevronRight,
  Maximize2
} from 'lucide-react';
import {
  SessionRecordingItem,
  RecordedSessionEvent,
  SessionVideoRecorderService
} from '../services/sessionVideoRecorderService';

interface SessionRecordingVideoPlayerModalProps {
  recording: SessionRecordingItem;
  onClose: () => void;
}

export const SessionRecordingVideoPlayerModal: React.FC<SessionRecordingVideoPlayerModalProps> = ({
  recording,
  onClose,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 2 | 4>(1);
  const [currentEventIdx, setCurrentEventIdx] = useState(0);
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const [isLooping, setIsLooping] = useState(true);

  const totalDurationMs = Math.max(recording.durationSeconds * 1000, 10000);
  const events = recording.events && recording.events.length > 0 ? recording.events : [];
  const currentEvent = events[currentEventIdx] || events[0] || {
    id: 'ev_init',
    timeOffsetMs: 0,
    timeFormatted: '00:00',
    type: 'navigation',
    xPercent: 50,
    yPercent: 30,
    targetLabel: 'Iniciou o aplicativo',
    currentTab: 'movies',
    screenView: 'movies',
  };

  // Timer de reprodução contínua da gravação
  useEffect(() => {
    if (!isPlaying) return;

    const intervalMs = 100;
    const timer = setInterval(() => {
      setCurrentTimeMs((prev) => {
        const nextTime = prev + intervalMs * playbackSpeed;
        if (nextTime >= totalDurationMs) {
          if (isLooping) {
            return 0;
          } else {
            setIsPlaying(false);
            return totalDurationMs;
          }
        }
        return nextTime;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isPlaying, playbackSpeed, totalDurationMs, isLooping]);

  // Sincronizar o evento ativo com o tempo decorrido do vídeo
  useEffect(() => {
    if (events.length === 0) return;
    let foundIdx = 0;
    for (let i = 0; i < events.length; i++) {
      if (events[i].timeOffsetMs <= currentTimeMs) {
        foundIdx = i;
      } else {
        break;
      }
    }
    setCurrentEventIdx(foundIdx);
  }, [currentTimeMs, events]);

  const handleSeek = (newTimeMs: number) => {
    setCurrentTimeMs(newTimeMs);
  };

  const handleSelectEvent = (idx: number) => {
    setCurrentEventIdx(idx);
    if (events[idx]) {
      setCurrentTimeMs(events[idx].timeOffsetMs);
    }
  };

  const formatMs = (ms: number) => {
    const totalSecs = Math.floor(ms / 1000);
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const isMobile = recording.deviceType.toLowerCase().includes('celular') ||
    recording.deviceType.toLowerCase().includes('android') ||
    recording.deviceType.toLowerCase().includes('iphone');

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md animate-in fade-in select-none">
      <div className="w-full max-w-6xl max-h-[95vh] rounded-3xl bg-neutral-950 border-2 border-emerald-500/70 flex flex-col overflow-hidden shadow-2xl font-mono text-xs">
        
        {/* HEADER DA GRAVAÇÃO DE TELA */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-neutral-950 via-slate-900 to-emerald-950/80 border-b border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                <span>REC PLAYBACK • GRAVAÇÃO DE TELA</span>
              </span>
              <span className="px-2 py-0.5 rounded bg-neutral-800 text-cyan-300 font-bold text-[10px]">
                ID: {recording.id}
              </span>
              <span className="px-2 py-0.5 rounded bg-neutral-800 text-white font-bold text-[10px]">
                IP: {recording.ip}
              </span>
            </div>

            <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
              {isMobile ? <Smartphone className="w-5 h-5 text-emerald-400" /> : <Laptop className="w-5 h-5 text-cyan-400" />}
              <span>{recording.deviceModel} ({recording.city} - {recording.state})</span>
            </h2>
            <p className="text-[11px] text-neutral-400">
              Iniciado em <strong>{recording.startedAtFormatted}</strong> • Total de Cliques/Apertos: <strong className="text-yellow-400">{recording.totalClicks}</strong> • Ações: <strong className="text-emerald-300">{recording.totalActions}</strong>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 w-full md:w-auto justify-end flex-wrap">
            <button
              type="button"
              onClick={() => SessionVideoRecorderService.downloadRecordingRecordFile(recording)}
              className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-[11px] border border-neutral-700 flex items-center gap-1.5"
              title="Baixar cópia da gravação em formato de arquivo .RECORD"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Cópia (.RECORD)</span>
            </button>

            <button
              type="button"
              onClick={() => SessionVideoRecorderService.downloadRecordingTxtReport(recording)}
              className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-cyan-300 font-bold text-[11px] border border-neutral-700 flex items-center gap-1.5"
              title="Baixar relatório de tudo o que a pessoa fez em texto .TXT"
            >
              <FileText className="w-3.5 h-3.5 text-cyan-400" />
              <span>Relatório (.TXT)</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-neutral-800 hover:bg-red-950 hover:text-red-300 text-neutral-400 transition-colors"
              title="Fechar reprodutor de gravação"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ÁREA CENTRAL: PLAYER DE REPLAY DA TELA + LINHA DO TEMPO PASSO A PASSO */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0 min-h-[380px] sm:min-h-[480px]">
          
          {/* LADO ESQUERDO / CENTRO: TELA DO DISPOSITIVO SIMULADO (VÍDEO DA SESSÃO) */}
          <div className="lg:col-span-8 bg-black/95 p-3 sm:p-5 flex flex-col items-center justify-center relative overflow-hidden border-b lg:border-b-0 lg:border-r border-neutral-800">
            
            {/* Banner Superior da Ação em Tempo Real */}
            <div className="w-full max-w-md mb-2 p-2 rounded-xl bg-emerald-950/90 border border-emerald-500/60 flex items-center justify-between text-[11px] shadow-lg">
              <div className="flex items-center gap-2 truncate">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping shrink-0" />
                <span className="text-emerald-400 font-black">APERTOU NA TELA:</span>
                <strong className="text-white truncate">{currentEvent.targetLabel}</strong>
              </div>
              <span className="text-yellow-400 font-black shrink-0 ml-2">
                {currentEvent.timeFormatted}
              </span>
            </div>

            {/* MOCKUP DO APARELHO (CELULAR OU MONITOR) */}
            <div className={`relative rounded-3xl overflow-hidden border-4 border-neutral-700 shadow-2xl transition-all duration-300 ${
              isMobile ? 'w-full max-w-[340px] sm:max-w-[370px] aspect-[9/16]' : 'w-full max-w-xl aspect-[16/10]'
            } bg-neutral-900 flex flex-col`}>
              
              {/* Barra de Notificação do Aparelho Simulado */}
              <div className="h-6 bg-black flex items-center justify-between px-3 text-[9px] text-neutral-400 border-b border-white/5 select-none shrink-0">
                <span>03:05</span>
                <span className="text-[8px] font-bold text-neutral-500">{recording.deviceModel}</span>
                <span>100% 🔋</span>
              </div>

              {/* TELA INTERNA DO APLICATIVO PORTAL NEWS AP */}
              <div className="flex-1 bg-gradient-to-b from-neutral-950 via-slate-950 to-neutral-950 overflow-hidden relative flex flex-col justify-between p-3 select-none">
                
                {/* Header Simulado do App */}
                <div className="p-2 rounded-xl bg-black/80 border border-cyan-500/30 flex items-center justify-between text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded bg-cyan-500 text-black font-black text-[9px]">PORTAL NEWS AP</span>
                    <span className="text-neutral-300 font-bold truncate">Aba: {currentEvent.screenView}</span>
                  </div>
                  <span className="text-emerald-400 font-mono text-[9px]">AO VIVO</span>
                </div>

                {/* Conteúdo Dinâmico Conforme a Aba que a pessoa navegou */}
                <div className="my-auto p-3 text-center space-y-2">
                  {currentEvent.screenView === 'tradingRobot' ? (
                    <div className="p-3 rounded-2xl bg-black/90 border border-emerald-500/50 space-y-2">
                      <TrendingUp className="w-8 h-8 text-emerald-400 mx-auto" />
                      <div className="text-xs font-black text-emerald-300">Robô Trader Pro (Velas 15 Minutos)</div>
                      <div className="h-16 bg-neutral-950 rounded-xl border border-neutral-800 flex items-center justify-center gap-1 px-2">
                        {/* Gráfico de Velas Simulado */}
                        <div className="w-2.5 h-10 bg-emerald-500 rounded-sm" />
                        <div className="w-2.5 h-14 bg-emerald-500 rounded-sm" />
                        <div className="w-2.5 h-8 bg-red-500 rounded-sm" />
                        <div className="w-2.5 h-12 bg-emerald-500 rounded-sm" />
                        <div className="w-2.5 h-16 bg-emerald-400 rounded-sm animate-pulse" />
                      </div>
                      <span className="text-[10px] text-cyan-300 block">Ferramenta R1: Análise Ativa</span>
                    </div>
                  ) : currentEvent.screenView === 'caixaRobot' ? (
                    <div className="p-3 rounded-2xl bg-black/90 border border-emerald-500/50 space-y-2">
                      <Award className="w-8 h-8 text-yellow-400 mx-auto" />
                      <div className="text-xs font-black text-yellow-300">Robô Loteria Caixa Inteligente</div>
                      <div className="flex flex-wrap gap-1 justify-center max-w-[200px] mx-auto py-1">
                        {[2, 5, 7, 9, 11, 13, 14, 18, 20, 22, 24, 25].map((n) => (
                          <span key={n} className="w-5 h-5 rounded-full bg-emerald-500 text-black font-black text-[9px] flex items-center justify-center">
                            {n}
                          </span>
                        ))}
                      </div>
                      <span className="text-[10px] text-neutral-300 block">Palpite Matemático Otimizado</span>
                    </div>
                  ) : currentEvent.screenView === 'gatekeeper' ? (
                    <div className="p-3 rounded-2xl bg-black/90 border border-amber-500/50 space-y-2">
                      <Lock className="w-8 h-8 text-amber-400 mx-auto animate-pulse" />
                      <div className="text-xs font-black text-amber-300">Tela de Bloqueio & Cadastro</div>
                      <div className="h-7 bg-neutral-900 border border-neutral-700 rounded-lg text-left px-2 flex items-center text-[10px] text-neutral-400">
                        •••••••• (Digitando senha...)
                      </div>
                      <span className="text-[9px] text-amber-400 block">Solicitação de Degustação / Liberação</span>
                    </div>
                  ) : (
                    <div className="p-3 rounded-2xl bg-black/90 border border-cyan-500/50 space-y-2">
                      <Film className="w-8 h-8 text-cyan-400 mx-auto" />
                      <div className="text-xs font-black text-white">Catálogo de 1.000 Filmes</div>
                      <div className="grid grid-cols-2 gap-1.5 py-1">
                        <div className="p-2 rounded-lg bg-neutral-900 border border-neutral-800 text-[9px] font-bold text-neutral-200">
                          🎬 Tropa de Elite
                        </div>
                        <div className="p-2 rounded-lg bg-neutral-900 border border-neutral-800 text-[9px] font-bold text-neutral-200">
                          🎬 Vingadores
                        </div>
                      </div>
                      <span className="text-[10px] text-cyan-300 block">Navegando e escolhendo vídeos</span>
                    </div>
                  )}
                </div>

                {/* Footer Simulado */}
                <div className="h-8 bg-black/80 rounded-xl border border-white/5 flex items-center justify-around text-[9px] text-neutral-400">
                  <span className="text-cyan-400 font-bold">Filmes</span>
                  <span>Trader</span>
                  <span>Caixa</span>
                  <span>Notícias</span>
                </div>

                {/* CURSOR / TOQUE ANIMADO DO VISITANTE (PONTO VERMELHO/CYAN NA TELA) */}
                <div
                  className="absolute z-20 pointer-events-none transition-all duration-300 ease-out"
                  style={{
                    left: `${currentEvent.xPercent ?? 50}%`,
                    top: `${currentEvent.yPercent ?? 40}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <div className="relative">
                    {/* Anel de Onda de Clique (Ripple) */}
                    <span className="absolute -inset-3 rounded-full bg-red-500/40 animate-ping" />
                    <span className="absolute -inset-1.5 rounded-full bg-cyan-400/50" />
                    
                    {/* Ponto Central do Toque */}
                    <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-red-500 to-amber-400 border-2 border-white shadow-xl flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    </div>

                    {/* Tag Flutuante do Clique */}
                    <div className="absolute top-6 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-md bg-black/90 text-[9px] font-black text-cyan-300 border border-cyan-500/50 shadow-lg">
                      {currentEvent.targetLabel.slice(0, 30)}
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* LADO DIREITO: LINHA DO TEMPO DETALHADA COM CADA CLIQUE E AÇÃO */}
          <div className="lg:col-span-4 bg-neutral-950 p-4 sm:p-5 flex flex-col justify-between overflow-hidden">
            <div className="space-y-2 pb-2 border-b border-neutral-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-emerald-400 flex items-center gap-1.5">
                  <Video className="w-4 h-4" />
                  <span>Ações & Apertos na Tela ({events.length})</span>
                </span>
                <span className="text-[10px] text-neutral-500">Clique para saltar</span>
              </div>
              <p className="text-[10px] text-neutral-400 leading-relaxed font-sans">
                Tudo o que a pessoa fez, apertou e mexeu no app fica gravado passo a passo com o horário exato:
              </p>
            </div>

            {/* LISTA DE EVENTOS COM SCROLL */}
            <div className="flex-1 overflow-y-auto space-y-1.5 my-3 pr-1">
              {events.map((ev, idx) => {
                const isSelected = idx === currentEventIdx;

                return (
                  <button
                    key={ev.id || idx}
                    type="button"
                    onClick={() => handleSelectEvent(idx)}
                    className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-start gap-2.5 ${
                      isSelected
                        ? 'bg-emerald-950/90 border-emerald-500 text-white shadow-lg shadow-emerald-950/40 scale-101'
                        : 'bg-neutral-900/70 border-neutral-800 text-neutral-300 hover:border-neutral-700 hover:text-white'
                    }`}
                  >
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-black font-mono shrink-0 ${
                      isSelected ? 'bg-emerald-500 text-black' : 'bg-neutral-800 text-neutral-400'
                    }`}>
                      {ev.timeFormatted}
                    </span>

                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="flex items-center justify-between gap-1">
                        <strong className="text-xs truncate block font-bold text-white">
                          {ev.targetLabel}
                        </strong>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-neutral-400 flex-wrap">
                        <span>Aba: <strong className="text-cyan-300">{ev.screenView}</strong></span>
                        <span>•</span>
                        <span>Toque: ({ev.xPercent}%, {ev.yPercent}%)</span>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0 mt-1" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Informações da Gravação */}
            <div className="p-3 rounded-2xl bg-black border border-neutral-800 text-[10px] text-neutral-400 space-y-1">
              <div className="flex justify-between">
                <span>Dispositivo:</span>
                <strong className="text-white">{recording.deviceModel}</strong>
              </div>
              <div className="flex justify-between">
                <span>IP / Cidade:</span>
                <strong className="text-cyan-300">{recording.ip} ({recording.city})</strong>
              </div>
              <div className="flex justify-between">
                <span>Duração da Gravação:</span>
                <strong className="text-yellow-400">{recording.durationSeconds}s</strong>
              </div>
            </div>
          </div>
        </div>

        {/* BARRA DE CONTROLE INFERIOR: PLAY/PAUSE, SCRUBBER, VELOCIDADE */}
        <div className="p-3 sm:p-4 bg-neutral-900 border-t border-neutral-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          
          {/* Botões Play / Pause / Replay */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-black transition-transform hover:scale-105 shadow-lg shadow-emerald-950/40"
              title={isPlaying ? 'Pausar vídeo da gravação' : 'Dar play na gravação'}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setCurrentTimeMs(0);
                setIsPlaying(true);
              }}
              className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white"
              title="Voltar ao início da gravação"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <div className="text-xs font-mono font-bold text-white px-2">
              <span className="text-emerald-400">{formatMs(currentTimeMs)}</span>
              <span className="text-neutral-500"> / </span>
              <span className="text-neutral-400">{formatMs(totalDurationMs)}</span>
            </div>
          </div>

          {/* Linha do Tempo / Barra de Progresso (Scrubber) */}
          <div className="flex-1 mx-2 flex items-center">
            <input
              type="range"
              min={0}
              max={totalDurationMs}
              value={currentTimeMs}
              onChange={(e) => handleSeek(Number(e.target.value))}
              className="w-full h-2 bg-black rounded-lg appearance-none cursor-pointer accent-emerald-400"
            />
          </div>

          {/* Velocidade de Reprodução e Modo Looping */}
          <div className="flex items-center gap-1.5 shrink-0 justify-end">
            <button
              type="button"
              onClick={() => setIsLooping(!isLooping)}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
                isLooping ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-black text-neutral-400 border-neutral-800'
              }`}
              title="Repetir em loop automaticamente"
            >
              Loop {isLooping ? 'ON' : 'OFF'}
            </button>

            <div className="flex items-center bg-black border border-neutral-800 rounded-xl p-0.5 text-[10px]">
              {([1, 2, 4] as const).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`px-2 py-1 rounded-lg font-bold transition-all ${
                    playbackSpeed === spd
                      ? 'bg-emerald-500 text-black shadow-sm'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
