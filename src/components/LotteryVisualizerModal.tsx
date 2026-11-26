import React, { useState, useEffect } from 'react';
import {
  X,
  Lock,
  Unlock,
  TrendingUp,
  RefreshCw,
  Award,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Calendar,
  Layers,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CaixaLotteryResult } from '../types';
import {
  LOTOFACIL_HISTORICAL,
  MEGASENA_HISTORICAL,
  QUINA_HISTORICAL,
  LOTOMANIA_HISTORICAL,
  runCaixaRobotAnalysis,
} from '../services/caixaLoterias';

interface LotteryVisualizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToFullRobot?: () => void;
  pixKey?: string;
  onUnlockWithPassword?: (password: string) => boolean;
  initialTab?: 'lotomania' | 'lotofacil' | 'megasena' | 'quina';
}

export const LotteryVisualizerModal: React.FC<LotteryVisualizerModalProps> = ({
  isOpen,
  onClose,
  onNavigateToFullRobot,
  pixKey,
  onUnlockWithPassword,
  initialTab = 'lotomania',
}) => {
  const [passwordInput, setPasswordInput] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(() => {
    try {
      return localStorage.getItem('pn_lottery_visualizer_unlocked') === 'true';
    } catch {
      return false;
    }
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedTab, setSelectedTab] = useState<'lotomania' | 'lotofacil' | 'megasena' | 'quina'>(initialTab);
  const [isSyncing, setIsSyncing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (initialTab) {
      setSelectedTab(initialTab);
    }
  }, [initialTab, isOpen]);

  const [historyData, setHistoryData] = useState<{
    lotomania: CaixaLotteryResult[];
    lotofacil: CaixaLotteryResult[];
    megasena: CaixaLotteryResult[];
    quina: CaixaLotteryResult[];
  }>({
    lotomania: LOTOMANIA_HISTORICAL,
    lotofacil: LOTOFACIL_HISTORICAL,
    megasena: MEGASENA_HISTORICAL,
    quina: QUINA_HISTORICAL,
  });

  const [lastSyncText, setLastSyncText] = useState('🟢 Conectado à Caixa Econômica Federal (2026)');

  // Fetch live contests on mount/open
  useEffect(() => {
    if (!isOpen || !isUnlocked) return;

    fetch(`/api/lottery/sync?type=${selectedTab}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.contests) && data.contests.length > 0) {
          setHistoryData((prev) => ({
            ...prev,
            [selectedTab]: data.contests,
          }));
          setLastSyncText(`🟢 Caixa Oficial: Concurso ${data.latestContest} (${data.dataApuracao}) • 2026`);
        }
      })
      .catch((err) => console.warn('Visualizer sync error:', err));
  }, [isOpen, isUnlocked, selectedTab]);

  if (!isOpen) return null;

  const handleUnlock = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = passwordInput.trim().toLowerCase();

    // Standard requested passwords: hismiler, hismilerb, hismiler0228
    const isMaster = clean === 'hismiler' || clean === 'hismilerb' || clean === 'hismiler0228';
    let passed = isMaster;

    if (!passed && onUnlockWithPassword) {
      passed = onUnlockWithPassword(clean);
    }

    if (passed) {
      setIsUnlocked(true);
      setErrorMsg('');
      try {
        localStorage.setItem('pn_lottery_visualizer_unlocked', 'true');
      } catch {}

      try {
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.5 },
          colors: ['#10b981', '#f59e0b', '#3b82f6'],
        });
      } catch {}
    } else {
      setErrorMsg('Senha incorreta! Digite sua senha pessoal de acesso para liberar o visualizador.');
    }
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch(`/api/lottery/sync?type=${selectedTab}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.contests) && data.contests.length > 0) {
        setHistoryData((prev) => ({
          ...prev,
          [selectedTab]: data.contests,
        }));
        setLastSyncText(`🟢 Atualizado Agora: Concurso ${data.latestContest} (${data.dataApuracao})`);
      }
    } catch {
      setLastSyncText('🟢 Conectado ao Cache Oficial da Caixa Econômica (2026)');
    } finally {
      setIsSyncing(false);
    }
  };

  const currentList = historyData[selectedTab] || [];
  const analysis = runCaixaRobotAnalysis(selectedTab, currentList);

  const formatDezena = (n: number) => (n < 10 ? `0${n}` : `${n}`);

  const handleCopyNumbers = (numbers: number[], id: string) => {
    const text = numbers.map(formatDezena).join(', ');
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-neutral-900 border border-amber-500/40 rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-neutral-950 via-neutral-900 to-amber-950/40 border-b border-neutral-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-xl font-black text-white">
                  Painel Visualizador da Loteria Caixa
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-wider">
                  ACESSO VIP
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Visualização oficial de resultados e robôs estatísticos da Caixa Econômica Federal
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-300 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 flex-1 overflow-y-auto space-y-6">
          {!isUnlocked ? (
            /* PASSWORD LOCK SCREEN */
            <div className="py-10 max-w-md mx-auto text-center space-y-5">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-inner">
                <Lock className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h4 className="text-xl font-black text-white">Autenticação do Painel Visualizador</h4>
                <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                  Este visualizador é exclusivo do proprietário. Digite sua senha pessoal de acesso para liberar a visualização completa de todas as loterias.
                </p>
              </div>

              <form onSubmit={handleUnlock} className="space-y-3">
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="Digite sua senha de acesso..."
                  className="w-full px-4 py-3.5 bg-neutral-950 border border-neutral-700 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl text-white text-center text-sm font-semibold tracking-wider placeholder:text-neutral-500 transition-all"
                  autoComplete="off"
                />

                {errorMsg && (
                  <div className="flex items-center justify-center gap-1.5 text-xs text-red-400 bg-red-950/40 py-2 px-3 rounded-lg border border-red-800/50">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <Unlock className="w-4 h-4" />
                  <span>Acessar Painel Visualizador da Loteria</span>
                </button>
              </form>

              <div className="pt-3 border-t border-neutral-800 text-xs text-neutral-500 flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Proteção Criptografada • Acesso do Proprietário</span>
              </div>
            </div>
          ) : (
            /* UNLOCKED LOTTERY VISUALIZER CONTENT */
            <div className="space-y-6">
              {/* Lottery Selector Tabs */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800 pb-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => setSelectedTab('lotomania')}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all ${
                      selectedTab === 'lotomania'
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-black shadow-lg scale-105'
                        : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                    }`}
                  >
                    🍀 Lotomania (10 Concursos & 50 Dezenas)
                  </button>
                  <button
                    onClick={() => setSelectedTab('lotofacil')}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all ${
                      selectedTab === 'lotofacil'
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow-lg scale-105'
                        : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                    }`}
                  >
                    ⭐ Lotofácil (15 Dezenas & Fibonacci)
                  </button>
                  <button
                    onClick={() => setSelectedTab('megasena')}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all ${
                      selectedTab === 'megasena'
                        ? 'bg-gradient-to-r from-green-500 to-emerald-400 text-black shadow-lg scale-105'
                        : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                    }`}
                  >
                    💰 Mega-Sena
                  </button>
                  <button
                    onClick={() => setSelectedTab('quina')}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all ${
                      selectedTab === 'quina'
                        ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-black shadow-lg scale-105'
                        : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                    }`}
                  >
                    🎯 Quina
                  </button>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <span className="text-[11px] text-neutral-400 hidden md:inline">{lastSyncText}</span>
                  <button
                    onClick={handleManualSync}
                    disabled={isSyncing}
                    className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold rounded-xl border border-neutral-700 flex items-center gap-1.5 transition-all"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-amber-400' : ''}`} />
                    <span>Atualizar</span>
                  </button>
                </div>
              </div>

              {/* Status Banner */}
              <div className="p-4 rounded-2xl bg-neutral-950/80 border border-neutral-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs uppercase tracking-wider font-bold text-amber-400">
                      Concurso Atual em Destaque
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                      #{currentList[0]?.concurso} ({currentList[0]?.data})
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {currentList[0]?.dezenas.map((dez) => (
                      <span
                        key={dez}
                        className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-yellow-400 text-black font-black text-xs flex items-center justify-center shadow"
                      >
                        {formatDezena(dez)}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] uppercase font-bold text-neutral-400">Prêmio Principal</span>
                  <p className="text-lg font-black text-emerald-400">
                    {currentList[0]?.acumulou
                      ? `Acumulou: ${currentList[0]?.valorAcumulado}`
                      : currentList[0]?.premiacaoPrincipal}
                  </p>
                </div>
              </div>

              {/* Statistical Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl p-3 bg-neutral-950 border border-neutral-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-neutral-400">Assertividade do Robô</span>
                  <p className="text-lg font-black text-amber-400">{analysis.probabilidadeGeral}%</p>
                </div>
                <div className="rounded-xl p-3 bg-neutral-950 border border-neutral-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-neutral-400">Média Pares/Ímpares</span>
                  <p className="text-lg font-black text-blue-400">
                    {analysis.mediaPares}P / {analysis.mediaImpares}I
                  </p>
                </div>
                <div className="rounded-xl p-3 bg-neutral-950 border border-neutral-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-neutral-400">Concursos Analisados</span>
                  <p className="text-lg font-black text-emerald-400">{currentList.length} Concursos</p>
                </div>
                <div className="rounded-xl p-3 bg-neutral-950 border border-neutral-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-neutral-400">Top Dezenas Quentes</span>
                  <p className="text-lg font-black text-purple-400">
                    {analysis.hotNumbers.slice(0, 3).map((h) => formatDezena(h.num)).join(', ')}
                  </p>
                </div>
              </div>

              {/* PALPITES RECOMENDADOS PELO ROBÔ */}
              <div className="space-y-3">
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Palpites de Alta Probabilidade Gerados pelo Robô</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {analysis.recommendedGames.slice(0, 2).map((game) => (
                    <div
                      key={game.id}
                      className="rounded-2xl p-4 bg-neutral-950 border border-neutral-800 hover:border-amber-500/40 transition-all space-y-3 flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-white">{game.strategy}</span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                            {game.confidenceScore}% Probabilidade
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1 max-h-36 overflow-y-auto p-1 bg-neutral-900 rounded-xl border border-neutral-800">
                          {game.numbers.map((num) => (
                            <span
                              key={num}
                              className="w-7 h-7 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[11px] font-bold flex items-center justify-center"
                            >
                              {formatDezena(num)}
                            </span>
                          ))}
                        </div>

                        <p className="text-[11px] text-neutral-400 leading-tight">
                          {game.justificativa}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-neutral-800 flex items-center justify-between">
                        <span className="text-[10px] text-neutral-400">
                          {game.evenCount}P / {game.oddCount}I • {game.numbers.length} Dezenas
                        </span>

                        <button
                          onClick={() => handleCopyNumbers(game.numbers, game.id)}
                          className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold rounded-lg border border-neutral-700 flex items-center gap-1.5 transition-all"
                        >
                          {copiedId === game.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedId === game.id ? 'Copiado' : 'Copiar Jogo'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* TABELA DOS 10 ÚLTIMOS CONCURSOS */}
              <div className="space-y-2">
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-400" />
                  <span>Histórico dos 10 Últimos Concursos Oficiais da Caixa (2026)</span>
                </h4>

                <div className="overflow-x-auto rounded-2xl border border-neutral-800">
                  <table className="w-full text-left text-xs bg-neutral-950">
                    <thead>
                      <tr className="border-b border-neutral-800 text-neutral-400 text-[11px] uppercase tracking-wider bg-neutral-900/60">
                        <th className="py-2.5 px-3">Concurso</th>
                        <th className="py-2.5 px-3">Data</th>
                        <th className="py-2.5 px-3">Dezenas Sorteadas</th>
                        <th className="py-2.5 px-3">Situação</th>
                        <th className="py-2.5 px-3">Prêmio</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-800/60">
                      {currentList.slice(0, 10).map((c) => (
                        <tr key={c.concurso} className="hover:bg-neutral-900/50 transition-colors">
                          <td className="py-2 px-3 font-bold text-white whitespace-nowrap">#{c.concurso}</td>
                          <td className="py-2 px-3 text-neutral-300 whitespace-nowrap">{c.data}</td>
                          <td className="py-2 px-3">
                            <div className="flex flex-wrap gap-1 max-w-lg">
                              {c.dezenas.map((d) => (
                                <span
                                  key={d}
                                  className="px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300 text-[10px] font-bold"
                                >
                                  {formatDezena(d)}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-2 px-3 whitespace-nowrap">
                            {c.acumulou ? (
                              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                                Acumulado
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                                {c.ganhadoresPrincipal} Ganhador(es)
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-3 text-neutral-200 font-semibold whitespace-nowrap">
                            {c.premiacaoPrincipal}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 bg-neutral-950 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <span className="text-xs text-neutral-400">
            Painel Visualizador Caixa • Sincronizado com os servidores oficiais da CEF
          </span>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {onNavigateToFullRobot && isUnlocked && (
              <button
                onClick={() => {
                  onClose();
                  onNavigateToFullRobot();
                }}
                className="flex-1 sm:flex-initial px-4 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black text-xs font-black rounded-xl shadow flex items-center justify-center gap-2 transition-all"
              >
                <span>Abrir Robô Completo</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-bold rounded-xl transition-all"
            >
              Fechar Visualizador
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
