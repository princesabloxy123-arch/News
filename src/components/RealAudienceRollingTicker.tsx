import React, { useState, useEffect } from 'react';
import {
  Radio,
  Smartphone,
  Laptop,
  MapPin,
  Clock,
  ShieldCheck,
  RefreshCw,
  Play,
  Pause,
  Gauge
} from 'lucide-react';
import {
  RealAudienceTelemetryService,
  RealAudienceData,
  RealVisitorItem
} from '../services/realAudienceTelemetryService';

interface RealAudienceRollingTickerProps {
  onOpenDetails?: () => void;
}

export const RealAudienceRollingTicker: React.FC<RealAudienceRollingTickerProps> = ({
  onOpenDetails,
}) => {
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const [deviceName, setDeviceName] = useState<string>('');
  const [audienceData, setAudienceData] = useState<RealAudienceData | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  // Velocidade da barra rolante: 'devagar' (suave e tranquilo) ou 'ultra' (super lento para leitura minuciosa)
  const [scrollSpeed, setScrollSpeed] = useState<'devagar' | 'ultra'>('devagar');

  // Verifica se este dispositivo é o oficial de Raimundo Netto
  const checkAuth = async () => {
    const status = await RealAudienceTelemetryService.checkDeviceAuthorization();
    setIsAuthorized(status.isAuthorized);
    setDeviceName(status.deviceName);
    if (status.isAuthorized) {
      loadData();
    }
  };

  const loadData = async () => {
    const data = await RealAudienceTelemetryService.fetchRealAudience();
    if (data) {
      setAudienceData(data);
    }
  };

  useEffect(() => {
    checkAuth();

    const handleDeviceChange = () => {
      checkAuth();
    };

    window.addEventListener('pn_admin_device_registered_changed', handleDeviceChange);
    return () => window.removeEventListener('pn_admin_device_registered_changed', handleDeviceChange);
  }, []);

  // Polling a cada 4 segundos SOMENTE se o aparelho for o autorizado (detecção ao vivo)
  useEffect(() => {
    if (!isAuthorized) return;
    loadData();
    const interval = setInterval(loadData, 4000);
    return () => clearInterval(interval);
  }, [isAuthorized]);

  // Se este aparelho NÃO for o registrado do dono, NÃO MOSTRA NADA para outros visitantes
  if (!isAuthorized) {
    return null;
  }

  // Lista para rolar: une os visitantes ativos e o histórico recente do servidor
  const activeVisitors = audienceData?.visitors || [];
  const historyLog = audienceData?.historyLog || [];
  
  // Prioriza visitantes ativos e completa com os registros recentes
  const combinedList: RealVisitorItem[] = [
    ...activeVisitors,
    ...historyLog.filter((h) => !activeVisitors.some((a) => a.sessionId === h.sessionId)),
  ];

  if (combinedList.length === 0) {
    return null;
  }

  // 2 cópias idênticas para rolagem contínua matematicamente perfeita com translateX(-50%)
  const marqueeItems = [...combinedList, ...combinedList];

  // Cálculo de velocidade suave e bem lenta para dar tempo de ler cada IP, modelo e cidade
  // No modo 'devagar': mínimo de 100 segundos por ciclo completo
  // No modo 'ultra': mínimo de 160 segundos por ciclo completo
  const baseSecondsPerItem = scrollSpeed === 'ultra' ? 14 : 9;
  const animationDurationSeconds = Math.max(
    scrollSpeed === 'ultra' ? 150 : 95,
    combinedList.length * baseSecondsPerItem
  );

  return (
    <div
      className="w-full bg-gradient-to-r from-neutral-950 via-emerald-950/70 to-neutral-950 border-y-2 border-emerald-500/60 shadow-xl overflow-hidden py-2 px-3 relative z-30 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-7xl mx-auto flex items-center gap-2 sm:gap-3">
        {/* Badge Fixo no Início */}
        <div className="shrink-0 flex items-center gap-1.5 sm:gap-2 bg-emerald-500 text-black px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider font-mono shadow-md">
          <span className="w-2 h-2 rounded-full bg-neutral-950 animate-ping" />
          <Radio className="w-3.5 h-3.5 fill-current shrink-0" />
          <span className="hidden md:inline">AUDIÊNCIA REAL:</span>
          <span>{audienceData?.realActiveCount || combinedList.length} ONLINE</span>
        </div>

        {/* Informação do Dispositivo Registrado do Dono */}
        <div className="hidden xl:flex items-center gap-1.5 shrink-0 bg-black/60 border border-emerald-500/40 text-emerald-300 px-2 py-0.5 rounded-lg text-[10px] font-mono">
          <ShieldCheck className="w-3 h-3 text-emerald-400" />
          <span>Dispositivo: <strong className="text-white">{deviceName || 'Oficial Raimundo Netto'}</strong></span>
        </div>

        {/* Botão de Controle de Velocidade / Pausa */}
        <div className="shrink-0 flex items-center gap-1 bg-black/70 border border-neutral-800 rounded-xl p-0.5 font-mono text-[10px]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsPaused(!isPaused);
            }}
            className={`px-2 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
              isPaused
                ? 'bg-amber-500 text-black shadow-md'
                : 'text-neutral-300 hover:text-white hover:bg-neutral-800'
            }`}
            title={isPaused ? 'Clique para continuar rolagem' : 'Clique para pausar rolagem'}
          >
            {isPaused ? (
              <>
                <Play className="w-3 h-3 fill-current" />
                <span className="hidden sm:inline">Continuar</span>
              </>
            ) : (
              <>
                <Pause className="w-3 h-3" />
                <span className="hidden sm:inline">Pausar</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setScrollSpeed(scrollSpeed === 'devagar' ? 'ultra' : 'devagar');
            }}
            className={`px-2 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
              scrollSpeed === 'ultra'
                ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/50'
                : 'text-neutral-400 hover:text-white'
            }`}
            title="Alternar velocidade da esteira rolante"
          >
            <Gauge className="w-3 h-3" />
            <span>{scrollSpeed === 'ultra' ? 'Super Lento 🐢' : 'Devagar 🚶'}</span>
          </button>
        </div>

        {/* Esteira Rolante Suave e Lenta (Rolling Ticker) */}
        <div className="relative overflow-hidden flex-1 mask-linear-fade">
          <div
            className="flex items-center gap-3 whitespace-nowrap will-change-transform animate-marquee"
            style={{
              animationDuration: `${animationDurationSeconds}s`,
              animationTimingFunction: 'linear',
              animationIterationCount: 'infinite',
              animationPlayState: isPaused ? 'paused' : 'running',
            }}
          >
            {marqueeItems.map((item, idx) => {
              const isApple = /iPhone|iPad|Mac/i.test(item.deviceType || item.deviceModel || '');
              const isPC = /Windows|PC|Linux/i.test(item.deviceType || item.deviceModel || '');
              const timeDisplay = item.timeFormatted || item.lastSeenFormatted || 'Agora';

              return (
                <div
                  key={`${item.sessionId || 'vis'}-${idx}`}
                  className="inline-flex items-center gap-2.5 bg-neutral-900/90 hover:bg-neutral-800 border border-emerald-500/40 hover:border-emerald-400 rounded-xl px-3.5 py-1.5 text-xs text-neutral-200 transition-all shadow-sm font-mono cursor-pointer hover:scale-102"
                  title={`IP: ${item.ip} • Aparelho: ${item.deviceModel} • Cidade: ${item.city || 'Macapá'} • Que hora foi: ${timeDisplay}`}
                >
                  {/* IP do Visitante */}
                  <span className="flex items-center gap-1 text-cyan-300 font-bold">
                    <span className="text-[10px] text-cyan-500 font-mono">IP:</span>
                    <span className="tracking-wide">{item.ip}</span>
                  </span>

                  <span className="text-neutral-600">•</span>

                  {/* Aparelho / Device */}
                  <span className="flex items-center gap-1.5 text-amber-300 font-semibold">
                    {isApple ? (
                      <Smartphone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    ) : isPC ? (
                      <Laptop className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    ) : (
                      <Smartphone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    )}
                    <span className="text-white font-bold">{item.deviceModel || item.deviceType}</span>
                  </span>

                  <span className="text-neutral-600">•</span>

                  {/* O QUE ELE ESTÁ MEXENDO NO APP AO VIVO */}
                  <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-emerald-950 border border-emerald-500/60 text-emerald-300 font-bold text-[11px] shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
                    <span className="text-emerald-400 font-black tracking-wide">AO VIVO:</span>
                    <strong className="text-white tracking-normal font-sans font-black">{item.currentAction || 'Mexendo no app'}</strong>
                  </span>

                  <span className="text-neutral-600">•</span>

                  {/* Cidade e Estado */}
                  <span className="flex items-center gap-1 text-cyan-300 font-medium">
                    <MapPin className="w-3 h-3 text-cyan-400 shrink-0" />
                    <span>{item.city || 'Macapá'} - {item.state || 'AP'}</span>
                  </span>

                  <span className="text-neutral-600">•</span>

                  {/* Horário que acessou / mexeu */}
                  <span className="flex items-center gap-1 text-neutral-300">
                    <Clock className="w-3 h-3 text-yellow-400 shrink-0" />
                    <span className="text-yellow-300 text-[11px] font-bold">{item.currentActionTime || timeDisplay}</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Botão de Atualizar / Acessar Detalhes */}
        <div className="shrink-0 flex items-center gap-1.5">
          <button
            type="button"
            onClick={loadData}
            className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-emerald-300 transition-colors"
            title="Atualizar telemetria de visitantes do servidor"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          {onOpenDetails && (
            <button
              type="button"
              onClick={onOpenDetails}
              className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold font-mono transition-colors"
            >
              Ver Tabela
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
