import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Radio,
  Eye,
  LogOut,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { RealAudienceTelemetryService } from '../services/realAudienceTelemetryService';

interface AdminDeviceRegistrationCardProps {
  adminName?: string;
  onDeviceRegistered?: () => void;
}

export const AdminDeviceRegistrationCard: React.FC<AdminDeviceRegistrationCardProps> = ({
  adminName = 'Raimundo Netto',
  onDeviceRegistered,
}) => {
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const [deviceName, setDeviceName] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Form registration state
  const [showForm, setShowForm] = useState<boolean>(false);
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [customDeviceName, setCustomDeviceName] = useState<string>(() => {
    const d = RealAudienceTelemetryService.getDeviceDetails();
    return `${d.deviceType} (${d.deviceModel})`;
  });
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const checkStatus = async () => {
    setIsLoading(true);
    const status = await RealAudienceTelemetryService.checkDeviceAuthorization();
    setIsAuthorized(status.isAuthorized);
    setDeviceName(status.deviceName);
    setIsLoading(false);
  };

  useEffect(() => {
    checkStatus();

    const handleSync = () => {
      checkStatus();
    };

    window.addEventListener('pn_admin_device_registered_changed', handleSync);
    return () => window.removeEventListener('pn_admin_device_registered_changed', handleSync);
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim()) {
      setStatusMessage({ type: 'error', text: 'Informe a senha de administrador.' });
      return;
    }

    setIsSubmitting(true);
    setStatusMessage(null);

    const result = await RealAudienceTelemetryService.registerThisDevice(passwordInput.trim(), customDeviceName.trim());
    setIsSubmitting(false);

    if (result.success) {
      setIsAuthorized(true);
      setDeviceName(result.deviceName || customDeviceName);
      setStatusMessage({
        type: 'success',
        text: '✓ Sucesso! Este aparelho foi registrado como seu Dispositivo Oficial. O Visualizador Real de Audiência está liberado exclusivamente aqui!',
      });
      setShowForm(false);
      setPasswordInput('');

      confetti({
        particleCount: 80,
        spread: 80,
        origin: { y: 0.6 },
      });

      if (onDeviceRegistered) onDeviceRegistered();
    } else {
      setStatusMessage({ type: 'error', text: result.message });
    }
  };

  const handleUnregister = async () => {
    if (confirm('Deseja realmente desvincular este aparelho? O Visualizador Real de Audiência ficará oculto até que você o registre novamente.')) {
      await RealAudienceTelemetryService.unregisterThisDevice();
      setIsAuthorized(false);
      setDeviceName('');
      setStatusMessage({ type: 'success', text: 'Aparelho desvinculado com sucesso.' });
    }
  };

  if (isLoading) {
    return (
      <div className="p-4 rounded-3xl bg-neutral-900/60 border border-neutral-800 text-xs text-neutral-400 font-mono">
        Verificando permissões deste aparelho...
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-neutral-900 via-neutral-950 to-emerald-950/40 border-2 border-emerald-500/60 shadow-xl space-y-4 font-mono">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-neutral-800 pb-3">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${
            isAuthorized ? 'bg-emerald-500/20 text-emerald-400' : 'bg-neutral-800 text-neutral-400'
          }`}>
            <Smartphone className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-black text-white">
                Dispositivo Oficial de Raimundo Netto
              </h3>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                isAuthorized
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              }`}>
                {isAuthorized ? '✓ APARELHO REGISTRADO' : 'NÃO VINCULADO'}
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              Visualizador verdadeiro de quantas pessoas estão no projeto (restrito ao seu aparelho)
            </p>
          </div>
        </div>

        {isAuthorized && (
          <button
            type="button"
            onClick={handleUnregister}
            className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-red-950/60 text-neutral-400 hover:text-red-300 border border-neutral-800 text-[11px] flex items-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Desvincular</span>
          </button>
        )}
      </div>

      {statusMessage && (
        <div className={`p-3 rounded-2xl text-xs font-bold leading-relaxed border ${
          statusMessage.type === 'success'
            ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/80'
            : 'bg-red-950/80 text-red-300 border-red-500/80'
        }`}>
          {statusMessage.text}
        </div>
      )}

      {isAuthorized ? (
        <div className="p-4 rounded-2xl bg-black/60 border border-emerald-500/40 space-y-2 text-xs">
          <div className="flex items-center gap-2 text-emerald-300 font-bold">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>Este aparelho está autorizado como seu Dispositivo Oficial!</span>
          </div>
          <p className="text-[11px] text-neutral-300 leading-relaxed">
            O botão flutuante <strong>"AUDIÊNCIA REAL"</strong> está ativo exclusivamente na tela deste seu celular/computador. Nenhum outro visitante ou outro dispositivo consegue visualizar essa informação.
          </p>
          <div className="pt-1 text-[11px] text-neutral-400">
            Aparelho vinculado: <strong className="text-white">{deviceName}</strong>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-neutral-300 leading-relaxed">
            Deseja que este celular ou computador seja o seu <strong>aparelho oficial</strong> para ver quantas pessoas reais estão navegando no seu projeto? Registre-o abaixo para liberar o visualizador exclusivamente para você.
          </p>

          {!showForm ? (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="w-full sm:w-auto px-5 py-3 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 active:scale-95 text-black font-black text-xs sm:text-sm rounded-2xl shadow-xl shadow-emerald-950/40 flex items-center justify-center gap-2 transition-all"
            >
              <Smartphone className="w-4 h-4" />
              <span>Registrar Este Aparelho Agora</span>
            </button>
          ) : (
            <form onSubmit={handleRegister} className="p-4 rounded-2xl bg-black/70 border border-emerald-500/50 space-y-3 animate-in fade-in text-xs">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-neutral-300 block">
                  Identificação do Aparelho:
                </label>
                <input
                  type="text"
                  value={customDeviceName}
                  onChange={(e) => setCustomDeviceName(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 focus:border-emerald-400 rounded-xl text-white outline-none"
                  placeholder="Ex: Meu Celular Samsung / Meu iPhone"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-neutral-300 block flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Senha de Administrador (Raimundo Netto):</span>
                </label>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Digite sua senha de administrador..."
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 focus:border-emerald-400 rounded-xl text-white outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-black font-black text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isSubmitting ? 'Vinculando...' : 'Confirmar & Registrar Aparelho'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-bold rounded-xl"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
