import React from 'react';
import { Package, Crown, Lock, Film, Sparkles, Check, ArrowRight } from 'lucide-react';
import { VideoPackage, VideoItem } from '../types';

interface PackageCatalogProps {
  packages: VideoPackage[];
  movies: VideoItem[];
  selectedPackageId: string | null;
  onSelectPackage: (packageId: string | null) => void;
  isUserVip: boolean;
  onOpenVipModal: () => void;
}

export const PackageCatalog: React.FC<PackageCatalogProps> = ({
  packages,
  movies,
  selectedPackageId,
  onSelectPackage,
  isUserVip,
  onOpenVipModal,
}) => {
  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-neutral-800 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-bold border border-amber-500/30">
              COLEÇÕES ORGANIZADAS
            </span>
            <span className="text-xs text-neutral-400">10 Filmes por Pacote</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white mt-1">
            Pacotes de Filmes da Sala VIP
          </h3>
        </div>

        {selectedPackageId && (
          <button
            onClick={() => onSelectPackage(null)}
            className="text-xs text-neutral-400 hover:text-white bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-xl transition-colors"
          >
            ✕ Ver Todos os Filmes do Catálogo
          </button>
        )}
      </div>

      {/* Package Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {packages.map((pkg) => {
          const isSelected = selectedPackageId === pkg.id;
          const packageMovies = movies.filter((m) => m.packageId === pkg.id || pkg.movieIds.includes(m.id));

          return (
            <div
              key={pkg.id}
              className={`relative flex flex-col justify-between rounded-3xl overflow-hidden bg-neutral-900 border transition-all duration-300 ${
                isSelected
                  ? 'border-amber-500 ring-2 ring-amber-500/40 shadow-2xl shadow-amber-950/40 scale-[1.01]'
                  : 'border-neutral-800 hover:border-neutral-700 shadow-xl'
              }`}
            >
              {/* Package Header Banner Image */}
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-neutral-950">
                <img
                  src={pkg.bannerUrl || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=800&auto=format&fit=crop'}
                  alt={pkg.title}
                  className="w-full h-full object-cover filter brightness-75 group-hover:scale-105 transition-transform"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-neutral-900/40 to-transparent" />

                {/* Badge */}
                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 rounded-lg bg-amber-500 text-black text-xs font-black shadow-md flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5 fill-current" />
                    {pkg.badge}
                  </span>
                </div>

                <div className="absolute top-3 right-3">
                  <span className="px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-sm text-white text-xs font-bold border border-neutral-700">
                    {packageMovies.length || pkg.movieCount} Filmes
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3">
                  <h4 className="text-base sm:text-lg font-black text-white line-clamp-1 drop-shadow">
                    {pkg.title}
                  </h4>
                </div>
              </div>

              {/* Package Body */}
              <div className="p-5 flex flex-col flex-1 justify-between space-y-4">
                <p className="text-xs text-neutral-300 leading-relaxed line-clamp-2">
                  {pkg.description}
                </p>

                {/* Thumbnails of 10 movies preview */}
                <div className="space-y-1.5">
                  <span className="text-[11px] text-neutral-400 font-medium block">
                    Filmes inclusos neste pacote:
                  </span>
                  <div className="grid grid-cols-5 gap-1.5">
                    {packageMovies.slice(0, 5).map((m) => (
                      <img
                        key={m.id}
                        src={m.posterUrl}
                        alt={m.title}
                        title={m.title}
                        className="w-full aspect-[2/3] object-cover rounded-md bg-neutral-800 border border-neutral-700/60"
                      />
                    ))}
                  </div>
                  {packageMovies.length > 5 && (
                    <span className="text-[10px] text-amber-400 font-semibold block text-right">
                      + {packageMovies.length - 5} outros filmes neste pacote
                    </span>
                  )}
                </div>

                {/* Pricing & Selection Actions */}
                <div className="pt-3 border-t border-neutral-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-neutral-400 uppercase tracking-wider block">
                        Preço do Pacote
                      </span>
                      <span className="text-base font-extrabold text-white">
                        R$ {pkg.price.toFixed(2)}
                      </span>
                    </div>

                    {isUserVip ? (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Liberado
                      </span>
                    ) : (
                      <span className="text-xs text-amber-400 font-semibold flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Requer Senha
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => onSelectPackage(isSelected ? null : pkg.id)}
                      className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                        isSelected
                          ? 'bg-amber-500 text-black shadow-md'
                          : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200'
                      }`}
                    >
                      <Film className="w-3.5 h-3.5" />
                      {isSelected ? 'Mostrando Pacote' : 'Filtrar estes 10 Filmes'}
                    </button>

                    {!isUserVip && (
                      <button
                        onClick={onOpenVipModal}
                        className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-black text-xs font-extrabold flex items-center justify-center gap-1 shadow-md hover:scale-102 transition-transform"
                        title="Liberar Pacote via PIX"
                      >
                        <Crown className="w-3.5 h-3.5" />
                        PIX
                      </button>
                    )}
                  </div>
                </div>

              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
