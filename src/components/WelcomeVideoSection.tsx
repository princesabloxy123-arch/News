import React from 'react';
import { Film, ShieldCheck, Crown, Settings } from 'lucide-react';
import { getEmbedUrl, isDirectVideoUrl } from '../utils/video';

interface WelcomeVideoSectionProps {
  videoUrl: string;
  title: string;
  description: string;
  pixKey: string;
  onOpenVipModal: () => void;
  onOpenAdmin: () => void;
  posterUrl?: string;
}

export const WelcomeVideoSection: React.FC<WelcomeVideoSectionProps> = ({
  videoUrl,
  title,
  description,
  pixKey,
  onOpenVipModal,
  onOpenAdmin,
}) => {
  const effectiveUrl = videoUrl || 'https://www.youtube.com/watch?v=21X5lGlDOfg';
  const isDirectVideo = isDirectVideoUrl(effectiveUrl);
  const embedUrl = !isDirectVideo ? getEmbedUrl(effectiveUrl, false) : '';

  return (
    <section className="relative w-full max-w-4xl mx-auto rounded-3xl overflow-hidden bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 border border-amber-500/40 p-5 sm:p-7 shadow-2xl">
      
      {/* Glow effect */}
      <div className="absolute -top-20 -left-20 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        
        {/* Left Column: Information & Actions (5 cols) */}
        <div className="md:col-span-5 space-y-3.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[11px] font-black tracking-wide uppercase">
            <Film className="w-3.5 h-3.5 text-amber-400" />
            VÍDEO DO PROPRIETÁRIO • TAMANHO MÉDIO
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-tight">
            {title || 'Mensagem do Dono • Portal News AP'}
          </h2>

          <p className="text-neutral-300 text-xs sm:text-sm leading-relaxed">
            {description ||
              'Assista à mensagem do proprietário sobre os novos robôs inteligentes, catálogo completo de filmes em HD e o gerador de probabilidades da Lotofácil.'}
          </p>

          {/* Quick checklist points */}
          <div className="space-y-1.5 py-1 text-xs text-neutral-300">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Chave PIX: <strong className="text-amber-400 font-mono">{pixKey}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>WhatsApp Suporte: <strong className="text-emerald-400 font-mono">(96) 98115-3517</strong></span>
            </div>
          </div>

          {/* Call to actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              onClick={onOpenVipModal}
              className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-extrabold text-xs rounded-xl shadow-lg transition-transform hover:scale-102 flex items-center gap-1.5"
            >
              <Crown className="w-4 h-4" />
              Entrar na Sala VIP
            </button>

            <button
              onClick={onOpenAdmin}
              className="px-3.5 py-2.5 bg-neutral-800/80 hover:bg-neutral-800 text-neutral-300 hover:text-white text-xs font-medium rounded-xl border border-neutral-700 transition-colors flex items-center gap-1"
              title="Trocar ou fazer upload deste vídeo no Painel do Dono"
            >
              <Settings className="w-3.5 h-3.5 text-amber-400" />
              Alterar Vídeo
            </button>
          </div>
        </div>

        {/* Right Column: Medium Size High Quality Direct Video Player (7 cols) - Sem imagem de capa prévia */}
        <div className="md:col-span-7">
          <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-neutral-800 shadow-2xl max-w-lg mx-auto">
            {isDirectVideo ? (
              <video
                src={effectiveUrl}
                controls
                playsInline
                preload="auto"
                className="w-full h-full object-contain bg-black"
              />
            ) : (
              <iframe
                src={embedUrl}
                title="Vídeo do Proprietário Portal News AP"
                className="w-full h-full border-0 bg-black"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )}
          </div>
        </div>

      </div>
    </section>
  );
};
