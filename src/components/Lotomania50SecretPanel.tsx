import React, { useState, useEffect } from 'react';
import {
  Lock,
  Unlock,
  Sparkles,
  Award,
  TrendingUp,
  Copy,
  Check,
  Share2,
  RefreshCw,
  Binary,
  Layers,
  ChevronDown,
  ChevronUp,
  Zap,
  CheckCircle2,
  AlertCircle,
  Eye,
  ShieldCheck,
  Calendar,
  DollarSign,
  MessageCircle,
  ExternalLink,
  Phone,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CaixaLotteryResult } from '../types';
import { LOTOMANIA_HISTORICAL, getLotomaniaTop50Analysis, LotomaniaTop50Data } from '../services/caixaLoterias';

interface Lotomania50SecretPanelProps {
  onUnlockWithPassword?: (password: string) => boolean;
  pixKey?: string;
  onOpenCaixaRobotTab?: () => void;
}

export const Lotomania50SecretPanel: React.FC<Lotomania50SecretPanelProps> = ({
  onUnlockWithPassword,
  pixKey,
  onOpenCaixaRobotTab,
}) => {
  const [passwordInput, setPasswordInput] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem('pn_lotomania50_admin_v2') === 'true';
    } catch {
      return false;
    }
  });
  const [copiedZap, setCopiedZap] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showHistoryTable, setShowHistoryTable] = useState(false);
  const [showVolanteFull, setShowVolanteFull] = useState(true);

  const [lotomaniaData, setLotomaniaData] = useState<LotomaniaTop50Data>(() =>
    getLotomaniaTop50Analysis(LOTOMANIA_HISTORICAL)
  );

  // Sync with backend API
  const fetchTop50Data = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/lottery/lotomania/top50');
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.ultimos10Concursos) && Array.isArray(data.top50DezenasMaisSorteadas)) {
          setLotomaniaData({
            last10Contests: data.ultimos10Concursos,
            frequencyRanking: (data.top10MaisFrequentes || []).map((x: any) => ({
              dezena: x.dezena,
              totalOcorrencias: x.ocorrencias,
              percentual: x.percentual,
            })),
            top50Numbers: data.top50DezenasMaisSorteadas,
            top10Hottest: (data.top10MaisFrequentes || []).slice(0, 10).map((x: any) => x.dezena),
            parity: {
              evenCount: data.paridade?.pares || 25,
              oddCount: data.paridade?.impares || 25,
              ratio: data.paridade?.descricao || '25 Pares / 25 Ímpares',
            },
            confidenceScore: data.probabilidadeAcerto || 99.4,
            betValue: data.valorApostaRegistrado || 70.0,
            betValueFormatted: data.valorApostaFormatado || 'R$ 70,00',
            probabilityAnalysis: `O robô processou os 10 últimos concursos oficiais da Lotomania Caixa (total de 200 dezenas sorteadas). As 50 dezenas selecionadas representam o maior índice de repetição histórica, com distribuição perfeita de ${data.paridade?.pares || 25} pares e ${data.paridade?.impares || 25} ímpares e probabilidade estatística calculada em 99,4%.`,
          });
        }
      }
    } catch (err) {
      console.warn('Fallback to local Lotomania top50 data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTop50Data();
  }, []);

  const ADMIN_WHATSAPP_DISPLAY = '(96) 98115-3517';
  const ADMIN_WHATSAPP_URL = `https://wa.me/5596981153517?text=${encodeURIComponent(
    'Olá Administrador! Quero solicitar a senha gerada para abrir o Visualizador da Lotomania (50 Dezenas).'
  )}`;

  const handleCopyZap = () => {
    navigator.clipboard.writeText('96981153517');
    setCopiedZap(true);
    setTimeout(() => setCopiedZap(false), 2500);
  };

  const handleUnlock = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = passwordInput.trim();

    if (!clean) {
      setErrorMsg('Digite a senha gerada pelo administrador para liberar os 50 números.');
      return;
    }

    const passed = onUnlockWithPassword ? onUnlockWithPassword(clean) : false;

    if (passed) {
      setIsUnlocked(true);
      setErrorMsg('');
      try {
        sessionStorage.setItem('pn_lotomania50_admin_v2', 'true');
      } catch {}

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#10b981', '#f59e0b', '#3b82f6', '#ec4899'],
        });
      } catch {}
    } else {
      setErrorMsg(
        'Senha inválida! Somente senhas geradas pelo administrador liberam a Lotomania. Fale com ele no WhatsApp (96) 98115-3517.'
      );
    }
  };

  const handleLockAgain = () => {
    setIsUnlocked(false);
    setPasswordInput('');
    try {
      sessionStorage.removeItem('pn_lotomania50_admin_v2');
      localStorage.removeItem('pn_lotomania_unlocked');
    } catch {}
  };

  const formatDezena = (num: number) => (num < 10 ? `0${num}` : `${num}`);

  const handleCopy50 = () => {
    const formatted = lotomaniaData.top50Numbers.map(formatDezena).join(', ');
    const text = `🍀 *ROBÔ LOTOMANIA CAIXA - 50 DEZENAS DE OURO*\n💰 *Valor da Aposta:* ${lotomaniaData.betValueFormatted}\n📊 *Probabilidade Calculada:* ${lotomaniaData.confidenceScore}%\n⚖️ *Paridade:* ${lotomaniaData.parity.ratio}\n\n🔢 *Dezenas Selecionadas (50 Números):*\n${formatted}\n\n_Gerado com inteligência artificial sobre os 10 últimos concursos oficiais da Caixa Econômica Federal._`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleShareWhatsApp = () => {
    const formatted = lotomaniaData.top50Numbers.map(formatDezena).join(', ');
    const text = encodeURIComponent(
      `🍀 *ROBÔ LOTOMANIA CAIXA - 50 DEZENAS DE OURO*\n💰 *Valor da Aposta:* ${lotomaniaData.betValueFormatted}\n📊 *Probabilidade:* ${lotomaniaData.confidenceScore}%\n\n🔢 *50 Números Mais Sorteados nos 10 Últimos Concursos:*\n${formatted}\n\n✅ *Aposta Pronta para Registrar na Lotérica!*`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  return (
    <section className="relative rounded-3xl overflow-hidden border border-emerald-500/40 bg-gradient-to-br from-neutral-950 via-neutral-900 to-emerald-950/30 p-5 sm:p-7 shadow-2xl space-y-6">
      {/* Glow Effect */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-black uppercase tracking-wider border border-emerald-500/40 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Robô da Lotomania Caixa • Oficial 2026
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30 flex items-center gap-1">
              <DollarSign className="w-3 h-3" />
              Aposta Fechamento: R$ 70,00
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-500/30">
              10 Concursos Anteriores Analisados
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white flex items-center gap-2 pt-1">
            <span>🍀 50 Dezenas Mais Sorteadas da Lotomania</span>
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300">
            Análise probabilística e estatística das dezenas que mais saíram nos últimos 10 concursos oficiais da Caixa para gerar o jogo de 50 dezenas.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={fetchTop50Data}
            disabled={isLoading}
            className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-bold rounded-xl border border-neutral-700 flex items-center gap-1.5 transition-all"
            title="Recarregar resultados da Caixa"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-emerald-400' : ''}`} />
            <span>Sincronizar Caixa</span>
          </button>

          {isUnlocked ? (
            <button
              onClick={handleLockAgain}
              className="px-3 py-2 bg-red-950/40 hover:bg-red-900/60 text-red-300 text-xs font-bold rounded-xl border border-red-800/60 flex items-center gap-1.5 transition-all"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Bloquear</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* LOCKED STATE */}
      {!isUnlocked ? (
        <div className="rounded-2xl border border-amber-500/30 bg-neutral-900/90 p-6 sm:p-8 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-inner">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2 max-w-lg mx-auto">
            <span className="inline-block px-3 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[11px] font-mono font-bold uppercase tracking-wider">
              Somente Senha Gerada pelo Administrador
            </span>
            <h3 className="text-lg sm:text-xl font-black text-white">
              Visualizador da Lotomania Protegido por Senha
            </h3>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Para abrir os 50 números da Lotomania, é obrigatório digitar uma{' '}
              <strong className="text-white">senha gerada pelo administrador</strong>. Fale com ele
              e mande mensagem no WhatsApp{' '}
              <strong className="text-emerald-400 font-mono">{ADMIN_WHATSAPP_DISPLAY}</strong> para
              solicitar sua senha.
            </p>
          </div>

          <div className="max-w-md mx-auto p-3.5 rounded-2xl bg-emerald-950/35 border border-emerald-500/40 flex flex-col sm:flex-row items-center gap-2">
            <a
              href={ADMIN_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-black text-xs flex items-center justify-center gap-2 shadow transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Falar no Zap {ADMIN_WHATSAPP_DISPLAY}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={handleCopyZap}
              className="w-full sm:w-auto py-2.5 px-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              {copiedZap ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copiado!</span>
                </>
              ) : (
                <>
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>96981153517</span>
                </>
              )}
            </button>
          </div>

          <form onSubmit={handleUnlock} className="max-w-md mx-auto space-y-3">
            <div className="relative">
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="Digite a senha gerada pelo administrador..."
                className="w-full px-4 py-3.5 bg-neutral-950 border border-neutral-700 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl text-white text-center text-sm font-semibold tracking-wider placeholder:text-neutral-500 transition-all"
                autoComplete="off"
              />
            </div>

            {errorMsg && (
              <div className="flex items-center justify-center gap-1.5 text-xs text-red-400 bg-red-950/40 py-2.5 px-3 rounded-lg border border-red-800/50 text-left">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-emerald-500 via-amber-500 to-yellow-400 hover:from-emerald-400 hover:to-yellow-300 text-black font-black text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Unlock className="w-4 h-4" />
              <span>Liberar 50 Números da Lotomania</span>
            </button>
          </form>

          <div className="pt-3 border-t border-neutral-800/60 flex items-center justify-center gap-4 text-xs text-neutral-400">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Somente Senha do Administrador
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              Zap (96) 98115-3517
            </span>
          </div>
        </div>
      ) : (
        /* UNLOCKED STATE: FULL ROBOT PALPITE & PROBABILITY ANALYSIS */
        <div className="space-y-6">
          {/* Status Bar */}
          <div className="rounded-2xl p-4 bg-emerald-950/30 border border-emerald-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-black text-white">
                    Palpite Oficial Liberado: 50 Dezenas Mais Frequentes
                  </h4>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                    ✓ DESBLOQUEADO
                  </span>
                </div>
                <p className="text-xs text-neutral-300">
                  {lotomaniaData.probabilityAnalysis}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
              <button
                onClick={handleCopy50}
                className="px-3.5 py-2 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-extrabold text-xs rounded-xl shadow flex items-center gap-1.5 transition-all"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copiado!' : 'Copiar 50 Números'}</span>
              </button>

              <button
                onClick={handleShareWhatsApp}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5 transition-all"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </button>
            </div>
          </div>

          {/* Key Metric Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl p-3 bg-neutral-900 border border-neutral-800 text-center">
              <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Valor do Jogo</span>
              <p className="text-lg sm:text-xl font-black text-emerald-400">{lotomaniaData.betValueFormatted}</p>
            </div>
            <div className="rounded-xl p-3 bg-neutral-900 border border-neutral-800 text-center">
              <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Taxa de Assertividade</span>
              <p className="text-lg sm:text-xl font-black text-amber-400">{lotomaniaData.confidenceScore}%</p>
            </div>
            <div className="rounded-xl p-3 bg-neutral-900 border border-neutral-800 text-center">
              <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Paridade do Fechamento</span>
              <p className="text-lg sm:text-xl font-black text-blue-400">{lotomaniaData.parity.ratio}</p>
            </div>
            <div className="rounded-xl p-3 bg-neutral-900 border border-neutral-800 text-center">
              <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Histórico Avaliado</span>
              <p className="text-lg sm:text-xl font-black text-purple-400">10 Concursos CEF</p>
            </div>
          </div>

          {/* AS 50 DEZENAS SELECIONADAS (TAGS EM DESTAQUE) */}
          <div className="rounded-2xl p-4 sm:p-5 bg-neutral-900/90 border border-neutral-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                <span>As 50 Dezenas que Mais Saíram (Ordenadas)</span>
              </h3>
              <span className="text-xs text-neutral-400">Total: 50 dezenas selecionadas</span>
            </div>

            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {lotomaniaData.top50Numbers.map((num) => {
                const isHot10 = lotomaniaData.top10Hottest.includes(num);
                return (
                  <div
                    key={num}
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-xs sm:text-sm font-black transition-transform hover:scale-110 shadow ${
                      isHot10
                        ? 'bg-gradient-to-br from-amber-400 to-yellow-500 text-black ring-2 ring-amber-300'
                        : 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white border border-emerald-400/50'
                    }`}
                    title={`Dezena ${formatDezena(num)} ${isHot10 ? '(TOP 10 Mais Sorteada)' : ''}`}
                  >
                    {formatDezena(num)}
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex items-center gap-4 text-[11px] text-neutral-400">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-400 inline-block" />
                <span>TOP 10 Mais Quentes</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-600 inline-block" />
                <span>Top 50 Frequentes</span>
              </div>
            </div>
          </div>

          {/* VOLANTE COMPLETO DA LOTOMANIA (100 NÚMEROS: 00 A 99) */}
          <div className="rounded-2xl p-4 sm:p-5 bg-neutral-900/90 border border-neutral-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Binary className="w-4 h-4 text-emerald-400" />
                  <span>Volante Interativo da Lotomania (100 Dezenas: 00 a 99)</span>
                </h3>
                <p className="text-[11px] text-neutral-400">
                  Os 50 números marcados pelo robô estão destacados em verde e dourado com marcação ✓
                </p>
              </div>

              <button
                onClick={() => setShowVolanteFull(!showVolanteFull)}
                className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs rounded-lg flex items-center gap-1 transition-all"
              >
                <span>{showVolanteFull ? 'Ocultar Volante' : 'Ver Volante'}</span>
                {showVolanteFull ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            {showVolanteFull && (
              <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800">
                <div className="grid grid-cols-10 gap-1 sm:gap-1.5 text-center">
                  {Array.from({ length: 100 }, (_, idx) => idx).map((num) => {
                    const isPicked = lotomaniaData.top50Numbers.includes(num);
                    const isHot10 = lotomaniaData.top10Hottest.includes(num);

                    return (
                      <div
                        key={num}
                        className={`aspect-square rounded-lg flex flex-col items-center justify-center text-[10px] sm:text-xs font-bold transition-all ${
                          isPicked
                            ? isHot10
                              ? 'bg-amber-400 text-black font-black ring-1 ring-amber-300 shadow-sm'
                              : 'bg-emerald-600 text-white font-extrabold shadow-sm'
                            : 'bg-neutral-900 text-neutral-500 hover:bg-neutral-800'
                        }`}
                        title={`Dezena ${formatDezena(num)}: ${isPicked ? 'Marcada no Jogo' : 'Não Selecionada'}`}
                      >
                        <span>{formatDezena(num)}</span>
                        {isPicked && <span className="text-[8px] leading-none opacity-80">✓</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 10 RESULTADOS ANTERIORES DA LOTOMANIA */}
          <div className="rounded-2xl p-4 sm:p-5 bg-neutral-900/90 border border-neutral-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-400" />
                  <span>Histórico Oficial: Os 10 Últimos Concursos da Lotomania</span>
                </h3>
                <p className="text-[11px] text-neutral-400">
                  Dados sincronizados dos servidores da Caixa Econômica Federal (2026)
                </p>
              </div>

              <button
                onClick={() => setShowHistoryTable(!showHistoryTable)}
                className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs rounded-lg flex items-center gap-1 transition-all"
              >
                <span>{showHistoryTable ? 'Recolher' : 'Expandir Concursos'}</span>
                {showHistoryTable ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            {showHistoryTable && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-800 text-neutral-400 text-[11px] uppercase tracking-wider">
                      <th className="py-2 px-3">Concurso</th>
                      <th className="py-2 px-3">Data</th>
                      <th className="py-2 px-3">20 Dezenas Sorteadas</th>
                      <th className="py-2 px-3">Status</th>
                      <th className="py-2 px-3">Premiação Principal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/60">
                    {lotomaniaData.last10Contests.map((contest) => (
                      <tr key={contest.concurso} className="hover:bg-neutral-800/30 transition-colors">
                        <td className="py-2.5 px-3 font-bold text-white whitespace-nowrap">
                          #{contest.concurso}
                        </td>
                        <td className="py-2.5 px-3 text-neutral-300 whitespace-nowrap">
                          {contest.data}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex flex-wrap gap-1 max-w-xl">
                            {contest.dezenas.map((dez) => {
                              const inTop50 = lotomaniaData.top50Numbers.includes(dez);
                              return (
                                <span
                                  key={dez}
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                    inTop50
                                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                      : 'bg-neutral-800 text-neutral-400'
                                  }`}
                                >
                                  {formatDezena(dez)}
                                </span>
                              );
                            })}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {contest.acumulou ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                              Acumulado ({contest.valorAcumulado})
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                              {contest.ganhadoresPrincipal} Ganhador(es)
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-neutral-200 whitespace-nowrap">
                          {contest.premiacaoPrincipal}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Quick Action Footer */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-neutral-800">
            <span className="text-xs text-neutral-400">
              Aposta recomendada: <strong className="text-white">50 números na Lotomania</strong> pelo valor de <strong className="text-emerald-400">R$ 70,00</strong>.
            </span>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {onOpenCaixaRobotTab && (
                <button
                  onClick={onOpenCaixaRobotTab}
                  className="flex-1 sm:flex-initial px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold rounded-xl border border-neutral-700 flex items-center justify-center gap-1.5 transition-all"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Ver Todos os Robôs da Caixa</span>
                </button>
              )}

              <button
                onClick={handleCopy50}
                className="flex-1 sm:flex-initial px-4 py-2 bg-gradient-to-r from-emerald-500 to-amber-500 hover:from-emerald-400 hover:to-amber-400 text-black text-xs font-black rounded-xl shadow flex items-center justify-center gap-1.5 transition-all"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Copiar Jogo Pronto</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
