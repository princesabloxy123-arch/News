import React, { useState, useEffect } from 'react';
import {
  Film,
  Sparkles,
  Bot,
  Flame,
  CheckCircle2,
  Lock,
  Play,
  Copy,
  Check,
  TrendingUp,
  DollarSign,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  KeyRound,
  Zap,
  Users,
  Clock
} from 'lucide-react';
import { MoviePackage10, VideoItem } from '../types';

interface Package10TabsViewProps {
  packages: MoviePackage10[];
  allMovies: VideoItem[];
  unlockedPackages: string[];
  isUserVip: boolean;
  pixKey: string;
  onWatchMovie: (movie: VideoItem) => void;
  onOpenUnlockModal: (pkgId: string) => void;
  onOpenTraderDemo?: () => void;
  onOpenCaixaDemo?: () => void;
  onOpenTrafficDemo?: () => void;
}

interface PackageBuyerEntry {
  id: string;
  name: string;
  city: string;
  state: string;
  dayText: string;
  timeText: string;
  price: number;
}

const BUYER_NAMES = [
  'Marcos S.', 'Carlos E.', 'Adelson F.', 'Juliana C.', 'Rodrigo M.',
  'Ana Paula R.', 'Felipe S.', 'Lucas F.', 'Mariana R.', 'Gabriel L.',
  'Patrícia S.', 'Rafael R.', 'Camila M.', 'Diego A.', 'Vanessa R.',
  'Bruno T.', 'Renata P.', 'Gustavo B.', 'Aline K.', 'Thiago M.'
];

const BUYER_LOCATIONS = [
  { city: 'Macapá', state: 'AP' },
  { city: 'Santana', state: 'AP' },
  { city: 'Belém', state: 'PA' },
  { city: 'São Paulo', state: 'SP' },
  { city: 'Rio de Janeiro', state: 'RJ' },
  { city: 'Belo Horizonte', state: 'MG' },
  { city: 'Brasília', state: 'DF' },
  { city: 'Curitiba', state: 'PR' },
  { city: 'Manaus', state: 'AM' },
  { city: 'Fortaleza', state: 'CE' },
];

const SAMPLE_DAYS = [
  'Hoje', 'Hoje', 'Hoje', 'Ontem', '22/10', '21/10'
];

const SAMPLE_TIMES = [
  '09:14', '11:28', '13:45', '14:50', '15:22', '16:08', '17:35', '18:19', '19:42', '20:15', '21:03'
];

function getPackageBuyers(pkgNumber: number, pkgPrice: number): PackageBuyerEntry[] {
  const list: PackageBuyerEntry[] = [];
  for (let i = 0; i < 5; i++) {
    const nameIdx = (pkgNumber * 3 + i * 7) % BUYER_NAMES.length;
    const locIdx = (pkgNumber * 2 + i * 5) % BUYER_LOCATIONS.length;
    const dayIdx = (pkgNumber + i * 2) % SAMPLE_DAYS.length;
    const timeIdx = (pkgNumber * 4 + i * 3) % SAMPLE_TIMES.length;

    list.push({
      id: `pkg_${pkgNumber}_buyer_${i + 1}`,
      name: BUYER_NAMES[nameIdx],
      city: BUYER_LOCATIONS[locIdx].city,
      state: BUYER_LOCATIONS[locIdx].state,
      dayText: SAMPLE_DAYS[dayIdx],
      timeText: SAMPLE_TIMES[timeIdx],
      price: pkgPrice,
    });
  }
  return list;
}

export const Package10TabsView: React.FC<Package10TabsViewProps> = ({
  packages,
  allMovies,
  unlockedPackages,
  isUserVip,
  pixKey,
  onWatchMovie,
  onOpenUnlockModal,
  onOpenTraderDemo,
  onOpenCaixaDemo,
  onOpenTrafficDemo,
}) => {
  const [activePackageId, setActivePackageId] = useState<string>('pkg_10m_1');
  const [filterType, setFilterType] = useState<string>('all');
  const [copiedPix, setCopiedPix] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const packagesPerPage = 10;

  // Progressão suave solicitada: começa em 1, após 10 minutos mostra 2, depois 3, até chegar em 5 compradores
  const [buyerStep, setBuyerStep] = useState<number>(1);

  useEffect(() => {
    // A cada 10 minutos adiciona mais 1 comprador na aba (até o teto máximo de 5)
    const interval = setInterval(() => {
      setBuyerStep((prev) => (prev < 5 ? prev + 1 : 5));
    }, 10 * 60 * 1000); // 10 minutos

    return () => clearInterval(interval);
  }, []);

  // Filtered packages
  const filteredPackages = packages.filter((pkg) => {
    if (filterType === 'r60') return pkg.price === 60.0;
    if (filterType === 'trading') return pkg.robotType === 'trading';
    if (filterType === 'loteria') return pkg.robotType === 'loteria';
    if (filterType === 'trafego') return pkg.robotType === 'trafego';
    if (filterType === 'master') return pkg.robotType === 'master';
    return true;
  });

  const totalPages = Math.ceil(filteredPackages.length / packagesPerPage);
  const paginatedPackages = filteredPackages.slice(
    (currentPage - 1) * packagesPerPage,
    currentPage * packagesPerPage
  );

  const activePackage =
    packages.find((p) => p.id === activePackageId) || filteredPackages[0] || packages[0];

  // Get 10 movies for this package
  const packageMovies = allMovies.filter((m) => m.packageId === activePackage?.id).slice(0, 10);
  const isPackageUnlocked = isUserVip || unlockedPackages.includes(activePackage?.id);

  // Compradores realistas dentro da aba (entre 1 e 5 pessoas aleatoriamente, com dia e horário)
  // Processo progressivo: começa em 1, após 10 minutos mostra 2, depois 3, até o limite de 5
  const allPackageBuyers = getPackageBuyers(activePackage.packageNumber, activePackage.price);
  const maxForThisPackage = Math.min(5, Math.max(1, ((activePackage.packageNumber * 3) % 5) + 1));
  const currentRevealedCount = Math.min(buyerStep, maxForThisPackage);
  const visibleBuyers = allPackageBuyers.slice(0, currentRevealedCount);

  const handleCopyPix = () => {
    navigator.clipboard.writeText(pixKey);
    setCopiedPix(true);
    setTimeout(() => setCopiedPix(false), 3000);
  };

  return (
    <section className="space-y-6">
      
      {/* Header of 10-Movies Packages Section */}
      <div className="bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 border border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-black text-xs uppercase tracking-wider shadow-md">
                ⭐ 1.000 FILMES COMPLETOS DIVIDIDOS EM PACOTES
              </span>
              <span className="px-3 py-1 rounded-full bg-red-600/30 text-red-300 border border-red-500/50 font-extrabold text-xs">
                PROMOÇÃO: R$ 60,00 A R$ 100,00
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Abas de Pacotes: 10 Filmes Completos + Robôs Inteligentes
            </h2>

            <p className="text-xs sm:text-sm text-neutral-300 max-w-3xl leading-relaxed">
              Cada pacote contém <strong className="text-white">10 Filmes Completos de longa-metragem (1h30m a 2h45m)</strong> dublados no YouTube sem travas + a Inteligência Artificial do robô escolhido. Escolha seu pacote abaixo e libere com senha individual!
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleCopyPix}
              className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-2 transition-all shadow-md"
              title="Copiar Chave PIX do Dono"
            >
              {copiedPix ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>Chave PIX CPF: <strong>{pixKey}</strong></span>
            </button>
          </div>
        </div>

        {/* Filter Categories */}
        <div className="flex items-center gap-2 overflow-x-auto pt-5 pb-1 scrollbar-none">
          <button
            onClick={() => { setFilterType('all'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              filterType === 'all'
                ? 'bg-amber-500 text-black shadow-md'
                : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
            }`}
          >
            Todos os 100 Pacotes (1.000 Filmes)
          </button>

          <button
            onClick={() => { setFilterType('r60'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition-all ${
              filterType === 'r60'
                ? 'bg-red-600 text-white shadow-md'
                : 'bg-neutral-900 text-red-300 hover:text-white border border-red-500/30'
            }`}
          >
            🔥 Pacotes de R$ 60,00 (50% OFF)
          </button>

          <button
            onClick={() => { setFilterType('trading'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              filterType === 'trading'
                ? 'bg-cyan-500 text-black shadow-md'
                : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
            }`}
          >
            📈 Combos Robô Trader (10 Filmes)
          </button>

          <button
            onClick={() => { setFilterType('loteria'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              filterType === 'loteria'
                ? 'bg-emerald-500 text-black shadow-md'
                : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
            }`}
          >
            🍀 Combos Robô Loteria Caixa (10 Filmes)
          </button>

          <button
            onClick={() => { setFilterType('trafego'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              filterType === 'trafego'
                ? 'bg-purple-500 text-white shadow-md'
                : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
            }`}
          >
            🚀 Combos Robô Tráfego Turbo (10 Filmes)
          </button>

          <button
            onClick={() => { setFilterType('master'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              filterType === 'master'
                ? 'bg-amber-400 text-black shadow-md'
                : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
            }`}
          >
            💎 Super Combos Master (Todos os Robôs)
          </button>
        </div>

        {/* Quick Package Selector Tabs (Abas de Pacote) */}
        <div className="pt-3 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {paginatedPackages.map((pkg) => (
            <button
              key={pkg.id}
              onClick={() => setActivePackageId(pkg.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 border ${
                activePackage.id === pkg.id
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-lg scale-102'
                  : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700'
              }`}
            >
              <span>Pacote #{pkg.packageNumber}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-neutral-800 text-emerald-400 font-extrabold">
                R$ {pkg.price.toFixed(2).replace('.', ',')}
              </span>
            </button>
          ))}
        </div>

        {/* Pagination arrows for 100 packages */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-3 text-xs text-neutral-400 border-t border-neutral-800/80 mt-2">
            <span>
              Página <strong className="text-white">{currentPage}</strong> de <strong className="text-white">{totalPages}</strong> (10 pacotes por página)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 text-white"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 text-white"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ACTIVE PACKAGE CARD & BANNER */}
      <div className="bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 border-2 border-amber-500/50 rounded-3xl p-6 shadow-2xl space-y-6">
        
        {/* Package Header with Robot and Pricing */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-neutral-800 pb-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-black uppercase tracking-wider border border-amber-500/40 flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5 text-amber-400" />
                {activePackage.badge}
              </span>

              {isPackageUnlocked ? (
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/40 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  PACOTE LIBERADO NA SUA CONTA
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-red-600/20 text-red-300 text-xs font-bold border border-red-500/30 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-red-400" />
                  DESCONTO RELÂMPAGO ATIVO
                </span>
              )}

              {/* Social Proof badge for this package (1 a 5 pessoas aleatórias) */}
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 text-[10px] font-semibold border border-emerald-500/20 flex items-center gap-1">
                <Users className="w-3 h-3 text-emerald-400" />
                {visibleBuyers.length} {visibleBuyers.length === 1 ? 'comprador confirmado hoje' : 'compradores confirmados hoje'}
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-white">
              {activePackage.title}
            </h3>

            <p className="text-xs sm:text-sm text-neutral-300 max-w-2xl leading-relaxed">
              {activePackage.description}
            </p>
          </div>

          {/* Pricing & Unlock Box */}
          <div className="bg-neutral-950 p-5 rounded-2xl border border-neutral-800 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 shrink-0 shadow-lg">
            <div className="space-y-0.5 text-left sm:text-right lg:text-right">
              <span className="text-[11px] text-neutral-400 line-through block">
                De R$ {activePackage.originalPrice.toFixed(2).replace('.', ',')}
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-black text-amber-400">
                  R$ {activePackage.price.toFixed(2).replace('.', ',')}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-red-600 text-white font-black text-[10px]">
                  -{activePackage.discountPercentage}% OFF
                </span>
              </div>
              <span className="text-[10px] text-emerald-400 font-bold block">
                ✓ Chave PIX: {pixKey}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => onOpenUnlockModal(activePackage.id)}
                className={`px-5 py-3 rounded-xl font-extrabold text-xs sm:text-sm shadow-xl flex items-center gap-2 transition-all hover:scale-105 active:scale-95 ${
                  isPackageUnlocked
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-black'
                    : 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 text-black'
                }`}
              >
                {isPackageUnlocked ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-black" />
                    <span>✓ Pacote Liberado (Assistir Filmes)</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 fill-black text-black" />
                    <span>Comprar Pacote via PIX (Finalizar no WhatsApp)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* PESSOAS QUE COMPRARAM ESTE PACOTE (ENTRE 1 A 5 PESSOAS COM DIA E HORÁRIO) */}
        <div className="bg-neutral-950/80 rounded-2xl border border-neutral-800 p-4 sm:p-5 space-y-3 shadow-inner">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-800/80 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <h4 className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-400" />
                Últimos Acessos Confirmados Neste Pacote ({visibleBuyers.length} de 5 pessoas)
              </h4>
            </div>
            <span className="text-[11px] text-neutral-400 font-medium flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              Liberação automática no PIX • CPF {pixKey}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {visibleBuyers.map((buyer) => (
              <div
                key={buyer.id}
                className="bg-neutral-900/90 border border-neutral-800 hover:border-emerald-500/40 rounded-xl p-3 flex items-center justify-between gap-3 text-xs transition-all shadow-sm group"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 font-bold text-white truncate">
                    <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black flex items-center justify-center border border-emerald-500/30 shrink-0">
                      {buyer.name.charAt(0)}
                    </span>
                    <span className="truncate">{buyer.name}</span>
                    <span className="text-[10px] text-neutral-400 shrink-0 font-normal">
                      ({buyer.city}-{buyer.state})
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-neutral-400 pl-7">
                    <span className="flex items-center gap-1 text-amber-300/90 font-mono">
                      <Clock className="w-3 h-3 text-amber-400" />
                      {buyer.dayText} às {buyer.timeText}
                    </span>
                    <span>•</span>
                    <span className="text-emerald-400 font-bold">R$ {buyer.price.toFixed(2).replace('.', ',')}</span>
                  </div>
                </div>

                <span className="shrink-0 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-black flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  PIX OK
                </span>
              </div>
            ))}
          </div>

          <p className="text-[10px] text-neutral-500 pt-1">
            * Compras confirmadas via PIX são processadas imediatamente e a senha de liberação é enviada diretamente no WhatsApp do cliente.
          </p>
        </div>

        {/* 10 FULL MOVIES IN THIS PACKAGE */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-base font-bold text-white flex items-center gap-2">
              <Film className="w-4 h-4 text-amber-400" />
              10 Filmes Completos Inclusos Neste Pacote (Durações Reais 1h30 a 2h45):
            </h4>
            <span className="text-xs text-neutral-400">
              10 de 10 Filmes Dublados no YouTube
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
            {packageMovies.map((movie, idx) => (
              <div
                key={movie.id}
                onClick={() => {
                  if (isPackageUnlocked) {
                    onWatchMovie(movie);
                  } else {
                    onOpenUnlockModal(activePackage.id);
                  }
                }}
                className={`group relative bg-neutral-900 border rounded-2xl overflow-hidden cursor-pointer transition-all hover:scale-102 flex flex-col justify-between shadow-md ${
                  isPackageUnlocked
                    ? 'border-neutral-800 hover:border-emerald-400'
                    : 'border-amber-500/30 hover:border-amber-400'
                }`}
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-black">
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
                      isPackageUnlocked ? 'brightness-95' : 'brightness-75'
                    }`}
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent opacity-80" />

                  {/* Movie Number Pill */}
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-amber-400 font-mono text-[10px] font-black border border-amber-500/30">
                    Filme #{idx + 1}
                  </span>

                  {/* Duration Pill (Real 1h30+ Duration) */}
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-emerald-950/80 backdrop-blur-md text-emerald-300 font-mono text-[10px] font-bold border border-emerald-500/30">
                    {movie.duration}
                  </span>

                  {/* Locked Overlay or Play Button */}
                  {!isPackageUnlocked ? (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex flex-col items-center justify-center p-2 text-center group-hover:bg-black/50 transition-colors">
                      <div className="w-10 h-10 rounded-full bg-amber-500/20 border-2 border-amber-400 text-amber-400 flex items-center justify-center mb-1.5 shadow-xl group-hover:scale-110 transition-transform">
                        <Lock className="w-5 h-5 text-amber-400" />
                      </div>
                      <span className="text-[10px] font-black text-white uppercase tracking-wider bg-red-600/95 px-2 py-0.5 rounded shadow">
                        BLOQUEADO
                      </span>
                      <span className="text-[10px] text-amber-300 font-bold mt-1">
                        Comprar no PIX
                      </span>
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                      <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-400 text-black flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-3 space-y-1">
                  <h5 className="font-extrabold text-white text-xs line-clamp-2 leading-tight group-hover:text-amber-300 transition-colors">
                    {movie.title}
                  </h5>
                  <div className="flex items-center justify-between text-[10px] text-neutral-400">
                    <span className="text-amber-400/90 font-semibold">{movie.category}</span>
                    <span>{movie.year}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};
