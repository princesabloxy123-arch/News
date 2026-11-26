import React, { useState, useEffect } from 'react';
import {
  Play,
  Lock,
  Crown,
  Sparkles,
  ExternalLink,
  Volume2,
  VolumeX,
  ShieldCheck,
  Film,
  Activity,
  Tv,
  ChevronLeft,
  ChevronRight,
  Eye
} from 'lucide-react';
import { VideoItem } from '../types';
import { getYouTubeId } from '../utils/video';

interface HeroBannerProps {
  movies: VideoItem[];
  isUserVip: boolean;
  onWatchTrailer: (movie: VideoItem) => void;
  onWatchFull: (movie: VideoItem) => void;
  onOpenVipModal: () => void;
  onNavigateToLotofacil: () => void;
  portalUrl: string;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  movies,
  isUserVip,
  onWatchTrailer,
  onWatchFull,
  onOpenVipModal,
  onNavigateToLotofacil,
  portalUrl,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [visualizerActive, setVisualizerActive] = useState(true);

  const featuredList =
    movies.filter((m) => m.featured).length > 0
      ? movies.filter((m) => m.featured)
      : movies.slice(0, 5);

  const activeMovie = featuredList[currentIndex] || movies[0];

  // Auto-pass / cycle background trailers every 25 seconds for smooth visualizer experience
  useEffect(() => {
    if (featuredList.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredList.length);
    }, 25000);
    return () => clearInterval(interval);
  }, [featuredList.length]);

  if (!activeMovie) return null;

  const ytId = getYouTubeId(activeMovie.trailerUrl);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % featuredList.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + featuredList.length) % featuredList.length);
  };

  return (
    <div className="relative w-full min-h-[560px] sm:min-h-[620px] lg:min-h-[680px] flex items-end overflow-hidden rounded-3xl bg-neutral-950 border border-amber-500/30 shadow-2xl group">
      
      {/* BACKGROUND VIDEO TRAILER / VISUALIZER */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {ytId ? (
          <iframe
            key={`${ytId}-${isMuted}`}
            src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&mute=${isMuted ? '1' : '0'}&controls=0&showinfo=0&rel=0&loop=1&playlist=${ytId}&modestbranding=1&enablejsapi=1&cc_load_policy=1&cc_lang_pref=pt&hl=pt-BR`}
            title="Trailer Visualizer Background"
            className="w-full h-full scale-135 sm:scale-125 object-cover opacity-90 sm:opacity-95 filter brightness-115 contrast-105 saturate-110 pointer-events-none transition-all duration-700"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
        ) : (
          <img
            src={activeMovie.posterUrl}
            alt={activeMovie.title}
            className="w-full h-full object-cover opacity-90 filter brightness-105 contrast-105 scale-105 transition-all duration-700"
          />
        )}

        {/* EFEITO PASSANDO: Light Leak Flare que passa pelo vídeo de fundo */}
        {visualizerActive && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-0 bottom-0 w-48 bg-gradient-to-r from-transparent via-amber-300/25 to-transparent blur-2xl animate-light-leak pointer-events-none" />
            <div className="absolute top-0 bottom-0 w-32 bg-gradient-to-r from-transparent via-emerald-300/20 to-transparent blur-3xl animate-light-leak pointer-events-none delay-1000" />
          </div>
        )}

        {/* Suave ambient gradient mais claro para o vídeo brilhar com nitidez */}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/60 via-neutral-950/20 to-transparent pointer-events-none" />
      </div>

      {/* TOP BAR OVERLAY: BEM-VINDO & VISUALIZADOR CONTROLS */}
      <div className="absolute top-5 left-5 right-5 z-20 flex items-center justify-between gap-3 flex-wrap pointer-events-auto">
        
        {/* Welcome Pill with live pulsing badge */}
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 via-yellow-500/20 to-emerald-500/20 border border-amber-500/40 text-amber-300 text-xs font-black tracking-wide uppercase backdrop-blur-md shadow-lg shadow-black/40">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>BEM-VINDO AO PORTAL NEWS AP • VISUALIZADOR CINE VIP</span>
          </div>

          <a
            href={portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 hover:bg-black/80 border border-neutral-700 text-neutral-300 hover:text-white text-xs font-medium backdrop-blur-md transition-colors"
          >
            <span>portalnews-ap.com.br</span>
            <ExternalLink className="w-3 h-3 text-amber-400" />
          </a>
        </div>

        {/* Visualizer controls: Sound & Visualizer Toggle */}
        <div className="flex items-center gap-2">
          {/* Visualizer audio equalizer bars */}
          {visualizerActive && (
            <div
              className="flex items-end gap-1 px-3 py-2 rounded-2xl bg-black/60 border border-amber-500/30 backdrop-blur-md cursor-pointer hover:bg-black/80 transition-all"
              onClick={() => setIsMuted(!isMuted)}
              title={isMuted ? 'Clique para ouvir o som do trailer' : 'Clique para silenciar'}
            >
              <div className="w-1 bg-amber-400 rounded-full sound-bar-1" />
              <div className="w-1 bg-amber-300 rounded-full sound-bar-2" />
              <div className="w-1 bg-yellow-400 rounded-full sound-bar-3" />
              <div className="w-1 bg-emerald-400 rounded-full sound-bar-4" />
              <div className="w-1 bg-amber-400 rounded-full sound-bar-5" />
              <div className="w-1 bg-yellow-300 rounded-full sound-bar-6" />
              <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider ml-1 hidden sm:inline">
                {isMuted ? 'Sem Som' : 'Som Ligado'}
              </span>
            </div>
          )}

          {/* Sound Toggle Button */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`p-2.5 rounded-full backdrop-blur-md border transition-all ${
              !isMuted
                ? 'bg-amber-500 text-black border-amber-400 shadow-lg shadow-amber-500/30 scale-105'
                : 'bg-black/60 text-neutral-300 border-neutral-700 hover:text-white hover:bg-black/80'
            }`}
            title={isMuted ? 'Ativar som do trailer de fundo' : 'Silenciar trailer de fundo'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Next / Prev Trailer Switchers */}
          <div className="hidden sm:flex items-center bg-black/60 border border-neutral-700/80 rounded-full p-1 backdrop-blur-md">
            <button
              onClick={handlePrev}
              className="p-1.5 rounded-full hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
              title="Trailer Anterior"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono text-neutral-300 px-2">
              {currentIndex + 1} / {featuredList.length}
            </span>
            <button
              onClick={handleNext}
              className="p-1.5 rounded-full hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
              title="Próximo Trailer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

      {/* HERO CONTENT: WELCOME INFO & MOVIE DETAILS */}
      <div className="relative z-10 w-full m-3 sm:m-6 lg:m-8 p-5 sm:p-7 space-y-4 max-w-2xl bg-neutral-950/60 backdrop-blur-md rounded-3xl border border-white/10 shadow-2xl">
        
        {/* Welcome Greeting Banner */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-semibold backdrop-blur-sm">
          <Activity className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <span>Visualizador em Reprodução Contínua • Trailer Oficial</span>
        </div>

        {/* Movie Tags */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {activeMovie.isVipOnly ? (
            <span className="px-3 py-1 rounded-full bg-amber-500 text-black font-extrabold flex items-center gap-1 shadow-md shadow-amber-500/20">
              <Crown className="w-3.5 h-3.5 fill-current" />
              SALA VIP EXCLUSIVA
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold">
              SESSÃO ABERTA (GRÁTIS)
            </span>
          )}

          <span className="px-2.5 py-0.5 rounded bg-neutral-800/80 border border-neutral-700 text-neutral-300 font-medium">
            {activeMovie.category}
          </span>
          <span className="text-neutral-400">{activeMovie.year}</span>
          <span className="text-neutral-500">•</span>
          <span className="text-neutral-400">{activeMovie.duration}</span>
          <span className="text-neutral-500">•</span>
          <span className="px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300 text-[11px] font-bold">
            {activeMovie.rating}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
            🇧🇷 Legendas & Tradutor PT-BR
          </span>
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight drop-shadow-md">
          {activeMovie.title}
        </h1>

        {/* Description */}
        <p className="text-neutral-300 text-sm sm:text-base leading-relaxed line-clamp-3 sm:line-clamp-4 max-w-2xl drop-shadow">
          {activeMovie.description}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          {/* Watch Trailer Button */}
          <button
            onClick={() => onWatchTrailer(activeMovie)}
            className="px-5 py-3 rounded-2xl bg-white hover:bg-neutral-200 text-black font-extrabold text-sm flex items-center gap-2 transition-all hover:scale-102 shadow-lg"
          >
            <Play className="w-4 h-4 fill-current" />
            Assistir Trailer em Tela Cheia
          </button>

          {/* Full Movie (VIP Check) */}
          <button
            onClick={() => onWatchFull(activeMovie)}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-extrabold text-sm flex items-center gap-2 transition-all hover:scale-102 shadow-xl shadow-amber-950/40"
          >
            {isUserVip || !activeMovie.isVipOnly ? (
              <>
                <ShieldCheck className="w-4 h-4" />
                Assistir Filme Completo
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                Liberar Filme na Sala VIP
              </>
            )}
          </button>

          {/* Lotofacil quick shortcut */}
          <button
            onClick={onNavigateToLotofacil}
            className="px-4 py-3 rounded-2xl bg-emerald-950/70 hover:bg-emerald-900/80 border border-emerald-500/30 text-emerald-300 font-bold text-xs sm:text-sm flex items-center gap-2 transition-all"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            Gerador Lotofácil VIP
          </button>
        </div>

        {/* Carousel indicators with miniature titles */}
        {featuredList.length > 1 && (
          <div className="flex items-center gap-2 pt-4">
            {featuredList.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => setCurrentIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  currentIndex === idx
                    ? 'w-10 bg-amber-400 shadow-md shadow-amber-400/50'
                    : 'w-2 bg-neutral-700 hover:bg-neutral-500'
                }`}
                title={item.title}
              />
            ))}
            <span className="text-[11px] text-neutral-400 ml-2 hidden sm:inline">
              Passando automaticamente como visualizador
            </span>
          </div>
        )}

      </div>

      {/* BOTTOM VISUALIZER WAVE STRIP */}
      {visualizerActive && (
        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 via-emerald-400 to-yellow-400 opacity-60 pointer-events-none" />
      )}

    </div>
  );
};
