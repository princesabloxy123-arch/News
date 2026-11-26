import React, { useState } from 'react';
import { ExternalLink, RefreshCw, Globe, Newspaper, ArrowUpRight, Radio } from 'lucide-react';
import { PortalNewsItem } from '../types';

interface PortalNewsFeedProps {
  news: PortalNewsItem[];
  portalUrl: string;
}

export const PortalNewsFeed: React.FC<PortalNewsFeedProps> = ({ news, portalUrl }) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('Agora mesmo');

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await fetch('/api/portal-info');
      setLastUpdated('Sincronizado agora');
    } catch {
      // keep current
    } finally {
      setTimeout(() => setIsRefreshing(false), 800);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 py-6">
      
      {/* Header with Site Link */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-neutral-900 border border-neutral-800 p-6 rounded-3xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30">
              <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
              PORTAL NEWS AP CONECTADO
            </span>
            <span className="text-xs text-neutral-500">{lastUpdated}</span>
          </div>

          <h2 className="text-2xl font-black text-white">
            Notícias & Destaques de Macapá e Brasil
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400">
            Acompanhe as últimas publicações, resultados das loterias e novidades do cinema no Amapá.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-3 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-2xl transition-colors border border-neutral-700 shrink-0"
            title="Atualizar Notícias"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-amber-400' : ''}`} />
          </button>

          <a
            href={portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-initial px-5 py-3 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-extrabold text-xs sm:text-sm rounded-2xl flex items-center justify-center gap-2 shadow-lg transition-transform hover:scale-102"
          >
            <Globe className="w-4 h-4" />
            <span>Abrir www.portalnews-ap.com.br</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* News Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {news.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden hover:border-amber-500/50 hover:shadow-2xl transition-all duration-300"
          >
            {item.imageUrl && (
              <div className="relative aspect-video w-full overflow-hidden bg-neutral-950">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-sm text-amber-400 text-[11px] font-bold border border-neutral-800">
                    {item.category}
                  </span>
                </div>
              </div>
            )}

            <div className="p-5 flex flex-col flex-1 justify-between space-y-3">
              <div className="space-y-2">
                <span className="text-[11px] text-neutral-500">{item.publishedAt}</span>
                <h3 className="text-base font-bold text-white group-hover:text-amber-400 transition-colors line-clamp-2 leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-neutral-400 line-clamp-3 leading-relaxed">
                  {item.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-neutral-800/80 flex items-center justify-between text-xs text-amber-400 font-semibold">
                <span>Ler matéria no Portal</span>
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
          </a>
        ))}
      </div>

    </div>
  );
};
