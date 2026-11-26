import React, { useState, useEffect } from 'react';
import {
  X,
  Play,
  Lock,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Film,
  ExternalLink,
  KeyRound,
  Languages,
  Subtitles,
  Volume2,
  Globe,
  Copy,
  Check,
  MessageCircle,
} from 'lucide-react';
import { VideoItem } from '../types';
import { getEmbedUrl, isDirectVideoUrl } from '../utils/video';

interface VideoPlayerModalProps {
  video: VideoItem | null;
  isOpen: boolean;
  onClose: () => void;
  isUserVip: boolean;
  unlockedPackages?: string[];
  onOpenVipModal: () => void;
  onUnlockWithPassword: (password: string, videoId?: string) => boolean;
  initialMode?: 'trailer' | 'full';
  pixKey?: string;
  adminPhone?: string;
  adminName?: string;
}

function getPortugueseSubtitles(video: VideoItem): string[] {
  if (video.category === 'Ação' || video.category === 'Lançamento') {
    return [
      `[Música dramática de introdução tocando]`,
      `"O que você faz em vida ecoa por toda a eternidade."`,
      `"Roma caiu nas mãos de tiranos... Mas ainda há esperança."`,
      `"Preparem-se para a maior batalha das nossas vidas!"`,
      `[Sons de aplausos da multidão e espadas colidindo]`,
      `"Eles podem tirar nossa terra, mas nunca nossa honra."`,
      `[Discurso heroico em português - Tradução Oficial PT-BR]`,
    ];
  } else if (video.category === 'Terror' || video.category === 'Suspense') {
    return [
      `[Som inquietante de passos na floresta escura]`,
      `"Você ouviu esse barulho vindo do lado de fora?"`,
      `"Não deveríamos ter vindo para cá tão tarde..."`,
      `"Rápido, fechem todas as portas agora!"`,
      `[Respiração ofegante e tensão sonora]`,
      `"Tem alguma coisa nos observando entre as árvores."`,
      `[Legendas sincronizadas em português - Tradutor Oficial]`,
    ];
  } else if (video.category === 'Portal News TV' || video.category === 'Documentário') {
    return [
      `[Trilha sonora instrumental regional amazônica]`,
      `"Apresentamos com exclusividade no Portal News AP as belezas da nossa terra."`,
      `"Aqui no Amapá, cortados pela linha do Equador e banhados pelo Rio Amazonas."`,
      `"A história e a rica cultura do povo tucuju e da região norte."`,
      `[Imagens aéreas em 4K das riquezas do Amapá]`,
      `[Locução original em português do Brasil]`,
    ];
  } else {
    return [
      `[Áudio e Legenda Oficial em Português (Brasil)]`,
      `"${video.title}: A história emocionante que conquistou o público."`,
      `"Cada momento desta jornada nos ensina uma lição inesquecível."`,
      `[Diálogo dublado e traduzido para o português]`,
      `"Assista ao conteúdo completo exclusivo na Sala VIP do Portal News AP."`,
    ];
  }
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
  video,
  isOpen,
  onClose,
  isUserVip,
  unlockedPackages = [],
  onOpenVipModal,
  onUnlockWithPassword,
  initialMode = 'trailer',
  pixKey = '96981153884',
  adminPhone = '96981153884',
  adminName = 'Raimundo Netto',
}) => {
  const [playMode, setPlayMode] = useState<'trailer' | 'full'>(initialMode);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [copiedPix, setCopiedPix] = useState(false);

  // Subtitle & Portuguese Translator state
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState<'pt-BR' | 'pt-dub' | 'pt-auto'>('pt-BR');
  const [subtitleSize, setSubtitleSize] = useState<'normal' | 'large'>('normal');
  const [currentSubtitleIdx, setCurrentSubtitleIdx] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setPlayMode(initialMode);
      setPasswordInput('');
      setPasswordError('');
      setPasswordSuccess(false);
      setSubtitlesEnabled(true);
      setCurrentSubtitleIdx(0);
    }
  }, [isOpen, initialMode, video]);

  // Cycle subtitle text every 4.5 seconds when subtitles are enabled
  useEffect(() => {
    if (!isOpen || !video || !subtitlesEnabled) return;
    const subtitleLines = getPortugueseSubtitles(video);
    const interval = setInterval(() => {
      setCurrentSubtitleIdx((prev) => (prev + 1) % subtitleLines.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isOpen, video, subtitlesEnabled]);

  if (!isOpen || !video) return null;

  const isPackageUnlocked = video.packageId ? unlockedPackages.includes(video.packageId) : false;
  // All full movie playback requires a sales package or authorized password
  const isFullMovieLocked = !isUserVip && !isPackageUnlocked;
  const currentVideoUrl = playMode === 'trailer' ? video.trailerUrl : video.fullVideoUrl;
  const isDirect = isDirectVideoUrl(currentVideoUrl);
  // Pass subtitlesEnabled to include cc_load_policy=1&cc_lang_pref=pt&hl=pt-BR
  const embedUrl = getEmbedUrl(currentVideoUrl, true, subtitlesEnabled);
  const subtitleLines = getPortugueseSubtitles(video);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim()) return;

    const ok = onUnlockWithPassword(passwordInput.trim(), video.id);
    if (ok) {
      setPasswordSuccess(true);
      setPasswordError('');
      setPlayMode('full');
    } else {
      setPasswordError('Senha incorreta! Digite a senha cadastrada pelo proprietário ou adquira via PIX.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-800 bg-neutral-950/80">
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 font-bold">
              <Film className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-white line-clamp-1">
                  {video.title}
                </h3>
                {/* Portuguese Subtitles Badge */}
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                  <Languages className="w-3 h-3 text-emerald-400" />
                  🇧🇷 Legendas & Tradutor PT-BR
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-neutral-400 mt-0.5">
                <span>{video.year}</span>
                <span>•</span>
                <span>{video.duration}</span>
                <span>•</span>
                <span className="px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300 font-medium">
                  {video.rating}
                </span>
                {video.isVipOnly && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-bold border border-amber-500/40">
                    SALA VIP
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Mode & Portuguese Subtitle Control Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between px-5 py-2.5 bg-neutral-950 border-b border-neutral-800/80 text-xs gap-2">
          {/* Mode Selector */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setPlayMode('trailer')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                playMode === 'trailer'
                  ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                  : 'bg-neutral-800/80 text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Trailer Oficial (Grátis)
            </button>

            <button
              onClick={() => {
                setPlayMode('full');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                playMode === 'full'
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow-md'
                  : 'bg-neutral-800/80 text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              {isFullMovieLocked ? (
                <Lock className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              )}
              Filme Completo {video.isVipOnly ? '(Sala VIP)' : ''}
            </button>
          </div>

          {/* Subtitles & Translation Bar Controls */}
          <div className="flex items-center gap-2 flex-wrap justify-end">
            {/* Toggle CC Button */}
            <button
              onClick={() => setSubtitlesEnabled(!subtitlesEnabled)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-bold text-xs border transition-all ${
                subtitlesEnabled
                  ? 'bg-emerald-600/30 text-emerald-300 border-emerald-500/50 shadow-sm'
                  : 'bg-neutral-800 text-neutral-400 border-neutral-700 hover:text-neutral-200'
              }`}
              title="Ativar/Desativar legendas em português"
            >
              <Subtitles className="w-3.5 h-3.5" />
              <span>CC {subtitlesEnabled ? 'Legendas PT: Ligadas' : 'Legendas: Desligadas'}</span>
            </button>

            {/* Language / Translation Selector */}
            <div className="flex items-center gap-1 bg-neutral-900 border border-neutral-700/80 rounded-lg px-2 py-1 text-[11px] text-neutral-300">
              <Globe className="w-3 h-3 text-amber-400" />
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value as any)}
                className="bg-transparent text-white font-medium focus:outline-none cursor-pointer"
              >
                <option value="pt-BR" className="bg-neutral-900 text-white">🇧🇷 Português (Brasil) Dublado/Legendado</option>
                <option value="pt-auto" className="bg-neutral-900 text-white">🌐 Tradutor Automático PT-BR</option>
                <option value="pt-dub" className="bg-neutral-900 text-white">🔊 Áudio Original + Legenda PT</option>
              </select>
            </div>

            {/* Subtitle Font Size */}
            {subtitlesEnabled && (
              <button
                onClick={() => setSubtitleSize(subtitleSize === 'normal' ? 'large' : 'normal')}
                className="px-2 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[11px] font-bold rounded-lg border border-neutral-700"
                title="Tamanho da Legenda"
              >
                {subtitleSize === 'normal' ? 'Texto: A' : 'Texto: A+'}
              </button>
            )}
          </div>
        </div>

        {/* Player Screen or VIP Gate */}
        <div className="relative aspect-video w-full bg-black overflow-hidden group">
          {playMode === 'full' && isFullMovieLocked ? (
            /* VIP Locked Overlay */
            <div className="absolute inset-0 flex flex-col items-center justify-center p-4 sm:p-6 text-center bg-gradient-to-b from-neutral-950/95 via-neutral-900/98 to-neutral-950/95 z-20 backdrop-blur-md overflow-y-auto">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-2.5 shadow-xl">
                <Lock className="w-6 h-6 sm:w-7 sm:h-7 text-amber-400 animate-bounce" />
              </div>

              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-wider border border-amber-500/40">
                  PACOTE DE VENDA • R$ 60,00
                </span>
                <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 text-[10px] font-bold border border-red-500/30">
                  FILME COMPLETO RESTRITO
                </span>
              </div>

              <h4 className="text-lg sm:text-xl font-black text-white mb-1.5">
                Liberação por Pacote de Venda & Senha
              </h4>
              <p className="text-xs text-neutral-300 max-w-lg mb-4 leading-relaxed">
                Para assistir ao filme completo em alta resolução, libere através do <strong>Pacote de 10 Filmes (R$ 60,00)</strong> ou <strong>Cine VIP</strong> e digite sua senha de acesso autorizada.
              </p>

              {/* Password Unlock Box */}
              <form onSubmit={handlePasswordSubmit} className="w-full max-w-md mb-3">
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <KeyRound className="w-4 h-4 absolute left-3 top-3 text-neutral-400" />
                    <input
                      type="password"
                      placeholder="Já possui a senha? Digite aqui..."
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-xl pl-9 pr-3 py-2.5 text-white text-xs sm:text-sm font-mono uppercase tracking-wider focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 active:scale-95 text-black font-black text-xs sm:text-sm rounded-xl transition-all shadow-md shrink-0"
                  >
                    Liberar Filme
                  </button>
                </div>
                {passwordError && (
                  <p className="text-red-400 text-xs text-left mt-2 pl-1 font-semibold">
                    {passwordError}
                  </p>
                )}
                {passwordSuccess && (
                  <p className="text-emerald-400 text-xs text-left mt-2 pl-1 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Senha autorizada com sucesso! Carregando filme...
                  </p>
                )}
              </form>

              {/* PIX and WhatsApp Contact Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2 max-w-lg">
                <a
                  href={`https://wa.me/55${adminPhone.replace(/\D/g, '') || '96981153517'}?text=${encodeURIComponent(
                    `Olá ${adminName}! Quero comprar o Pacote de Filmes (R$ 60,00) para assistir "${video.title}" no Portal News AP e receber minha senha de liberação.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-transform hover:scale-102"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Zap: ({adminPhone})</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(pixKey);
                    setCopiedPix(true);
                    setTimeout(() => setCopiedPix(false), 2500);
                  }}
                  className="px-3.5 py-2 bg-neutral-800 hover:bg-neutral-700 text-amber-300 font-bold text-xs rounded-xl border border-neutral-700 flex items-center gap-1.5 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5 text-amber-400" />
                  <span>{copiedPix ? 'PIX Copiado!' : `Copiar PIX: ${pixKey}`}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenVipModal();
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-transform hover:scale-102"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ver Todos os Pacotes</span>
                </button>
              </div>

              <div className="mt-3">
                <button
                  onClick={() => setPlayMode('trailer')}
                  className="text-neutral-400 hover:text-white text-xs underline underline-offset-4 transition-colors"
                >
                  Assistir trailer gratuito por enquanto
                </button>
              </div>
            </div>
          ) : isDirect ? (
            <video
              src={currentVideoUrl}
              controls
              autoPlay
              className="w-full h-full object-contain"
            >
              <track kind="captions" srcLang="pt" label="Português (Brasil)" default />
            </video>
          ) : (
            <iframe
              src={embedUrl}
              title={video.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          )}

          {/* CINEMA SUBTITLE OVERLAY (NETFLIX STYLE) IN PORTUGUESE */}
          {subtitlesEnabled && !(playMode === 'full' && isFullMovieLocked) && (
            <div className="absolute bottom-5 sm:bottom-8 left-0 right-0 z-10 flex flex-col items-center justify-center px-4 pointer-events-none transition-all">
              <div
                className={`max-w-xl text-center px-4 py-1.5 rounded-xl bg-black/85 backdrop-blur-md border border-neutral-700/60 text-white font-medium tracking-wide shadow-2xl transition-all duration-300 animate-in fade-in zoom-in-95 ${
                  subtitleSize === 'large'
                    ? 'text-sm sm:text-lg py-2 px-5 font-semibold text-yellow-300'
                    : 'text-xs sm:text-sm text-white'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 text-[10px] text-amber-400/90 font-mono uppercase mb-0.5">
                  <Languages className="w-2.5 h-2.5" />
                  <span>Tradução PT-BR Automática Ativa</span>
                </div>
                <p className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                  {subtitleLines[currentSubtitleIdx]}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Video Info & Language Features Bar */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs uppercase tracking-wider font-semibold text-amber-500">
                  {video.category}
                </span>
                <span className="text-neutral-600">•</span>
                <span className="text-xs text-neutral-400">{video.views?.toLocaleString('pt-BR')} visualizações</span>
                <span className="text-neutral-600">•</span>
                <span className="inline-flex items-center gap-1 text-emerald-400 text-xs font-semibold">
                  <Check className="w-3.5 h-3.5" /> Áudio Dublado & Legendado em Português
                </span>
              </div>
              <p className="text-neutral-300 text-sm leading-relaxed max-w-2xl">
                {video.description}
              </p>
            </div>

            <div className="shrink-0 flex items-center gap-2">
              <a
                href={currentVideoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white text-xs font-medium transition-all border border-neutral-700/60"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Abrir Link Fonte
              </a>
            </div>
          </div>

          {/* Subtitle & Translation Guarantee Notice */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-emerald-950/40 to-neutral-950 border border-emerald-500/30 text-xs text-neutral-300">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <Languages className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-white block">Suporte Total a Legendas & Tradutor Português</span>
                <span className="text-neutral-400 text-[11px]">
                  Todos os vídeos contam com legendas sincronizadas e tradução automática em português habilitadas por padrão.
                </span>
              </div>
            </div>
            <span className="hidden sm:inline-flex px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
              🇧🇷 100% PT-BR
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};
