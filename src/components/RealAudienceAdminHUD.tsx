import React, { useState, useEffect } from 'react';
import {
  Users,
  Radio,
  Eye,
  ShieldCheck,
  Smartphone,
  RefreshCw,
  X,
  ExternalLink,
  MapPin,
  Clock,
  Laptop,
  CheckCircle2,
  Lock,
  LogOut
} from 'lucide-react';
import {
  RealAudienceTelemetryService,
  RealAudienceData,
  RealVisitorItem
} from '../services/realAudienceTelemetryService';

interface RealAudienceAdminHUDProps {
  adminName?: string;
}

export const RealAudienceAdminHUD: React.FC<RealAudienceAdminHUDProps> = ({
  adminName = 'Raimundo Netto',
}) => {
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const [deviceName, setDeviceName] = useState<string>('');
  const [audienceData, setAudienceData] = useState<RealAudienceData | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Verifica se este aparelho está registrado como o dispositivo oficial
  const verifyDevice = async () => {
    const status = await RealAudienceTelemetryService.checkDeviceAuthorization();
    setIsAuthorized(status.isAuthorized);
    setDeviceName(status.deviceName);
    if (status.isAuthorized) {
      loadAudience();
    }
  };

  const loadAudience = async () => {
    setIsRefreshing(true);
    const data = await RealAudienceTelemetryService.fetchRealAudience();
    setAudienceData(data);
    setIsRefreshing(false);
  };

  useEffect(() => {
    verifyDevice();

    const handleDeviceChange = () => {
      verifyDevice();
    };

    window.addEventListener('pn_admin_device_registered_changed', handleDeviceChange);
    return () => window.removeEventListener('pn_admin_device_registered_changed', handleDeviceChange);
  }, []);

  // Polling automático da audiência a cada 8 segundos SOMENTE se o aparelho for autorizado
  useEffect(() => {
    if (!isAuthorized) return;

    loadAudience();
    const interval = setInterval(loadAudience, 8000);
    return () => clearInterval(interval);
  }, [isAuthorized]);

  // Se este aparelho NÃO for o dispositivo autorizado do administrador, NÃO MOSTRA NADA para ninguém
  if (!isAuthorized) {
    return null;
  }

  const realCount = audienceData?.realActiveCount || 1;
  const visitors = audienceData?.visitors || [];

  return (
    <>
      {/* HUD Flutuante Exclusivo no Aparelho do Administrador */}
      <div className="fixed bottom-20 right-4 sm:bottom-24 sm:right-6 z-[60] animate-in fade-in slide-in-from-bottom-3 duration-300">
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          className="group relative flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-neutral-950/95 border-2 border-emerald-400 text-white shadow-2xl shadow-emerald-950/80 backdrop-blur-md hover:scale-105 active:scale-95 transition-all"
          title="Audiência Real do Projeto (Visível Exclusivamente no Seu Aparelho)"
        >
          {/* Efeito Glow Verde */}
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>

          <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Radio className="w-4 h-4 animate-pulse" />
          </div>

          <div className="text-left font-mono">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black text-emerald-300">
                AUDIÊNCIA REAL:
              </span>
              <span className="text-sm font-black text-white px-1.5 py-0.2 rounded bg-emerald-500/30 border border-emerald-400/50">
                {realCount} {realCount === 1 ? 'pessoa' : 'pessoas'}
              </span>
            </div>
            <p className="text-[9px] text-neutral-400">
              Apenas neste aparelho ({deviceName || 'Oficial'})
            </p>
          </div>
        </button>
      </div>

      {/* Modal / Painel Detalhado de Quem Está Vendo Agora */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl bg-neutral-950 border-2 border-emerald-500/70 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col font-mono">
            
            {/* Cabeçalho */}
            <div className="flex items-start justify-between gap-3 border-b border-neutral-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 shadow-lg">
                  <Eye className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base sm:text-lg font-black text-white">
                      Visualizador Real de Audiência
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                      DISPOSITIVO AUTORIZADO
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400">
                    Aparelho Registrado: <strong className="text-emerald-300">{deviceName}</strong>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="w-8 h-8 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Aviso de Exclusividade e Segurança */}
            <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-neutral-300 space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-300 font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Sigilo Absoluto: Informação Restrita a Este Aparelho</span>
              </div>
              <p className="text-[11px] text-neutral-300 leading-relaxed">
                Somente você, <strong>{adminName}</strong>, através deste dispositivo vinculado, pode visualizar a quantidade e os dados exatos de quantas pessoas reais estão navegando no seu projeto. Outros aparelhos e visitantes não possuem acesso a esta tela.
              </p>
            </div>

            {/* Estatísticas Rápidas */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-2xl bg-black/60 border border-emerald-500/40 space-y-1">
                <span className="text-[10px] text-neutral-400 uppercase">Pessoas Conectadas:</span>
                <p className="text-2xl font-black text-emerald-400 flex items-center gap-2">
                  <span>{realCount}</span>
                  <span className="text-xs font-normal text-neutral-300">ao vivo</span>
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-black/60 border border-neutral-800 space-y-1">
                <span className="text-[10px] text-neutral-400 uppercase">Sessões Monitoradas:</span>
                <p className="text-2xl font-black text-white">{visitors.length}</p>
              </div>

              <div className="p-3 rounded-2xl bg-black/60 border border-neutral-800 space-y-1 col-span-2 sm:col-span-1">
                <span className="text-[10px] text-neutral-400 uppercase">Status do Servidor:</span>
                <p className="text-xs font-bold text-emerald-300 flex items-center gap-1.5 pt-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  ONLINE 100%
                </p>
              </div>
            </div>

            {/* Lista dos Visitantes Conectados ao Vivo */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              <div className="flex items-center justify-between text-xs text-neutral-400 pb-1">
                <span>Dispositivos e Visitantes Ativos Agora:</span>
                <button
                  type="button"
                  onClick={loadAudience}
                  disabled={isRefreshing}
                  className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                  <span>Atualizar</span>
                </button>
              </div>

              {visitors.length === 0 ? (
                <div className="p-6 text-center text-neutral-400 text-xs bg-neutral-900/40 rounded-2xl border border-neutral-800">
                  Nenhum visitante ativo além da sua sessão no momento.
                </div>
              ) : (
                visitors.map((v, idx) => (
                  <div
                    key={v.sessionId || idx}
                    className="p-3 rounded-2xl bg-neutral-900/80 border border-neutral-800 hover:border-emerald-500/50 space-y-1.5 transition-all text-xs"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-1">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-[10px]">
                          #{idx + 1}
                        </span>
                        <span className="font-bold text-white flex items-center gap-1">
                          <Smartphone className="w-3.5 h-3.5 text-neutral-400" />
                          {v.deviceModel || v.deviceType}
                        </span>
                        <span className="px-1.5 py-0.2 rounded bg-neutral-800 text-neutral-300 text-[10px]">
                          {v.deviceType}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-bold">
                        <Clock className="w-3 h-3" />
                        <span>{Math.floor((v.durationSeconds || 0) / 60)}m {(v.durationSeconds || 0) % 60}s online</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-neutral-400 pt-0.5">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-red-400" />
                        <strong className="text-neutral-300">{v.city || 'Macapá'}, {v.state || 'AP'}</strong>
                      </span>
                      <span>
                        IP: <strong className="text-neutral-300">{v.ip}</strong>
                      </span>
                      <span>
                        Página Atual: <strong className="text-cyan-300">{v.currentTab || 'Início'}</strong>
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Rodapé do Modal */}
            <div className="pt-3 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <span className="text-[11px] text-neutral-500">
                Última sincronização: {new Date().toLocaleTimeString('pt-BR')}
              </span>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm('Deseja realmente desvincular este aparelho como seu dispositivo oficial?')) {
                      await RealAudienceTelemetryService.unregisterThisDevice();
                      setIsAuthorized(false);
                      setIsDrawerOpen(false);
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-red-950/60 text-neutral-400 hover:text-red-300 border border-neutral-800 text-[11px] flex items-center gap-1.5 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Desvincular Aparelho</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  className="px-4 py-1.5 rounded-xl bg-emerald-500 text-black font-black text-[11px] hover:bg-emerald-400 transition-colors"
                >
                  Fechar
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
};
