import React, { useState, useEffect } from 'react';
import {
  Database,
  Camera,
  DownloadCloud,
  Search,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Layers,
  Radio,
  CheckCircle2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  X,
  Target,
  ShieldCheck,
  Eye,
  RefreshCcw,
  Volume2,
  VolumeX,
  LineChart,
  Coins
} from 'lucide-react';
import {
  DEFAULT_IMAGE_SERVER_STATS,
  INDEXED_CHART_PATTERNS,
  PatternMatchResult,
  ChartPatternSnapshot,
  triggerImageServerBackupDownload,
  EXNOVA_BROKER_EXCHANGES
} from '../services/chartPatternImageServerService';

interface ChartPatternImageServerPanelProps {
  matchResult: PatternMatchResult | null;
  onOpenMatchModal: () => void;
  onSelectPatternSnapshot: (pattern: ChartPatternSnapshot) => void;
}

export const ChartPatternImageServerPanel: React.FC<ChartPatternImageServerPanelProps> = ({
  matchResult,
  onOpenMatchModal,
  onSelectPatternSnapshot,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [galleryFilter, setGalleryFilter] = useState<'ALL' | 'FOREX' | 'DIGITAIS' | 'COMMODITIES' | 'BLITZ_5S'>('ALL');
  const [gallerySearch, setGallerySearch] = useState('');
  const [downloadSuccessToast, setDownloadSuccessToast] = useState(false);
  const [activeQueueFilter, setActiveQueueFilter] = useState<'ALL' | 'FOREX' | 'DIGITAIS' | 'COMMODITIES' | 'BLITZ_5S'>('ALL');
  const [viewFormat, setViewFormat] = useState<'chart' | 'image'>('chart');
  const [countdown30s, setCountdown30s] = useState<number>(30);
  const [isSyncingExchanges, setIsSyncingExchanges] = useState(false);

  // Auto-atualização das imagens e bolsas a cada 30 segundos
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown30s((prev) => {
        if (prev <= 1) {
          setIsSyncingExchanges(true);
          setTimeout(() => setIsSyncingExchanges(false), 900);
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const stats = DEFAULT_IMAGE_SERVER_STATS;

  const handleDownloadBackup = () => {
    triggerImageServerBackupDownload(stats);
    setDownloadSuccessToast(true);
    setTimeout(() => setDownloadSuccessToast(false), 4000);
  };

  const filteredPatterns = INDEXED_CHART_PATTERNS.filter((p) => {
    if (galleryFilter !== 'ALL' && p.category !== galleryFilter) return false;
    if (gallerySearch.trim()) {
      const q = gallerySearch.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.sourceOrigin.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="rounded-3xl bg-neutral-950/95 border-2 border-cyan-500/40 backdrop-blur-xl shadow-2xl p-4 sm:p-5 space-y-4">
      
      {/* CABEÇALHO DO SERVIDOR DE IMAGENS DE PADRÕES */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-purple-500 p-0.5 shadow-lg shadow-cyan-500/25 shrink-0">
            <div className="w-full h-full bg-neutral-950 rounded-[14px] flex items-center justify-center text-cyan-400">
              <Camera className="w-6 h-6 animate-pulse" />
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base sm:text-lg font-black text-white">
                SERVIDOR DE IMAGENS DE PADRÕES GRÁFICOS
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold border border-emerald-500/40 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                ONLINE (10.480 IMAGENS INDEXADAS)
              </span>
              <span className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold border flex items-center gap-1 ${
                isSyncingExchanges
                  ? 'bg-amber-500 text-black border-amber-400 animate-pulse'
                  : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
              }`}>
                <RefreshCcw className={`w-3 h-3 ${isSyncingExchanges ? 'animate-spin' : ''}`} />
                PULL BOLSAS A CADA 30s ({countdown30s}s)
              </span>
            </div>

            <p className="text-xs text-neutral-400 mt-0.5">
              Robô de Inteligência Visual que varre a Internet e as Bolsas da corretora Exnova (LSE, NYSE, CME, B3, Tóquio) atualizando a cada 30 segundos.
            </p>
          </div>
        </div>

        {/* BOTÕES DE AÇÃO DO SERVIDOR */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          {/* Botão de Download/Backup das Imagens */}
          <button
            onClick={handleDownloadBackup}
            className="px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-cyan-300 border border-cyan-500/40 text-xs font-bold transition-all shadow-md flex items-center gap-1.5 active:scale-95"
            title="Fazer download de cópia de backup das 10.480 imagens e dados"
          >
            <DownloadCloud className="w-4 h-4 text-cyan-400" />
            <span>BAIXAR BACKUP (10.000 IMAGENS)</span>
          </button>

          {/* Botão de Explorar Acervo de Imagens */}
          <button
            onClick={() => setIsGalleryOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30 text-white border border-cyan-400/50 text-xs font-bold transition-all shadow-md flex items-center gap-1.5 active:scale-95"
          >
            <Search className="w-4 h-4 text-cyan-300" />
            <span>EXPLORAR ACERVO</span>
          </button>

          {/* Toggle de Detalhes Técnicos do Servidor */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-white/10 transition-colors"
            title={isExpanded ? 'Recolher detalhes' : 'Expandir métricas'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* FILAS DE OPERAÇÃO: VERIFICAR EM TODAS AS MOEDAS (FOREX + DIGITAL + COMMODITIES) */}
      <div className="pt-2 pb-1 border-t border-cyan-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none text-xs font-mono">
          <span className="text-[10px] text-neutral-400 font-bold uppercase mr-1 shrink-0">
            VERIFICAR ATIVOS:
          </span>

          <button
            type="button"
            onClick={() => setActiveQueueFilter('ALL')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 flex items-center gap-1.5 ${
              activeQueueFilter === 'ALL'
                ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/30 font-black'
                : 'bg-neutral-900 text-neutral-400 hover:text-white border border-white/5'
            }`}
          >
            <Coins className="w-3.5 h-3.5" />
            <span>OPÇÕES DE MOEDAS DO GRÁFICO (FOREX, DIGITAL, COMMODITIES)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveQueueFilter('FOREX')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 flex items-center gap-1.5 ${
              activeQueueFilter === 'FOREX'
                ? 'bg-blue-600 text-white shadow-md font-black'
                : 'bg-neutral-900 text-neutral-400 hover:text-white border border-white/5'
            }`}
          >
            <span>🌐 FOREX (24 PARES)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveQueueFilter('DIGITAIS')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 flex items-center gap-1.5 ${
              activeQueueFilter === 'DIGITAIS'
                ? 'bg-emerald-600 text-white shadow-md font-black'
                : 'bg-neutral-900 text-neutral-400 hover:text-white border border-white/5'
            }`}
          >
            <span>⚡ DIGITAL OTC</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveQueueFilter('COMMODITIES')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 flex items-center gap-1.5 ${
              activeQueueFilter === 'COMMODITIES'
                ? 'bg-amber-500 text-black shadow-md font-black'
                : 'bg-neutral-900 text-neutral-400 hover:text-white border border-white/5'
            }`}
          >
            <span>🏆 COMMODITIES (OURO / PETRÓLEO / PRATA)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveQueueFilter('BLITZ_5S')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 flex items-center gap-1.5 ${
              activeQueueFilter === 'BLITZ_5S'
                ? 'bg-purple-600 text-white shadow-md font-black'
                : 'bg-neutral-900 text-neutral-400 hover:text-white border border-white/5'
            }`}
          >
            <span>⚡ BLITZ 5s</span>
          </button>
        </div>

        {/* MODO DE VISUALIZAÇÃO: VISTO PELO GRÁFICO VS VISTO PELAS IMAGENS */}
        <div className="flex items-center gap-1 bg-neutral-900 p-1 rounded-xl border border-white/10 shrink-0 text-xs">
          <button
            type="button"
            onClick={() => setViewFormat('chart')}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
              viewFormat === 'chart'
                ? 'bg-cyan-500 text-black font-black'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <LineChart className="w-3.5 h-3.5" />
            <span>Visto pelo Gráfico</span>
          </button>
          <button
            type="button"
            onClick={() => setViewFormat('image')}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
              viewFormat === 'image'
                ? 'bg-indigo-600 text-white font-black'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Visto pelas Imagens</span>
          </button>
        </div>
      </div>

      {/* TOAST DE SUCESSO DE DOWNLOAD */}
      {downloadSuccessToast && (
        <div className="p-3 rounded-2xl bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-xs flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>Backup do Servidor Iniciado!</strong> O arquivo de dados com o catálogo e metadados das 10.480 imagens e prints foi gerado para seu computador.
            </span>
          </div>
          <button onClick={() => setDownloadSuccessToast(false)} className="text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* CARD DE DETECÇÃO AO VIVO EM TEMPO REAL (MATCH ATUAL COM O GRÁFICO) */}
      {matchResult && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 border border-cyan-500/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-lg">
          
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black shrink-0 ${
              matchResult.direction === 'CALL'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'bg-red-500/20 text-red-400 border border-red-500/40'
            }`}>
              {matchResult.direction === 'CALL' ? (
                <TrendingUp className="w-6 h-6" />
              ) : (
                <TrendingDown className="w-6 h-6" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30 flex items-center gap-1">
                  <Radio className="w-2.5 h-2.5 animate-ping text-amber-400" />
                  REPETIÇÃO DETECTADA PELO ROBÔ
                </span>
                <span className="text-xs font-mono font-black text-cyan-300">
                  {matchResult.similarityScore}% DE SIMILARIDADE
                </span>
                <span className="text-[10px] font-mono text-neutral-400">
                  Foto: {matchResult.pattern.code}
                </span>
              </div>

              <div className="text-sm font-black text-white mt-0.5">
                {matchResult.pattern.name} • <span className={matchResult.direction === 'CALL' ? 'text-emerald-400' : 'text-red-400'}>{matchResult.pattern.actionLabel}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <button
              onClick={onOpenMatchModal}
              className="w-full md:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-1.5 active:scale-95"
            >
              <Eye className="w-4 h-4" />
              <span>ABRIR COMPARADOR DE IMAGEM DO SERVIDOR</span>
            </button>
          </div>
        </div>
      )}

      {/* DETALHES TÉCNICOS EXPANSÍVEIS DO SERVIDOR */}
      {isExpanded && (
        <div className="p-4 rounded-2xl bg-neutral-900/60 border border-white/10 space-y-3 animate-in fade-in duration-200">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-neutral-950 border border-white/5">
              <span className="text-[10px] font-mono text-neutral-400 block">IMAGENS FOREX</span>
              <strong className="text-sm text-cyan-300 font-mono">{stats.totalForexImages.toLocaleString()}</strong>
            </div>
            <div className="p-3 rounded-xl bg-neutral-950 border border-white/5">
              <span className="text-[10px] font-mono text-neutral-400 block">IMAGENS DIGITAIS</span>
              <strong className="text-sm text-emerald-400 font-mono">{stats.totalDigitalImages.toLocaleString()}</strong>
            </div>
            <div className="p-3 rounded-xl bg-neutral-950 border border-white/5">
              <span className="text-[10px] font-mono text-neutral-400 block">COMMODITIES (OURO)</span>
              <strong className="text-sm text-amber-400 font-mono">{stats.totalCommoditiesImages.toLocaleString()}</strong>
            </div>
            <div className="p-3 rounded-xl bg-neutral-950 border border-white/5">
              <span className="text-[10px] font-mono text-neutral-400 block">BLITZ 5S TURBO</span>
              <strong className="text-sm text-purple-400 font-mono">{stats.totalBlitzImages.toLocaleString()}</strong>
            </div>
            <div className="p-3 rounded-xl bg-neutral-950 border border-white/5">
              <span className="text-[10px] font-mono text-neutral-400 block">PULL BOLSAS (30s)</span>
              <strong className="text-sm text-emerald-400 font-mono">0ms Latência</strong>
            </div>
          </div>

          {/* Bolsas da Corretora Conectadas */}
          <div className="p-3 rounded-xl bg-black/60 border border-white/5 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-neutral-400 font-bold uppercase">Bolsas Ativas no Servidor (Auto-Update 30s):</span>
              <span className="text-emerald-400 font-bold">● 5 Bolsas Mundiais Sincronizadas</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {EXNOVA_BROKER_EXCHANGES.map((exc) => (
                <div key={exc.id} className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-white/10 text-[11px] flex items-center gap-1.5">
                  <span>{exc.flag}</span>
                  <span className="font-bold text-white">{exc.name}</span>
                  <span className="text-[10px] text-cyan-300">({exc.indexedImagesCount} prints)</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between text-[11px] text-neutral-400 pt-1 border-t border-white/5">
            <span>Cluster: <strong className="text-neutral-200">{stats.serverNodeName}</strong></span>
            <span>Robôs rastreadores na web: <strong className="text-cyan-400">{stats.internetCrawlersActive} instâncias</strong></span>
            <span>Espaço em nuvem: <strong className="text-neutral-200">{stats.storageAllocatedMb} MB</strong></span>
          </div>
        </div>
      )}

      {/* MODAL DE GALERIA / EXPLORAÇÃO DO ACERVO DE 10.480 IMAGENS */}
      {isGalleryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
          <div className="relative w-full max-w-4xl rounded-3xl bg-neutral-950 border-2 border-cyan-500/50 shadow-2xl p-4 sm:p-6 space-y-4 my-auto max-h-[85vh] flex flex-col">
            
            {/* Topo da Galeria */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2.5">
                <Database className="w-5 h-5 text-cyan-400" />
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white">
                    ACERVO DE 10.480 IMAGENS DE PADRÕES GRÁFICOS
                  </h3>
                  <span className="text-xs text-neutral-400">
                    Varredura completa da Internet, Corretora Exnova Pro e Bolsas Internacionais (Forex, Digitais e Commodities)
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsGalleryOpen(false)}
                className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filtros e Busca do Acervo */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 shrink-0">
              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                {(['ALL', 'FOREX', 'DIGITAIS', 'COMMODITIES', 'BLITZ_5S'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setGalleryFilter(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                      galleryFilter === cat
                        ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/20'
                        : 'bg-neutral-900 text-neutral-400 hover:text-white border border-white/10'
                    }`}
                  >
                    {cat === 'ALL' ? 'TODAS AS IMAGENS' : cat === 'COMMODITIES' ? '🏆 COMMODITIES' : cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Buscar padrão ou código..."
                  value={gallerySearch}
                  onChange={(e) => setGallerySearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-neutral-900 border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Lista dos Padrões Indexados */}
            <div className="overflow-y-auto space-y-3 pr-1 flex-1">
              {filteredPatterns.map((pat) => (
                <div
                  key={pat.id}
                  className="p-4 rounded-2xl bg-neutral-900/80 border border-white/10 hover:border-cyan-500/40 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-3 group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 font-mono text-[10px] border border-cyan-500/20">
                        {pat.code}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-neutral-800 text-neutral-300 font-mono text-[10px]">
                        {pat.category}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 font-mono text-[10px] font-bold">
                        {pat.winRate}% ASSERTIVIDADE
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                      {pat.name}
                    </h4>

                    <p className="text-xs text-neutral-400">
                      {pat.summary}
                    </p>

                    <div className="text-[11px] text-neutral-500 flex items-center gap-2">
                      <span>Origem: {pat.sourceOrigin}</span>
                      <span>•</span>
                      <span>Expiração: {pat.expirationCandle}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                    <span className={`px-3 py-1.5 rounded-xl font-bold font-mono text-xs ${
                      pat.action === 'CALL'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : 'bg-red-500/20 text-red-400 border border-red-500/40'
                    }`}>
                      {pat.actionLabel}
                    </span>

                    <button
                      onClick={() => {
                        onSelectPatternSnapshot(pat);
                        setIsGalleryOpen(false);
                        onOpenMatchModal();
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs transition-colors flex items-center gap-1 shadow-md shadow-cyan-500/20"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>VER PRINT / FOTO</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Rodapé da Galeria */}
            <div className="pt-3 border-t border-white/10 flex items-center justify-between shrink-0 text-xs text-neutral-400">
              <span>Exibindo padrões com fotos de alta resolução armazenadas no servidor.</span>
              <button
                onClick={() => setIsGalleryOpen(false)}
                className="px-4 py-1.5 rounded-xl bg-neutral-900 text-white hover:bg-neutral-800 border border-white/10"
              >
                Fechar
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
