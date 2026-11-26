import React, { useState } from 'react';
import { Play, Lock, Crown, Film, Search, Sparkles, Tv, ShieldCheck } from 'lucide-react';
import { VideoItem } from '../types';

interface MovieCatalogProps {
  movies: VideoItem[];
  isUserVip: boolean;
  onWatchTrailer: (movie: VideoItem) => void;
  onWatchFull: (movie: VideoItem) => void;
  onOpenVipModal: () => void;
}

export const MovieCatalog: React.FC<MovieCatalogProps> = ({
  movies,
  isUserVip,
  onWatchTrailer,
  onWatchFull,
  onOpenVipModal,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(24);

  const categories = [
    'Todos',
    '⭐ Sala VIP',
    'Lançamento',
    'Grátis',
    'Portal News TV',
    'Ação',
    'Drama',
    'Terror',
    'Documentário',
  ];

  const filteredMovies = movies.filter((movie) => {
    // Search filter
    const matchesSearch =
      movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      movie.description.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    // Category filter
    if (selectedCategory === 'Todos') return true;
    if (selectedCategory === '⭐ Sala VIP') return movie.isVipOnly;
    if (selectedCategory === 'Grátis') return !movie.isVipOnly;
    return movie.category === selectedCategory;
  });

  const displayedMovies = filteredMovies.slice(0, visibleCount);

  return (
    <div className="space-y-6">
      
      {/* Category Pills & Search Filter */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Category horizontal scroll */}
        <div className="flex items-center gap-2 overflow-x-auto w-full pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                  : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800 border border-neutral-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-neutral-400" />
          <input
            type="text"
            placeholder="Buscar filmes, trailers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-neutral-900 border border-neutral-800 focus:border-amber-500 rounded-xl pl-9 pr-4 py-2 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* Counter bar */}
      <div className="flex items-center justify-between text-xs text-neutral-400 px-1">
        <span>
          Mostrando <strong className="text-white">{displayedMovies.length}</strong> de <strong className="text-white">{filteredMovies.length}</strong> filmes encontrados
        </span>
        <span className="text-[11px] text-emerald-400">
          ✓ Todos com Legendas & Áudio em Português
        </span>
      </div>

      {/* Grid of Movies */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4 sm:gap-6">
        {displayedMovies.map((movie) => {
          const isLocked = movie.isVipOnly && !isUserVip;

          return (
            <div
              key={movie.id}
              className="group relative flex flex-col bg-neutral-900/90 border border-neutral-800 rounded-2xl overflow-hidden hover:border-amber-500/50 hover:shadow-2xl hover:shadow-amber-950/20 transition-all duration-300"
            >
              {/* Poster Container with Aspect Ratio */}
              <div className="relative aspect-[2/3] w-full overflow-hidden bg-neutral-950">
                <img
                  src={movie.posterUrl}
                  alt={movie.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />

                {/* Gradient Shadow on Poster */}
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent" />

                {/* VIP or Free Badge */}
                <div className="absolute top-2.5 left-2.5 z-10">
                  {movie.isVipOnly ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/90 backdrop-blur-sm text-black text-[11px] font-black shadow-md">
                      <Crown className="w-3 h-3 fill-current" />
                      VIP
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/80 backdrop-blur-sm text-black text-[11px] font-black">
                      GRÁTIS
                    </span>
                  )}
                </div>

                {/* Year, Subtitle Badge and Rating */}
                <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-black/80 backdrop-blur-sm text-emerald-300 text-[9px] font-bold border border-emerald-500/40">
                    🇧🇷 PT-BR
                  </span>
                  <span className="px-2 py-0.5 rounded bg-black/70 backdrop-blur-sm text-neutral-300 text-[10px] font-semibold border border-neutral-700">
                    {movie.rating}
                  </span>
                </div>

                {/* Hover Quick Overlay Buttons */}
                <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center p-3 gap-2.5 z-20">
                  <button
                    onClick={() => onWatchTrailer(movie)}
                    className="w-full py-2 px-3 rounded-xl bg-white/90 hover:bg-white text-black text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg transition-transform hover:scale-102"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Assistir Trailer
                  </button>

                  <button
                    onClick={() => onWatchFull(movie)}
                    className={`w-full py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-lg transition-transform hover:scale-102 ${
                      isLocked
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-black'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    {isLocked ? (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        Ver na Sala VIP
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Filme Completo
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Movie Details Footer */}
              <div className="p-3.5 flex flex-col flex-1 justify-between space-y-2">
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-amber-500 font-semibold mb-1">
                    <span>{movie.category}</span>
                    <span className="text-neutral-600">•</span>
                    <span className="text-neutral-400">{movie.year}</span>
                  </div>
                  <h4 className="text-sm font-bold text-white line-clamp-1 group-hover:text-amber-400 transition-colors">
                    {movie.title}
                  </h4>
                  <p className="text-xs text-neutral-400 line-clamp-2 mt-1 leading-relaxed">
                    {movie.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-neutral-800/80 text-[11px] text-neutral-400">
                  <span className="flex items-center gap-1 text-[10px] text-emerald-400/90 font-medium">
                    <span>{movie.duration}</span>
                    <span>•</span>
                    <span>Legendas PT-BR</span>
                  </span>
                  {movie.isVipOnly && !isUserVip && (
                    <span className="text-amber-400 font-bold flex items-center gap-1 text-[11px]">
                      <Lock className="w-3 h-3" /> Bloqueado
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Load More Button for 500+ Movies */}
      {visibleCount < filteredMovies.length && (
        <div className="text-center pt-6 pb-2">
          <button
            onClick={() => setVisibleCount((prev) => prev + 24)}
            className="px-8 py-3.5 bg-neutral-900 hover:bg-neutral-800 active:scale-95 text-white font-bold text-sm rounded-2xl border border-neutral-700/80 shadow-xl transition-all"
          >
            Carregar Mais Filmes (+24) • {filteredMovies.length - visibleCount} restantes
          </button>
        </div>
      )}

      {filteredMovies.length === 0 && (
        <div className="text-center py-12 bg-neutral-900/50 border border-neutral-800 rounded-3xl p-6">
          <Film className="w-12 h-12 text-neutral-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">Nenhum filme encontrado</h3>
          <p className="text-xs text-neutral-400">
            Tente pesquisar com outro termo ou selecione a categoria "Todos".
          </p>
        </div>
      )}

    </div>
  );
};
