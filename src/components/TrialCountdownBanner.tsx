import React, { useState, useEffect } from 'react';
import {
  Clock,
  KeyRound,
  MessageCircle,
  AlertTriangle,
  Sparkles,
  ExternalLink,
  PlusCircle,
  ShieldCheck
} from 'lucide-react';

interface TrialCountdownBannerProps {
  expiresAt: number;
  onExpire: () => void;
  onOpenPasswordModal: () => void;
  onExtendTrial?: (addedMinutes: number) => void;
  adminPhone?: string;
  adminName?: string;
  trialUsageCount?: number;
}

export const TrialCountdownBanner: React.FC<TrialCountdownBannerProps> = ({
  expiresAt,
  onExpire,
  onOpenPasswordModal,
  onExtendTrial,
  adminPhone = '96981153884',
  adminName = 'Raimundo Netto',
  trialUsageCount = 1,
}) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    return Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
  });

  const [totalInitialDuration] = useState<number>(() => {
    return Math.max(300, Math.floor((expiresAt - Date.now()) / 1000));
  });

  useEffect(() => {
    const updateCountdown = () => {
      const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);

      if (remaining <= 0) {
        onExpire();
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [expiresAt, onExpire]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const isLowTime = secondsLeft <= 60;
  const cleanPhone = adminPhone.replace(/\D/g, '');

  const handleOpenWhatsApp = () => {
    const text = encodeURIComponent(
      `Olá Administrador Raimundo Netto! Estou experimentando o aplicativo no modo de degustação e gostaria de liberar minha senha definitiva de acesso.`
    );
    window.open(`https://wa.me/5596981153884?text=${text}`, '_blank');
  };

  const percentage = Math.max(0, Math.min(100, (secondsLeft / totalInitialDuration) * 100));

  return (
    <div className="sticky top-0 z-50 w-full bg-gradient-to-r from-amber-950 via-neutral-900 to-amber-950 border-b-2 border-amber-500/80 shadow-2xl backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          
          {/* Lado Esquerdo: Identificação & Tempo Restante */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
            <div className="flex items-center gap-2.5">
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-mono font-black text-sm shrink-0 shadow-lg ${
                isLowTime
                  ? 'bg-red-500 text-white animate-bounce shadow-red-500/50'
                  : 'bg-gradient-to-br from-amber-400 to-yellow-500 text-black shadow-amber-500/40'
              }`}>
                <Clock className={`w-5 h-5 ${isLowTime ? 'animate-spin' : ''}`} />
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs sm:text-sm font-black tracking-wider uppercase text-white flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${isLowTime ? 'bg-red-400 animate-ping' : 'bg-amber-400 animate-pulse'}`} />
                    Modo Degustação do App
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                    isLowTime
                      ? 'bg-red-500/30 text-red-200 border-red-500/50'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  }`}>
                    {trialUsageCount >= 2 ? 'ÚLTIMA DEGUSTAÇÃO (2 DE 2)' : `DEGUSTAÇÃO ${trialUsageCount} DE 2`}
                  </span>
                </div>
                <p className="text-[11px] text-neutral-300 hidden sm:block">
                  {trialUsageCount >= 2
                    ? 'Esta é a sua 2ª e última degustação! Ao zerar o tempo, o acesso só será liberado com senha.'
                    : 'Aproveite para mexer e analisar (limite máximo de 2 degustações). Ao terminar, a tela de bloqueio volta.'}
                </p>
              </div>
            </div>

            {/* Contador Digital Mobile */}
            <div className={`md:hidden px-3 py-1.5 rounded-xl font-mono text-lg font-black tracking-widest border ${
              isLowTime
                ? 'bg-red-950 text-red-300 border-red-500 animate-pulse'
                : 'bg-black text-amber-400 border-amber-500/60 shadow-inner'
            }`}>
              {formattedTime}
            </div>
          </div>

          {/* Centro: Cronômetro Digital Desktop & Barra de Progresso */}
          <div className="hidden md:flex flex-col items-center gap-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">Tempo Restante:</span>
              <span className={`px-3.5 py-1 rounded-xl font-mono text-xl font-black tracking-widest border ${
                isLowTime
                  ? 'bg-red-950 text-red-300 border-red-500 animate-pulse'
                  : 'bg-black/90 text-amber-400 border-amber-500/60 shadow-inner'
              }`}>
                {formattedTime}
              </span>
            </div>
            
            {/* Barra de Progresso do Tempo */}
            <div className="w-48 h-1.5 bg-neutral-800 rounded-full overflow-hidden border border-neutral-700">
              <div
                className={`h-full transition-all duration-1000 ${
                  isLowTime ? 'bg-red-500' : 'bg-gradient-to-r from-amber-400 to-yellow-300'
                }`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>

          {/* Lado Direito: Ações */}
          <div className="flex items-center gap-2 w-full md:w-auto justify-end">
            {onExtendTrial && secondsLeft < 300 && (
              <button
                type="button"
                onClick={() => onExtendTrial(5)}
                className="px-2.5 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-amber-300 border border-amber-500/40 text-[11px] font-bold rounded-xl flex items-center gap-1 transition-all active:scale-95"
                title="Estender teste para mais 5 minutos (até 10 minutos)"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>+5 Min</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenPasswordModal}
              className="flex-1 sm:flex-initial px-3 sm:px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 active:scale-95 text-black font-black text-xs rounded-xl shadow-lg shadow-emerald-950/40 flex items-center justify-center gap-1.5 transition-all"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Digitar Senha Definitiva</span>
            </button>

            <button
              type="button"
              onClick={handleOpenWhatsApp}
              className="flex-1 sm:flex-initial px-3 sm:px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 active:scale-95 text-white font-black text-xs rounded-xl shadow-lg flex items-center justify-center gap-1.5 transition-all"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Pedir Senha no Zap</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
