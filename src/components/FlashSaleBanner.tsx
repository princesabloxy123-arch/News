import React, { useState, useEffect } from 'react';
import { Flame, Clock, Sparkles, Users, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

interface FlashSaleBannerProps {
  onlineCount: number;
  onOpenPackages: () => void;
  pixKey: string;
}

export const FlashSaleBanner: React.FC<FlashSaleBannerProps> = ({
  onlineCount,
  onOpenPackages,
  pixKey,
}) => {
  // 15-minute countdown for dynamic urgency
  const [secondsLeft, setSecondsLeft] = useState(874);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 899));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const timerFormatted = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  return (
    <div className="w-full bg-gradient-to-r from-red-950 via-amber-950 to-neutral-950 border-y sm:border sm:rounded-2xl border-amber-500/40 p-3 sm:p-4 shadow-xl relative overflow-hidden">
      {/* Background glow animation */}
      <div className="absolute top-0 right-0 w-96 h-full bg-amber-500/10 blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left">
        
        {/* Left: Urgency Badges & Info */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-red-600 text-white font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 animate-pulse shadow-md">
              <Zap className="w-3.5 h-3.5 fill-current" />
              VALOR RELÂMPAGO
            </span>

            {/* Public Live Online Viewer Counter (50 a 100 pessoas online) */}
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold flex items-center gap-1.5 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <Users className="w-3.5 h-3.5 text-emerald-400" />
              <span>{onlineCount} Pessoas Online no App</span>
            </span>
          </div>

          <div className="text-xs sm:text-sm text-neutral-200">
            Pacotes de <strong>10 Filmes Completos + Robôs IA</strong> de <span className="line-through text-neutral-400">R$ 120,00</span> por apenas <strong className="text-amber-400 text-sm sm:text-base">R$ 60,00 a R$ 100,00</strong>!
          </div>
        </div>

        {/* Right: Countdown & CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5 bg-black/60 px-3 py-1.5 rounded-xl border border-amber-500/30 text-amber-300 font-mono text-xs font-bold">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Expira em: <strong className="text-white text-sm">{timerFormatted}</strong></span>
          </div>

          <button
            onClick={onOpenPackages}
            className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 text-black font-black text-xs rounded-xl shadow-lg transition-transform hover:scale-105 active:scale-95 flex items-center gap-1.5"
          >
            <span>Ver Pacotes de R$ 60</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </div>
  );
};
