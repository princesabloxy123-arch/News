import React, { useState } from 'react';
import {
  Bot,
  Rocket,
  Crown,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Zap,
  TrendingUp,
  ExternalLink,
  ShieldCheck,
  X,
  Play
} from 'lucide-react';
import robotMascotImg from '../assets/images/ai_robot_mascot_1792767955303.jpg';
import { Animated3DRobotIcon } from './Animated3DRobotIcon';
import { AppTabType } from './Navbar';
import { useFlashSale } from '../hooks/useFlashSale';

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
  const flashSale = useFlashSale();

  if (isDismissed) {
    return (
      <button
        onClick={() => setIsDismissed(false)}
        className="fixed bottom-4 right-4 z-50 p-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-black shadow-2xl transition-transform hover:scale-110 flex items-center gap-1.5 text-xs font-black"
        title="Restaurar Robô IA Flutuante"
      >
        <Animated3DRobotIcon size={26} showHoloRing={false} />
        <span>Robô 3D</span>
      </button>
    );
  }

  return (
    <aside aria-label="Central Flutuante de Robôs IA" className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end pointer-events-none select-none">
      
      {/* EXPANDED ROBOT HUD OVERLAY */}
      {isExpanded ? (
        <div className="pointer-events-auto w-[330px] sm:w-[380px] bg-neutral-950/95 backdrop-blur-xl border-2 border-amber-500/70 rounded-3xl shadow-[0_0_50px_rgba(245,158,11,0.35)] overflow-hidden transition-all animate-in slide-in-from-bottom-4 duration-300">
          
          {/* Header with Robot Mascot & Close / Minimize */}
          <div className="relative bg-gradient-to-r from-amber-950/80 via-neutral-900/90 to-cyan-950/80 p-4 border-b border-amber-500/30">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                
                {/* AI ROBOT MASCOT WITH CONTINUOUS FLOATING BREATHING ZOOM */}
                <div className="relative">
                  <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-cyan-400 opacity-80 blur-sm animate-pulse" />
                  <div className="relative w-14 h-14 rounded-2xl overflow-hidden border-2 border-amber-400 shadow-xl bg-neutral-950 flex items-center justify-center">
                    <Animated3DRobotIcon
                      size={54}
                      isSpeaking={true}
                      showHoloRing={true}
                    />
                  </div>
                  {/* Glowing Radar Online Pulse */}
                  <span className="absolute -top-1 -right-1 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-neutral-950"></span>
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded bg-amber-500 text-black text-[9px] font-black uppercase tracking-wider">
                      IA ONLINE
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[9px] font-mono border border-cyan-500/30">
                      v2.5 TURBO
                    </span>
                  </div>
                  <h3 className="text-sm font-black text-white leading-tight mt-0.5 flex items-center gap-1">
                    CENTRAL DE ROBÔS IA
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
                  </h3>
                  <p className="text-[10px] text-neutral-300 font-medium">
                    Automação • Loteria Caixa • Tráfego 10k
                  </p>
                </div>
              </div>

              {/* Minimize & Dismiss */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => setIsExpanded(false)}
                  className="p-1.5 rounded-lg bg-neutral-900/80 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
                  title="Minimizar para Mascote Flutuante"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsDismissed(true)}
                  className="p-1.5 rounded-lg bg-neutral-900/80 hover:bg-red-950/80 text-neutral-400 hover:text-red-400 transition-colors"
                  title="Ocultar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Futuristic Sound / Energy Bars */}
            <div className="flex items-center gap-1 mt-2.5 pt-2 border-t border-neutral-800/60">
              <span className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wider mr-1">
                Frequência IA:
              </span>
              <div className="flex items-end gap-1 h-3">
                <span className="w-1 bg-amber-400 rounded-full sound-bar-1" />
                <span className="w-1 bg-yellow-400 rounded-full sound-bar-2" />
                <span className="w-1 bg-cyan-400 rounded-full sound-bar-3" />
                <span className="w-1 bg-amber-400 rounded-full sound-bar-4" />
                <span className="w-1 bg-emerald-400 rounded-full sound-bar-5" />
                <span className="w-1 bg-cyan-400 rounded-full sound-bar-6" />
                <span className="w-1 bg-yellow-400 rounded-full sound-bar-7" />
                <span className="w-1 bg-amber-400 rounded-full sound-bar-8" />
              </div>
              <span className="text-[10px] font-mono text-emerald-400 ml-auto flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> 100% OPERACIONAL
              </span>
            </div>
          </div>

          {/* Quick Action Navigation Buttons */}
          <div className="p-3.5 space-y-2.5">
            
            {/* BUTTON 1: ROBÔ LOTERIA CAIXA IA */}
            <button
              onClick={() => onNavigateTab('caixaRobot')}
              className={`w-full p-2.5 rounded-2xl flex items-center justify-between text-left transition-all border group ${
                currentTab === 'caixaRobot'
                  ? 'bg-gradient-to-r from-amber-500/25 to-yellow-500/10 border-amber-400 shadow-md ring-1 ring-amber-400'
                  : 'bg-neutral-900 hover:bg-neutral-850 border-neutral-800 hover:border-amber-500/50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-black flex items-center justify-center font-black group-hover:scale-110 transition-transform">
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
                    Análise dos últimos 10 concursos + 100% probabilidade
                  </p>
                </div>
              </div>
              <span className="text-amber-400 font-black text-xs group-hover:translate-x-1 transition-transform">
                →
              </span>
            </button>

            {/* BUTTON 2: ROBÔ TRÁFEGO EM MASSA 10K */}
            <button
              onClick={() => onNavigateTab('trafficRobot')}
              className={`w-full p-2.5 rounded-2xl flex items-center justify-between text-left transition-all border group ${
                currentTab === 'trafficRobot'
                  ? 'bg-gradient-to-r from-cyan-500/25 to-blue-500/10 border-cyan-400 shadow-md ring-1 ring-cyan-400'
                  : 'bg-neutral-900 hover:bg-neutral-850 border-neutral-800 hover:border-cyan-500/50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white flex items-center justify-center font-black group-hover:scale-110 transition-transform">
                  <Rocket className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black text-white group-hover:text-cyan-400 transition-colors">
                      Robô Tráfego em Massa
                    </span>
                    <span className="px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 text-[9px] font-bold border border-cyan-500/30">
                      10.000 / 30m
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-400">
                    Disparo de link de produto/perfil multi-plataformas
                  </p>
                </div>
              </div>
              <span className="text-cyan-400 font-black text-xs group-hover:translate-x-1 transition-transform">
                →
              </span>
            </button>

            {/* BUTTON 3: ROBÔ TRADER IA PRO (5 VELAS, M1, IQ OPTION & CRIPTO) */}
            <button
              onClick={() => onNavigateTab('tradingRobot')}
              className={`w-full p-2.5 rounded-2xl flex items-center justify-between text-left transition-all border group ${
                currentTab === 'tradingRobot'
                  ? 'bg-gradient-to-r from-emerald-500/25 to-green-500/10 border-emerald-400 shadow-md ring-1 ring-emerald-400'
                  : 'bg-neutral-900 hover:bg-neutral-850 border-neutral-800 hover:border-emerald-500/50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-green-400 text-black flex items-center justify-center font-black group-hover:scale-110 transition-transform">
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

            {/* BUTTON 4: DEMONSTRAÇÃO EM VÍDEO DOS ROBÔS */}
            {onOpenVideoDemo && (
              <button
                onClick={onOpenVideoDemo}
                className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-extrabold text-[11px] flex items-center justify-center gap-1.5 shadow-md shadow-red-950/40 transition-transform hover:scale-102"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Assistir Vídeos de Demonstração dos 3 Robôs</span>
              </button>
            )}

            {/* ⚡ 20-MINUTE FLASH PROMO TICKER */}
            <div className="p-2.5 rounded-xl bg-gradient-to-r from-red-950/70 via-neutral-900 to-amber-950/70 border border-amber-500/40 flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                <span className="font-extrabold text-amber-300">Promoção 20 Minutos:</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono">
                <span className="line-through text-neutral-500 text-[10px]">R$ 100</span>
                <span className="font-black text-emerald-400">{flashSale.formatCurrency(flashSale.currentPrice)}</span>
                <span className="px-1.5 py-0.5 rounded bg-black/60 text-amber-400 font-bold text-[10px] border border-amber-500/30">
                  {flashSale.formattedTime}
                </span>
              </div>
            </div>

            {/* BUTTON 3: COMMERCIAL PACKAGES TRIGGER (R$ 100 BASE / FLASH R$ 70..100) */}
            <button
              onClick={onOpenPackages}
              className="w-full py-2.5 px-3 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-black font-extrabold text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-transform hover:scale-[1.02]"
            >
              <Crown className="w-4 h-4" />
              <span>Desbloquear Pacote VIP ({flashSale.formatCurrency(flashSale.currentPrice)})</span>
            </button>
          </div>

          {/* Bottom Micro Footer */}
          <div className="px-4 py-2 bg-neutral-900/90 border-t border-neutral-800 flex items-center justify-between text-[10px] text-neutral-400">
            <span className="flex items-center gap-1">
              Chave PIX: <strong className="text-amber-300 font-mono">{pixKey}</strong>
            </span>
            <span className="text-emerald-400 font-semibold">Liberado via Senha</span>
          </div>

        </div>
      ) : (
        /* MINIMIZED FLOATING ROBOT MASCOT TRIGGER (CONTINUOUS BREATHING ZOOM) */
        <div className="pointer-events-auto flex items-center gap-2 group">
          
          {/* Tooltip callout banner floating in front */}
          <div
            onClick={() => setIsExpanded(true)}
            className="cursor-pointer hidden sm:flex items-center gap-2 py-2 px-3.5 rounded-2xl bg-neutral-950/90 backdrop-blur-md border border-amber-500/50 shadow-2xl text-xs font-bold text-white group-hover:scale-105 transition-all animate-btn-zoom-pulse"
          >
            <span className="flex h-2 w-2 rounded-full bg-red-500 animate-ping" />
            <span>⚡ 20m Flash: <strong className="text-amber-400">{flashSale.formatCurrency(flashSale.currentPrice)}</strong></span>
            <span className="text-neutral-400 font-mono">({flashSale.formattedTime})</span>
          </div>

          {/* Pulsing Robot Mascot Orb */}
          <button
            onClick={() => setIsExpanded(true)}
            className="relative p-1 rounded-3xl bg-gradient-to-tr from-amber-500 via-yellow-400 to-cyan-400 shadow-[0_0_35px_rgba(245,158,11,0.6)] hover:scale-110 active:scale-95 transition-all cursor-pointer"
            title="Abrir Central de Robôs IA"
          >
            <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-[22px] overflow-hidden bg-neutral-950 border-2 border-neutral-900">
              <img
                src={robotMascotImg}
                alt="Robô IA Mascote"
                className="w-full h-full object-cover animate-robot-zoom"
              />
            </div>

            {/* Glowing online ping */}
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-neutral-950"></span>
            </span>

            {/* Floating Tag */}
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-black/95 text-amber-400 border border-amber-500/60 text-[9px] font-black uppercase tracking-wider whitespace-nowrap shadow-md">
              ROBÔ IA
            </span>
          </button>

        </div>
      )}

    </aside>
  );
};
