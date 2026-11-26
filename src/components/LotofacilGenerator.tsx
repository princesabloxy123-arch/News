import React, { useState } from 'react';
import {
  Sparkles,
  Crown,
  Lock,
  Copy,
  Check,
  RotateCcw,
  Sliders,
  Share2,
  TrendingUp,
  Award,
  Zap,
  Info
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { LotofacilGame } from '../types';
import {
  generateSmartLotofacilGame,
  generateDesdobramentoVIP,
  LOTOFACIL_MOLDURA,
  LOTOFACIL_PRIMES,
  HISTORICAL_FREQUENCY,
  analyzeNumbers,
} from '../utils/lotofacil';

interface LotofacilGeneratorProps {
  isUserVip: boolean;
  onOpenVipModal: () => void;
  pixKey: string;
}

export const LotofacilGenerator: React.FC<LotofacilGeneratorProps> = ({
  isUserVip,
  onOpenVipModal,
  pixKey,
}) => {
  const [totalNumbers, setTotalNumbers] = useState<number>(15);
  const [strategy, setStrategy] = useState<'balanced' | 'hot' | 'ai' | 'desdobramento'>('balanced');
  const [gamesCount, setGamesCount] = useState<number>(3);
  const [games, setGames] = useState<LotofacilGame[]>([]);
  const [selectedBall, setSelectedBall] = useState<number | null>(null);
  const [fixedNumbers, setFixedNumbers] = useState<number[]>([]);
  const [excludedNumbers, setExcludedNumbers] = useState<number[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<{ analysis: string; tip: string } | null>(null);

  // Checker / Simulation
  const [simulatedDraw, setSimulatedDraw] = useState<number[] | null>(null);
  const [checkResults, setCheckResults] = useState<{ [gameId: string]: number }>({});

  const handleToggleFixed = (num: number) => {
    if (excludedNumbers.includes(num)) {
      setExcludedNumbers((prev) => prev.filter((n) => n !== num));
    }
    if (fixedNumbers.includes(num)) {
      setFixedNumbers((prev) => prev.filter((n) => n !== num));
    } else {
      if (fixedNumbers.length >= 10) return;
      setFixedNumbers((prev) => [...prev, num]);
    }
  };

  const handleToggleExcluded = (num: number) => {
    if (fixedNumbers.includes(num)) {
      setFixedNumbers((prev) => prev.filter((n) => n !== num));
    }
    if (excludedNumbers.includes(num)) {
      setExcludedNumbers((prev) => prev.filter((n) => n !== num));
    } else {
      if (excludedNumbers.length >= 8) return;
      setExcludedNumbers((prev) => [...prev, num]);
    }
  };

  const handleGenerate = async () => {
    // Non-VIP limit
    if (!isUserVip && (strategy === 'ai' || strategy === 'desdobramento' || totalNumbers > 15)) {
      onOpenVipModal();
      return;
    }

    if (strategy === 'ai') {
      setLoadingAi(true);
      try {
        const res = await fetch('/api/ai/lotofacil', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fixedNumbers, excludedNumbers }),
        });
        const data = await res.json();
        if (data.suggestedNumbers) {
          const stats = analyzeNumbers(data.suggestedNumbers);
          const aiGame: LotofacilGame = {
            id: 'ai_' + Date.now(),
            numbers: data.suggestedNumbers,
            evenCount: stats.evenCount,
            oddCount: stats.oddCount,
            sum: stats.sum,
            primesCount: stats.primesCount,
            molduraCount: stats.molduraCount,
            aiScore: 99,
            strategy: 'IA Gemini • Preditiva VIP',
            createdAt: new Date().toISOString(),
          };
          setGames([aiGame]);
          setAiAnalysis({
            analysis: data.analysis,
            tip: data.tip,
          });
        }
      } catch {
        const fallback = generateSmartLotofacilGame({
          totalNumbers,
          strategy: 'ai',
          fixedNumbers,
          excludedNumbers,
        });
        setGames([fallback]);
      } finally {
        setLoadingAi(false);
      }
      return;
    }

    if (strategy === 'desdobramento') {
      // Pick 17 base numbers
      const basePool = [1, 2, 4, 5, 8, 9, 10, 11, 13, 14, 15, 17, 20, 22, 23, 24, 25];
      const desdobrados = generateDesdobramentoVIP(basePool, gamesCount);
      setGames(desdobrados);
      setAiAnalysis({
        analysis: `Desdobramento com ${basePool.length} dezenas fechadas garantindo prêmios múltiplos nos concursos da Caixa.`,
        tip: 'Jogue todos os volantes gerados em conjunto para manter a cobertura de 14 e 15 pontos.',
      });
      return;
    }

    // Standard smart generator
    const newGames: LotofacilGame[] = [];
    const count = isUserVip ? gamesCount : 1;
    for (let i = 0; i < count; i++) {
      newGames.push(
        generateSmartLotofacilGame({
          totalNumbers,
          strategy,
          fixedNumbers,
          excludedNumbers,
        })
      );
    }
    setGames(newGames);
  };

  const handleCopyGame = (game: LotofacilGame) => {
    const formatted = game.numbers.map((n) => n.toString().padStart(2, '0')).join(' - ');
    navigator.clipboard.writeText(`Lotofácil Portal News AP: ${formatted}`);
    setCopiedId(game.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleShareWhatsapp = (game: LotofacilGame) => {
    const formatted = game.numbers.map((n) => n.toString().padStart(2, '0')).join(' - ');
    const text = encodeURIComponent(
      `🍀 Palpite Lotofácil VIP gerado no Portal News AP:\n\n${formatted}\n\nEstatísticas: ${game.evenCount} Pares, ${game.oddCount} Ímpares, Soma: ${game.sum}\nScore IA: ${game.aiScore}%\n\nAcesse: https://www.portalnews-ap.com.br`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const handleSimulateDraw = () => {
    // Generate realistic winning 15 numbers
    const simulated = generateSmartLotofacilGame({ strategy: 'balanced' }).numbers;
    setSimulatedDraw(simulated);

    const results: { [id: string]: number } = {};
    let highestHits = 0;

    games.forEach((g) => {
      const hits = g.numbers.filter((n) => simulated.includes(n)).length;
      results[g.id] = hits;
      if (hits > highestHits) highestHits = hits;
    });

    setCheckResults(results);

    if (highestHits >= 13) {
      confetti({ particleCount: 90, spread: 60 });
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 py-6">
      
      {/* Header Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-emerald-950 via-neutral-900 to-amber-950 p-6 sm:p-8 border border-emerald-500/30 shadow-2xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              SISTEMA EXCLUSIVO PORTAL NEWS AP & LOTERIAS
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Gerador Inteligente da Lotofácil VIP
            </h2>
            <p className="text-neutral-300 text-sm sm:text-base leading-relaxed">
              Algoritmo de alta precisão calibrado com histórico oficial da Caixa, filtros de probabilidade (Pares/Ímpares, Moldura, Primos, Fibonacci) e análise preditiva por Inteligência Artificial.
            </p>
          </div>

          <div className="shrink-0 flex flex-col items-end gap-2 w-full md:w-auto">
            {isUserVip ? (
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-amber-500/20 border border-amber-500/50 text-amber-300 font-bold text-sm shadow-lg">
                <Crown className="w-4 h-4 text-amber-400" />
                ACESSO VIP ILIMITADO ATIVO
              </div>
            ) : (
              <button
                onClick={onOpenVipModal}
                className="w-full sm:w-auto px-5 py-3 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-extrabold rounded-2xl text-sm shadow-xl shadow-amber-950/50 flex items-center justify-center gap-2 transition-all hover:scale-102"
              >
                <Crown className="w-4 h-4" />
                Desbloquear Pacote VIP (PIX: {pixKey})
              </button>
            )}
            <span className="text-[11px] text-neutral-400">
              {isUserVip ? 'Todos os desdobramentos liberados' : '1 teste básico grátis • Pacote VIP completo liberado com senha'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid & Configuration Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive 25-Ball Grid & Filters (5 cols) */}
        <div className="lg:col-span-5 bg-neutral-900 border border-neutral-800 rounded-3xl p-5 sm:p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                Volante Interativo (1 a 25)
              </h3>
              <p className="text-xs text-neutral-400">
                Fixe números favoritos ou exclua números improváveis
              </p>
            </div>
            {(fixedNumbers.length > 0 || excludedNumbers.length > 0) && (
              <button
                onClick={() => {
                  setFixedNumbers([]);
                  setExcludedNumbers([]);
                }}
                className="text-xs text-neutral-400 hover:text-white flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Limpar
              </button>
            )}
          </div>

          {/* 5x5 Matrix of balls */}
          <div className="grid grid-cols-5 gap-2.5 max-w-sm mx-auto">
            {Array.from({ length: 25 }, (_, i) => i + 1).map((num) => {
              const isFixed = fixedNumbers.includes(num);
              const isExcluded = excludedNumbers.includes(num);
              const isMoldura = LOTOFACIL_MOLDURA.includes(num);
              const isPrime = LOTOFACIL_PRIMES.includes(num);
              const isHot = HISTORICAL_FREQUENCY[num]?.hot;

              let ballClasses = 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700 border-neutral-700';
              if (isFixed) {
                ballClasses = 'bg-emerald-600 text-white border-emerald-400 shadow-md shadow-emerald-900/50 scale-105';
              } else if (isExcluded) {
                ballClasses = 'bg-red-950/80 text-red-400 border-red-800 line-through opacity-70';
              }

              return (
                <div key={num} className="relative group flex flex-col items-center">
                  <button
                    onClick={() => {
                      // Click cycle: Normal -> Fixed -> Excluded -> Normal
                      if (!isFixed && !isExcluded) {
                        handleToggleFixed(num);
                      } else if (isFixed) {
                        handleToggleExcluded(num);
                      } else {
                        setExcludedNumbers((prev) => prev.filter((n) => n !== num));
                      }
                      setSelectedBall(num);
                    }}
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm border transition-all ${ballClasses}`}
                  >
                    {num.toString().padStart(2, '0')}
                  </button>

                  {/* Micro indicator dots */}
                  <div className="flex gap-1 mt-1">
                    {isHot && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title="Número Quente" />}
                    {isMoldura && <span className="w-1.5 h-1.5 rounded-full bg-blue-400" title="Moldura" />}
                    {isPrime && <span className="w-1.5 h-1.5 rounded-full bg-purple-400" title="Primo" />}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="grid grid-cols-3 gap-2 text-[11px] text-neutral-400 bg-neutral-950/70 p-3 rounded-xl border border-neutral-800/80">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span>Número Quente</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
              <span>Borda/Moldura</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
              <span>Número Primo</span>
            </div>
          </div>

          <div className="text-xs text-neutral-400 space-y-1">
            <div className="flex justify-between">
              <span>Fixos Selecionados:</span>
              <span className="text-emerald-400 font-bold">{fixedNumbers.length} / 10</span>
            </div>
            <div className="flex justify-between">
              <span>Excluídos:</span>
              <span className="text-red-400 font-bold">{excludedNumbers.length} / 8</span>
            </div>
          </div>
        </div>

        {/* Right Column: Generator Controls & Generated Tickets (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Controls Box */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Strategy Selector */}
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1.5 uppercase tracking-wider">
                  Estratégia de Probabilidade
                </label>
                <select
                  value={strategy}
                  onChange={(e) => setStrategy(e.target.value as any)}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                >
                  <option value="balanced">Equilíbrio Caixa (Pares / Ímpares)</option>
                  <option value="hot">Frequência Quente (Mais Sorteados)</option>
                  <option value="ai">⭐ IA Gemini Preditiva (Exclusivo VIP)</option>
                  <option value="desdobramento">🔒 Desdobramento Fechado (Exclusivo VIP)</option>
                </select>
              </div>

              {/* Total Numbers */}
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1.5 uppercase tracking-wider">
                  Quantidade de Dezenas
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[15, 16, 17, 18].map((qty) => {
                    const isLocked = !isUserVip && qty > 15;
                    return (
                      <button
                        key={qty}
                        disabled={isLocked}
                        onClick={() => setTotalNumbers(qty)}
                        className={`py-2 text-xs font-bold rounded-xl border transition-all flex items-center justify-center gap-1 ${
                          totalNumbers === qty
                            ? 'bg-amber-500 text-black border-amber-400'
                            : isLocked
                            ? 'bg-neutral-950 text-neutral-600 border-neutral-800 cursor-not-allowed'
                            : 'bg-neutral-950 text-neutral-300 border-neutral-800 hover:bg-neutral-800'
                        }`}
                      >
                        {qty} {isLocked && <Lock className="w-3 h-3 text-amber-500/70" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Quantity of Games */}
            <div className="flex items-center justify-between border-t border-neutral-800 pt-4">
              <span className="text-xs text-neutral-300 font-medium">
                Quantos volantes gerar de uma vez:
              </span>
              <div className="flex gap-2">
                {[1, 3, 5, 10].map((c) => (
                  <button
                    key={c}
                    disabled={!isUserVip && c > 1}
                    onClick={() => setGamesCount(c)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                      gamesCount === c
                        ? 'bg-emerald-600 text-white border-emerald-500'
                        : !isUserVip && c > 1
                        ? 'bg-neutral-950 text-neutral-600 border-neutral-800 cursor-not-allowed'
                        : 'bg-neutral-950 text-neutral-300 border-neutral-800 hover:bg-neutral-800'
                    }`}
                  >
                    {c} {c === 1 ? 'Jogo' : 'Jogos'} {!isUserVip && c > 1 && '🔒'}
                  </button>
                ))}
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={loadingAi}
              className="w-full py-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-400 text-white font-extrabold rounded-2xl shadow-xl shadow-emerald-950/60 transition-all flex items-center justify-center gap-2 text-base active:scale-98"
            >
              {loadingAi ? (
                <>
                  <Zap className="w-5 h-5 animate-spin text-amber-400" />
                  <span>Calculando Combinação com IA Gemini...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-amber-300" />
                  <span>Gerar Palpite Inteligente {strategy === 'ai' ? 'com IA' : ''}</span>
                </>
              )}
            </button>
          </div>

          {/* AI Tip / Analysis Banner */}
          {aiAnalysis && (
            <div className="p-4 bg-gradient-to-r from-emerald-950/50 to-neutral-900 border border-emerald-500/30 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Análise Preditiva da Inteligência Artificial
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed">
                {aiAnalysis.analysis}
              </p>
              {aiAnalysis.tip && (
                <div className="text-[11px] text-amber-300 font-medium bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">
                  💡 <strong>Dica de Ouro:</strong> {aiAnalysis.tip}
                </div>
              )}
            </div>
          )}

          {/* Generated Games List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                Jogos Prontos ({games.length})
              </h3>
              {games.length > 0 && (
                <button
                  onClick={handleSimulateDraw}
                  className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-amber-400 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  Simular Sorteio e Conferir
                </button>
              )}
            </div>

            {simulatedDraw && (
              <div className="p-3 bg-neutral-950 border border-amber-500/40 rounded-xl text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-400">Resultado Sorteado Simulado:</span>
                  <span className="text-[11px] text-neutral-400">Confira seus acertos abaixo</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {simulatedDraw.map((n) => (
                    <span
                      key={n}
                      className="w-7 h-7 rounded-lg bg-amber-500 text-black font-bold flex items-center justify-center text-xs"
                    >
                      {n.toString().padStart(2, '0')}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {games.length === 0 ? (
              <div className="p-8 text-center bg-neutral-900/60 border border-dashed border-neutral-800 rounded-2xl space-y-2">
                <p className="text-neutral-400 text-sm">
                  Nenhum jogo gerado ainda. Clique no botão acima para calcular seus palpites matemáticos.
                </p>
                <span className="text-xs text-neutral-500">
                  Totalmente integrado com a Sala VIP do Portal News AP.
                </span>
              </div>
            ) : (
              games.map((game, idx) => {
                const hits = checkResults[game.id];

                return (
                  <div
                    key={game.id}
                    className="p-5 bg-neutral-900 border border-neutral-800 rounded-2xl space-y-4 hover:border-neutral-700 transition-all shadow-lg"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 font-mono font-bold text-xs border border-amber-500/20">
                          Jogo #{idx + 1}
                        </span>
                        <span className="text-xs text-neutral-400">{game.strategy}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          {game.aiScore}% Equilíbrio
                        </span>

                        {hits !== undefined && (
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-bold ${
                              hits >= 14
                                ? 'bg-amber-500 text-black animate-pulse'
                                : hits >= 11
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-neutral-800 text-neutral-400'
                            }`}
                          >
                            {hits} Acertos {hits >= 11 ? '🏆 Premiado!' : ''}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Ball Row */}
                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                      {game.numbers.map((num) => {
                        const isSimulatedHit = simulatedDraw && simulatedDraw.includes(num);

                        return (
                          <span
                            key={num}
                            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm transition-all shadow-sm ${
                              isSimulatedHit
                                ? 'bg-emerald-500 text-black ring-2 ring-emerald-300 font-black scale-105'
                                : 'bg-neutral-800 text-white border border-neutral-700'
                            }`}
                          >
                            {num.toString().padStart(2, '0')}
                          </span>
                        );
                      })}
                    </div>

                    {/* Statistics Micro-Bar */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-neutral-400 bg-neutral-950 p-2.5 rounded-xl border border-neutral-800/80">
                      <div>
                        Pares / Ímpares:{' '}
                        <span className="text-white font-semibold">
                          {game.evenCount}P / {game.oddCount}I
                        </span>
                      </div>
                      <div>
                        Soma:{' '}
                        <span
                          className={`font-semibold ${
                            game.sum >= 180 && game.sum <= 215 ? 'text-emerald-400' : 'text-neutral-300'
                          }`}
                        >
                          {game.sum}
                        </span>
                      </div>
                      <div>
                        Moldura:{' '}
                        <span className="text-white font-semibold">{game.molduraCount} dezenas</span>
                      </div>
                      <div>
                        Primos:{' '}
                        <span className="text-white font-semibold">{game.primesCount} dezenas</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-2 pt-1 border-t border-neutral-800/60">
                      <button
                        onClick={() => handleCopyGame(game)}
                        className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
                      >
                        {copiedId === game.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-400">Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copiar Jogo</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleShareWhatsapp(game)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 text-xs font-medium flex items-center gap-1.5 transition-colors border border-emerald-500/20"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Enviar no WhatsApp</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
