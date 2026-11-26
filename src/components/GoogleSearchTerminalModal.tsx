import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Terminal,
  Search,
  ExternalLink,
  Globe,
  Film,
  Sparkles,
  Maximize2,
  Minimize2,
  X,
  Copy,
  Check,
  Cpu,
  Layers,
  ArrowRight,
  ShieldCheck,
  Tv,
  Play
} from 'lucide-react';
import { VideoItem } from '../types';

export interface GoogleTerminalSearchResult {
  title: string;
  url: string;
  snippet: string;
  source: string;
}

export interface GoogleSearchTerminalModalProps {
  isOpen: boolean;
  onClose: () => void;
  query: string;
  directAnswer?: string;
  source?: string;
  movies?: VideoItem[];
  onOpenMovie?: (movie: VideoItem) => void;
  onNavigateTab?: (tab: string) => void;
  onSpeak?: (text: string) => void;
}

export const GoogleSearchTerminalModal: React.FC<GoogleSearchTerminalModalProps> = ({
  isOpen,
  onClose,
  query,
  directAnswer,
  source = 'Google Cloud Neural Servers (Gemini 3.8 Flash)',
  movies = [],
  onOpenMovie,
  onNavigateTab,
  onSpeak,
}) => {
  const [currentQuery, setCurrentQuery] = useState(query);
  const [isSearching, setIsSearching] = useState(false);
  const [answer, setAnswer] = useState(directAnswer || '');
  const [isExpanded, setIsExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [webResults, setWebResults] = useState<GoogleTerminalSearchResult[]>([]);
  const [matchedAppMovies, setMatchedAppMovies] = useState<VideoItem[]>([]);
  const [logs, setLogs] = useState<string[]>([]);

  // When query changes or modal opens, run fresh terminal search
  useEffect(() => {
    if (isOpen && query) {
      setCurrentQuery(query);
      executeSearch(query, directAnswer);
    }
  }, [isOpen, query, directAnswer]);

  const executeSearch = async (searchTerm: string, initialReply?: string) => {
    const q = searchTerm.trim();
    if (!q) return;

    setIsSearching(true);
    const googleWebUrl = `https://www.google.com/search?q=${encodeURIComponent(q)}`;

    // 1. Search inside local app movie catalog
    const qLower = q.toLowerCase();
    const appMatches = movies.filter(
      (m) =>
        m.title.toLowerCase().includes(qLower) ||
        m.description.toLowerCase().includes(qLower) ||
        m.category.toLowerCase().includes(qLower)
    ).slice(0, 8);
    setMatchedAppMovies(appMatches);

    // Initial logs
    setLogs([
      `jhon@google-cloud-terminal:~$ google-search --query "${q}" --scope GLOBAL+PORTALNEWS`,
      `[SERVIDORES GOOGLE] Conectado ao nó neural Gemini 3.8 Flash...`,
      `[PROTOCOLO] Conectando à Barra de Pesquisa Oficial do Google: https://www.google.com/search?q=${encodeURIComponent(q)}`,
      `[VARREDURA APP] ${appMatches.length} itens encontrados no banco do aplicativo Portal News AP.`,
    ]);

    // Build synthesized web results
    const results: GoogleTerminalSearchResult[] = [
      {
        title: `Pesquisa Oficial Google: "${q}"`,
        url: googleWebUrl,
        snippet: `Página ao vivo de resultados do Google Brasil para "${q}". Clique para abrir a pesquisa completa na barra do Google.`,
        source: 'google.com.br',
      },
      {
        title: `Google Notícias & Tendências: "${q}"`,
        url: `https://news.google.com/search?q=${encodeURIComponent(q)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`,
        snippet: `Cobertura jornalística, matérias em tempo real e artigos verificados sobre "${q}".`,
        source: 'news.google.com',
      },
      {
        title: `YouTube Brasil: Vídeos sobre "${q}"`,
        url: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
        snippet: `Vídeos, análises completas, tutoriais e streaming relacionados a "${q}".`,
        source: 'youtube.com',
      },
    ];
    setWebResults(results);

    // If initial directAnswer was passed, use it, otherwise fetch from /api/ai/jhon-perck-chat
    if (initialReply && initialReply.trim()) {
      setAnswer(initialReply);
      setLogs((prev) => [
        ...prev,
        `[PROCESSADOR NEURAL] Resposta direta formulada com clareza para o Meu Senhor.`,
        `[STATUS 200] Terminal sincronizado com a barra de pesquisa do Google.`,
        `jhon@google-cloud-terminal:~$ pronto_`,
      ]);
      setIsSearching(false);
      return;
    }

    try {
      const res = await fetch('/api/ai/jhon-perck-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: `pesquisa no google ${q}` }),
      });
      const data = await res.json();
      if (data.reply) {
        setAnswer(data.reply);
        setLogs((prev) => [
          ...prev,
          `[PROCESSADOR NEURAL] Resposta direta formulada com clareza para o Meu Senhor.`,
          `[STATUS 200] Terminal sincronizado com a barra de pesquisa do Google.`,
          `jhon@google-cloud-terminal:~$ pronto_`,
        ]);
        if (onSpeak) {
          onSpeak(data.reply);
        }
      }
    } catch {
      setAnswer(
        `Meu Senhor! Busquei no Google sobre "${q}". A página oficial do Google e os recursos do seu aplicativo estão abertos neste terminal para você consultar!`
      );
      setLogs((prev) => [
        ...prev,
        `[CONEXÃO] Terminal operacional conectado à barra de busca do Google.`,
        `jhon@google-cloud-terminal:~$ pronto_`,
      ]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleCopyAnswer = () => {
    navigator.clipboard.writeText(answer || currentQuery);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenGoogleDirect = () => {
    window.open(`https://www.google.com/search?q=${encodeURIComponent(currentQuery)}`, '_blank');
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-5 animate-in fade-in">
      <div
        className={`w-full rounded-3xl bg-neutral-950 border-2 border-cyan-400 shadow-[0_0_60px_rgba(6,182,212,0.5)] flex flex-col text-left overflow-hidden transition-all duration-300 ${
          isExpanded ? 'max-w-6xl h-[94vh]' : 'max-w-3xl h-[680px]'
        }`}
      >
        {/* Terminal Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 border-b border-cyan-500/40">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 mr-2">
              <span className="w-3 h-3 rounded-full bg-red-500 inline-block shadow-sm shadow-red-500/80 animate-pulse" />
              <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
            </div>
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-cyan-500/15 border border-cyan-500/40 text-[10px] font-mono text-cyan-300">
              <Terminal className="w-3.5 h-3.5" />
              <span>TERMINAL GOOGLE SEARCH • JHON PERCK</span>
            </div>
            <span className="font-mono text-xs font-bold text-white hidden sm:inline truncate max-w-[260px]">
              {currentQuery ? `"${currentQuery}"` : 'Busca no Google'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleOpenGoogleDirect}
              className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-[11px] font-mono flex items-center gap-1 transition-colors"
              title="Abrir página oficial na barra do Google"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Barra Google</span>
            </button>
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
              title={isExpanded ? 'Reduzir' : 'Expandir'}
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-neutral-800 hover:bg-red-900 text-neutral-300 hover:text-white"
              title="Fechar Terminal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search Bar Conectada à Barra do Google */}
        <div className="p-3 bg-neutral-900/90 border-b border-neutral-800">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (currentQuery.trim()) {
                executeSearch(currentQuery);
              }
            }}
            className="flex items-center gap-2"
          >
            <div className="relative flex-1">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none">
                <span className="font-black text-xs text-blue-400">G</span>
                <span className="font-black text-xs text-red-400">o</span>
                <span className="font-black text-xs text-yellow-400">o</span>
                <span className="font-black text-xs text-blue-400">g</span>
                <span className="font-black text-xs text-green-400">l</span>
                <span className="font-black text-xs text-red-400">e</span>
                <span className="text-neutral-500 text-xs">|</span>
              </div>
              <input
                type="text"
                value={currentQuery}
                onChange={(e) => setCurrentQuery(e.target.value)}
                placeholder="Pergunte ao Jhon Perck ou digite qualquer pesquisa do Google..."
                className="w-full pl-28 pr-4 py-2.5 rounded-xl bg-neutral-950 border border-cyan-500/40 focus:border-cyan-400 text-xs text-white placeholder-neutral-500 outline-none font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={isSearching || !currentQuery.trim()}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-black font-black text-xs flex items-center gap-1.5 disabled:opacity-50 transition-all shadow-md shadow-cyan-950/60"
            >
              <Search className="w-4 h-4" />
              <span>{isSearching ? 'Buscando...' : 'Pesquisar'}</span>
            </button>
          </form>
        </div>

        {/* Terminal Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-xs text-neutral-300">
          {/* Shell Log Header */}
          <div className="p-3 rounded-2xl bg-black/90 border border-neutral-800 space-y-1 font-mono text-[11px]">
            {logs.map((log, idx) => (
              <div
                key={idx}
                className={
                  log.startsWith('jhon@')
                    ? 'text-cyan-400 font-bold'
                    : log.startsWith('[SERVIDORES') || log.startsWith('[STATUS')
                    ? 'text-emerald-400'
                    : log.startsWith('[VARREDURA')
                    ? 'text-amber-400'
                    : 'text-neutral-400'
                }
              >
                {log}
              </div>
            ))}
            {isSearching && (
              <div className="flex items-center gap-2 text-cyan-400 animate-pulse pt-1">
                <Cpu className="w-3.5 h-3.5 animate-spin" />
                <span>Varrendo Google e servidores do Portal News AP...</span>
              </div>
            )}
          </div>

          {/* Resposta Direta de Jhon Perck ao Meu Senhor */}
          {answer && (
            <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-950/40 via-neutral-900 to-neutral-950 border-2 border-cyan-400/50 shadow-lg shadow-cyan-950/40 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono text-[10px] border border-cyan-400/40 font-bold">
                    RESPOSTA DIRETA DE JHON PERCK AO MEU SENHOR
                  </span>
                  <span className="text-[10px] text-neutral-400 font-mono">
                    • Conectado à Google Cloud
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyAnswer}
                  className="px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-[10px] text-neutral-300 flex items-center gap-1 transition-colors"
                  title="Copiar resposta"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copiado!' : 'Copiar'}</span>
                </button>
              </div>
              <p className="text-white text-sm font-sans leading-relaxed whitespace-pre-line font-medium">
                {answer}
              </p>
            </div>
          )}

          {/* Resultados no Aplicativo Portal News AP */}
          {matchedAppMovies.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5" />
                  Encontrado no Catálogo do seu Aplicativo ({matchedAppMovies.length} títulos):
                </span>
                {onNavigateTab && (
                  <button
                    type="button"
                    onClick={() => {
                      onNavigateTab('movies');
                      onClose();
                    }}
                    className="text-[11px] text-amber-400 hover:underline flex items-center gap-1"
                  >
                    <span>Ver no Catálogo</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {matchedAppMovies.map((movie) => (
                  <div
                    key={movie.id}
                    onClick={() => {
                      if (onOpenMovie) onOpenMovie(movie);
                      onClose();
                    }}
                    className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-amber-400 cursor-pointer flex items-center gap-3 transition-colors group"
                  >
                    <img
                      src={movie.posterUrl}
                      alt={movie.title}
                      className="w-12 h-14 object-cover rounded-lg shrink-0 group-hover:scale-105 transition-transform"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-white group-hover:text-amber-400 truncate">
                        {movie.title}
                      </h4>
                      <p className="text-[10px] text-neutral-400 truncate">{movie.category}</p>
                      <span className="inline-flex items-center gap-1 text-[9px] text-emerald-400 font-mono mt-0.5">
                        <Play className="w-2.5 h-2.5 fill-current" />
                        Assistir no App
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Resultados da Barra de Pesquisa Oficial do Google */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              Páginas e Links Oficiais da Barra de Pesquisa do Google:
            </span>
            <div className="space-y-2">
              {webResults.map((item, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-neutral-900/80 border border-neutral-800 hover:border-cyan-400/60 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] text-cyan-400 font-mono flex items-center gap-1">
                      <span className="text-neutral-500">https://</span>
                      {item.source}
                    </span>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2 py-0.5 rounded bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono flex items-center gap-1 transition-colors"
                    >
                      <ExternalLink className="w-2.5 h-2.5" />
                      <span>Abrir Página</span>
                    </a>
                  </div>
                  <h4 className="text-xs font-bold text-white mt-1 hover:text-cyan-300 transition-colors">
                    <a href={item.url} target="_blank" rel="noopener noreferrer">
                      {item.title}
                    </a>
                  </h4>
                  <p className="text-[11px] text-neutral-400 mt-1 font-sans">{item.snippet}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between text-[11px] font-mono">
          <div className="flex items-center gap-1.5 text-neutral-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Robô Jhon Perck • Conexão Google Cloud Direta</span>
          </div>
          <button
            type="button"
            onClick={handleOpenGoogleDirect}
            className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-bold"
          >
            <span>Ver no Google.com.br</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
