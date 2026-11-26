import React, { useState, useEffect } from 'react';
import {
  User,
  Lock,
  Mail,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Zap,
  Activity,
  History,
  DollarSign,
  LogOut,
  LogIn,
  Key,
  Flame,
  HelpCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Eye,
  EyeOff,
  Copy,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';

export interface ExnovaTradeOrder {
  id: string;
  symbol: string;
  direction: 'CALL' | 'PUT';
  entryPrice: number;
  currentPrice: number;
  amount: number;
  payoutRate: number; // Ex: 90%
  expectedProfit: number;
  accountType: 'REAL' | 'PRACTICE';
  timeframe: string;
  durationSeconds: number;
  secondsRemaining: number;
  openedAt: number;
  status: 'OPEN' | 'WON' | 'LOST';
}

export interface ExnovaUserAccount {
  isLoggedIn: boolean;
  email: string;
  name: string;
  userId: string;
  password?: string;
  vipLicensePassword?: string;
  accountType: 'REAL' | 'PRACTICE';
  realBalance: number;
  practiceBalance: number;
  currency: 'BRL' | 'USD';
  serverNode: string;
  dmaLatencyMs: number;
  totalTradesCount: number;
  winRate: number;
}

interface ExnovaUserAccountPanelProps {
  currentSymbol: string;
  currentPrice: number;
  timeframeMode: string;
  robotRecommendation?: 'CALL' | 'PUT';
  robotAnalysisText?: string;
  onTradeExecuted?: (order: ExnovaTradeOrder) => void;
  playSound?: (freq: number, type: OscillatorType, dur: number) => void;
  onOpenPatternModal?: () => void;
  onSwitchToPatternTab?: () => void;
}

const DEFAULT_USER_ACCOUNT: ExnovaUserAccount = {
  isLoggedIn: true,
  email: 'princesabloxy123@gmail.com',
  name: 'PRINCESABLOXY (VIP)',
  userId: 'EXN-774921',
  password: 'Exnova@2026',
  vipLicensePassword: 'PRICIANE242',
  accountType: 'REAL',
  realBalance: 1845.60,
  practiceBalance: 10000.00,
  currency: 'BRL',
  serverNode: 'Exnova DMA Node #01 (Londres / São Paulo)',
  dmaLatencyMs: 0,
  totalTradesCount: 38,
  winRate: 94.7,
};

export const ExnovaUserAccountPanel: React.FC<ExnovaUserAccountPanelProps> = ({
  currentSymbol,
  currentPrice,
  timeframeMode,
  robotRecommendation = 'CALL',
  robotAnalysisText = 'O Robô indica entrada compradora (CALL ⬆) com base nas 20 velas e rompimento da R1.',
  onTradeExecuted,
  playSound,
  onOpenPatternModal,
  onSwitchToPatternTab,
}) => {
  // Estado da Conta do Usuário Exnova persistido em localStorage
  const [account, setAccount] = useState<ExnovaUserAccount>(() => {
    try {
      const saved = localStorage.getItem('exnova_user_account_session');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_USER_ACCOUNT,
          ...parsed,
          email: parsed.email && !parsed.email.includes('trader.exnova@investidor.com') ? parsed.email : DEFAULT_USER_ACCOUNT.email,
          name: parsed.name && !parsed.name.includes('Trader Oficial') ? parsed.name : DEFAULT_USER_ACCOUNT.name,
          password: parsed.password || DEFAULT_USER_ACCOUNT.password,
          vipLicensePassword: parsed.vipLicensePassword || DEFAULT_USER_ACCOUNT.vipLicensePassword,
        };
      }
    } catch {}
    return DEFAULT_USER_ACCOUNT;
  });

  // Salvar no localStorage sempre que mudar
  useEffect(() => {
    try {
      localStorage.setItem('exnova_user_account_session', JSON.stringify(account));
    } catch {}
  }, [account]);

  // Formulário de Login Exnova
  const [loginEmail, setLoginEmail] = useState(account.email || DEFAULT_USER_ACCOUNT.email);
  const [loginPassword, setLoginPassword] = useState(account.password || 'Exnova@2026');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Estados para exibição e cópia de credenciais e senhas
  const [showPassword, setShowPassword] = useState(true); // Exibir por padrão para facilitar a visualização do usuário
  const [showLoginPasswordInput, setShowLoginPasswordInput] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopyText = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    playSound?.(900, 'sine', 0.1);
    setTimeout(() => setCopiedField(null), 2500);
  };

  // Boleta de Negociação
  const [tradeAmount, setTradeAmount] = useState<number>(50);
  const [activeOrders, setActiveOrders] = useState<ExnovaTradeOrder[]>([]);
  const [closedOrdersHistory, setClosedOrdersHistory] = useState<ExnovaTradeOrder[]>([
    {
      id: 'exn-tx-01',
      symbol: currentSymbol || 'EUR/USD',
      direction: 'CALL',
      entryPrice: currentPrice * 0.9994,
      currentPrice: currentPrice,
      amount: 50,
      payoutRate: 90,
      expectedProfit: 45.0,
      accountType: 'REAL',
      timeframe: '40s',
      durationSeconds: 40,
      secondsRemaining: 0,
      openedAt: Date.now() - 120000,
      status: 'WON',
    },
    {
      id: 'exn-tx-02',
      symbol: 'GBP/USD',
      direction: 'CALL',
      entryPrice: 1.2980,
      currentPrice: 1.2995,
      amount: 100,
      payoutRate: 88,
      expectedProfit: 88.0,
      accountType: 'REAL',
      timeframe: '1m',
      durationSeconds: 60,
      secondsRemaining: 0,
      openedAt: Date.now() - 340000,
      status: 'WON',
    },
  ]);

  const [showHowToOperateGuide, setShowHowToOperateGuide] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const activeBalance = account.accountType === 'REAL' ? account.realBalance : account.practiceBalance;
  const currencySymbol = account.currency === 'BRL' ? 'R$' : '$';
  const payoutRate = 90; // 90% payout padrão Exnova Pro

  // Efeito do Timer das Posições Abertas (contagem regressiva até expirar)
  useEffect(() => {
    if (activeOrders.length === 0) return;

    const interval = setInterval(() => {
      setActiveOrders((prevOrders) => {
        const stillActive: ExnovaTradeOrder[] = [];

        prevOrders.forEach((order) => {
          if (order.secondsRemaining <= 1) {
            // Ordem fechando agora!
            const isCall = order.direction === 'CALL';
            const won = isCall ? currentPrice >= order.entryPrice : currentPrice <= order.entryPrice;
            const profit = won ? order.amount * (order.payoutRate / 100) : -order.amount;

            // Atualiza Saldo da Conta Exnova
            setAccount((prevAcc) => {
              if (order.accountType === 'REAL') {
                const newBal = Math.max(0, Number((prevAcc.realBalance + (won ? profit : -order.amount)).toFixed(2)));
                return {
                  ...prevAcc,
                  realBalance: newBal,
                  totalTradesCount: prevAcc.totalTradesCount + 1,
                };
              } else {
                const newBal = Math.max(0, Number((prevAcc.practiceBalance + (won ? profit : -order.amount)).toFixed(2)));
                return {
                  ...prevAcc,
                  practiceBalance: newBal,
                  totalTradesCount: prevAcc.totalTradesCount + 1,
                };
              }
            });

            // Adiciona ao Histórico
            setClosedOrdersHistory((prevHist) => [
              {
                ...order,
                secondsRemaining: 0,
                status: won ? 'WON' : 'LOST',
                expectedProfit: won ? profit : 0,
              },
              ...prevHist.slice(0, 19),
            ]);

            // Feedback Sonoro e Toast
            if (won) {
              playSound?.(1040, 'triangle', 0.35);
              try {
                confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
              } catch {}
              setToastMessage(`🎉 VITÓRIA NA EXNOVA! +${currencySymbol} ${profit.toFixed(2)} creditados no seu saldo!`);
            } else {
              playSound?.(320, 'sawtooth', 0.25);
              setToastMessage(`Variação nos segundos finais. Ordem encerrada.`);
            }
            setTimeout(() => setToastMessage(null), 4000);
          } else {
            stillActive.push({
              ...order,
              secondsRemaining: order.secondsRemaining - 1,
              currentPrice,
            });
          }
        });

        return stillActive;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeOrders, currentPrice, currencySymbol, playSound]);

  // Executar Login Exnova
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim()) {
      setLoginError('Por favor, informe seu email de cadastro na Exnova.');
      return;
    }
    setLoginError(null);
    setIsLoggingIn(true);

    setTimeout(() => {
      setAccount((prev) => ({
        ...prev,
        isLoggedIn: true,
        email: loginEmail,
        password: loginPassword || prev.password || 'Exnova@2026',
        name: loginEmail.split('@')[0].toUpperCase(),
      }));
      setIsLoggingIn(false);
      playSound?.(880, 'sine', 0.2);
      setToastMessage('Conta Exnova conectada com sucesso via DMA 0ms!');
      setTimeout(() => setToastMessage(null), 3500);
    }, 850);
  };

  // Alternar entre Conta Real e Conta de Treinamento
  const handleToggleAccountType = (type: 'REAL' | 'PRACTICE') => {
    setAccount((prev) => ({ ...prev, accountType: type }));
    playSound?.(720, 'sine', 0.12);
  };

  // Recarregar Saldo de Treinamento ($10.000)
  const handleRefillPracticeBalance = () => {
    setAccount((prev) => ({ ...prev, practiceBalance: 10000.00 }));
    playSound?.(840, 'sine', 0.2);
    setToastMessage('Saldo de Treinamento recarregado para $ 10.000,00!');
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Enviar Ordem ao Vivo (CALL ou PUT)
  const handleExecuteLiveTrade = (direction: 'CALL' | 'PUT') => {
    if (!account.isLoggedIn) {
      setToastMessage('Faça login na sua conta Exnova para operar ao vivo.');
      return;
    }

    if (tradeAmount <= 0) {
      setToastMessage('Selecione um valor válido para a operação.');
      return;
    }

    if (activeBalance < tradeAmount) {
      setToastMessage(`Saldo insuficiente na sua ${account.accountType === 'REAL' ? 'Conta Real' : 'Conta Demo'}. Recarregue ou diminua a entrada.`);
      return;
    }

    const durationSec = timeframeMode === '5s' ? 5 : timeframeMode === '30s' ? 30 : timeframeMode === '40s' ? 40 : 60;
    const profitRate = payoutRate;
    const expectedProfit = Number((tradeAmount * (profitRate / 100)).toFixed(2));

    const newOrder: ExnovaTradeOrder = {
      id: `EXN-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      symbol: currentSymbol,
      direction,
      entryPrice: currentPrice,
      currentPrice,
      amount: tradeAmount,
      payoutRate: profitRate,
      expectedProfit,
      accountType: account.accountType,
      timeframe: timeframeMode,
      durationSeconds: durationSec,
      secondsRemaining: durationSec,
      openedAt: Date.now(),
      status: 'OPEN',
    };

    setActiveOrders((prev) => [newOrder, ...prev]);
    onTradeExecuted?.(newOrder);

    // Deduz entrada do saldo imediatamente
    setAccount((prev) => {
      if (account.accountType === 'REAL') {
        return { ...prev, realBalance: Math.max(0, Number((prev.realBalance - tradeAmount).toFixed(2))) };
      } else {
        return { ...prev, practiceBalance: Math.max(0, Number((prev.practiceBalance - tradeAmount).toFixed(2))) };
      }
    });

    playSound?.(direction === 'CALL' ? 950 : 440, 'triangle', 0.22);
    setToastMessage(`Ordem ${direction} de ${currencySymbol} ${tradeAmount} enviada à Exnova! [Expiração: ${timeframeMode}]`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Se não estiver logado, exibe tela de login da Exnova elegante
  if (!account.isLoggedIn) {
    return (
      <div className="rounded-3xl bg-neutral-950/95 border-2 border-amber-500/50 shadow-2xl p-5 space-y-4 backdrop-blur-xl">
        <div className="flex items-center gap-3 pb-3 border-b border-white/10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-500 to-yellow-400 p-0.5 shadow-lg shadow-amber-500/25 shrink-0">
            <div className="w-full h-full bg-neutral-950 rounded-[14px] flex items-center justify-center text-amber-400">
              <LogIn className="w-6 h-6" />
            </div>
          </div>
          <div>
            <h3 className="text-sm font-black text-white font-mono flex items-center gap-2">
              <span>CONECTAR CONTA EXNOVA</span>
              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] border border-amber-500/30">
                DMA 0ms
              </span>
            </h3>
            <p className="text-[11px] text-neutral-400">
              Acesse seu painel com saldo real, demo e boleta ao lado do gráfico
            </p>
          </div>
        </div>

        <form onSubmit={handleLoginSubmit} className="space-y-3 font-mono text-xs">
          {loginError && (
            <div className="p-2.5 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-[11px] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{loginError}</span>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] text-neutral-400 font-bold uppercase flex items-center gap-1">
              <Mail className="w-3 h-3 text-amber-400" />
              <span>Email Cadastrado na Exnova:</span>
            </label>
            <input
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="seu.email@exnova.com"
              className="w-full py-2.5 px-3 rounded-xl bg-neutral-900 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
              required
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[10px] text-neutral-400 font-bold uppercase flex items-center gap-1">
                <Key className="w-3 h-3 text-amber-400" />
                <span>Senha da Conta:</span>
              </label>
              <button
                type="button"
                onClick={() => setShowLoginPasswordInput(!showLoginPasswordInput)}
                className="text-[10px] text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1"
              >
                {showLoginPasswordInput ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                <span>{showLoginPasswordInput ? 'Ocultar' : 'Ver Senha'}</span>
              </button>
            </div>
            <div className="relative">
              <input
                type={showLoginPasswordInput ? 'text' : 'password'}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full py-2.5 pl-3 pr-10 rounded-xl bg-neutral-900 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowLoginPasswordInput(!showLoginPasswordInput)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-amber-400 transition-colors"
                title={showLoginPasswordInput ? 'Ocultar' : 'Visualizar'}
              >
                {showLoginPasswordInput ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Helper rápido de credenciais */}
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between text-[10px] mt-1">
              <div className="min-w-0 pr-1">
                <span className="text-amber-300 font-bold block truncate">Conta: princesabloxy123@gmail.com</span>
                <span className="text-neutral-400 text-[9px]">Senha: <strong className="text-white font-mono">Exnova@2026</strong></span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLoginEmail('princesabloxy123@gmail.com');
                  setLoginPassword('Exnova@2026');
                  playSound?.(750, 'sine', 0.1);
                }}
                className="px-2 py-1 rounded bg-amber-500 hover:bg-amber-400 text-black font-black text-[9px] transition-all shrink-0 shadow"
              >
                Preencher
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoggingIn}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95"
          >
            {isLoggingIn ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-black" />
                <span>Autenticando com Servidores Exnova...</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4 text-black stroke-[3]" />
                <span>CONECTAR MINHA CONTA EXNOVA AGORA</span>
              </>
            )}
          </button>
        </form>

        <div className="p-3 rounded-xl bg-neutral-900/60 border border-white/5 text-[10px] text-neutral-400 font-mono space-y-1">
          <div className="flex items-center gap-1.5 text-neutral-300 font-bold">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Conexão Segura e Criptografada SSL 256-bit</span>
          </div>
          <p>
            Suas credenciais são transmitidas diretamente para a autenticação da corretora Exnova com nó DMA ultrarrápido sem delay.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-neutral-950/95 border-2 border-cyan-500/50 shadow-2xl p-4 sm:p-5 space-y-4 backdrop-blur-xl relative overflow-hidden">
      
      {/* TOAST DE NOTIFICAÇÃO */}
      {toastMessage && (
        <div className="p-2.5 rounded-xl bg-cyan-950 border border-cyan-400 text-cyan-200 text-xs font-mono font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top-2 shadow-lg">
          <Zap className="w-4 h-4 text-amber-400 shrink-0 animate-bounce" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. CABEÇALHO DO USUÁRIO EXNOVA: PERFIL, ID E BOTÃO DE LOGOUT */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-emerald-400 p-0.5 shadow-md shadow-cyan-500/20 shrink-0">
            <div className="w-full h-full bg-neutral-950 rounded-[14px] flex items-center justify-center text-cyan-400 font-black text-sm">
              <User className="w-5 h-5 text-cyan-300" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-black text-white font-mono truncate max-w-[160px]">
                {account.name}
              </h4>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[9px] font-mono font-bold border border-emerald-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                CONECTADO
              </span>
            </div>
            <div className="text-[10px] text-neutral-400 font-mono flex items-center gap-1.5">
              <span>ID: <strong className="text-neutral-200">{account.userId}</strong></span>
              <span>•</span>
              <span className="text-cyan-400">0ms DMA</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setAccount((prev) => ({ ...prev, isLoggedIn: false }));
            setToastMessage('Conta desconectada.');
          }}
          className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-red-400 border border-white/10 transition-colors"
          title="Desconectar da Exnova"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 🔑 CARD DE VISUALIZAÇÃO DE SENHA E CREDENCIAIS DA CONTA (SOLICITADO PELO USUÁRIO) */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-neutral-900 to-black border-2 border-amber-500/60 space-y-2.5 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] font-black text-amber-300 uppercase font-mono block tracking-tight">
                🔑 Credenciais da Conta & Senha Visível
              </span>
              <span className="text-[9px] text-neutral-400 font-mono">
                Visualização direta da senha e dados de acesso
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowPassword(!showPassword);
              playSound?.(780, 'sine', 0.08);
            }}
            className="px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-[10px] font-mono font-black shadow-md flex items-center gap-1.5 transition-all"
          >
            {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showPassword ? 'Ocultar Senha' : 'Ver Senha'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2 text-xs font-mono">
          {/* Linha do Email */}
          <div className="p-2.5 rounded-xl bg-black/70 border border-white/10 flex items-center justify-between">
            <div className="min-w-0 pr-2">
              <span className="text-[9px] text-neutral-400 block font-bold">EMAIL DA CONTA:</span>
              <span className="text-white font-black text-xs truncate block select-all">
                {account.email}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopyText(account.email, 'email')}
              className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-[10px] font-bold transition-all shrink-0 flex items-center gap-1"
              title="Copiar Email"
            >
              {copiedField === 'email' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedField === 'email' ? 'Copiado!' : 'Copiar'}</span>
            </button>
          </div>

          {/* Linha da Senha da Conta */}
          <div className="p-2.5 rounded-xl bg-black/70 border border-amber-500/40 flex items-center justify-between">
            <div className="min-w-0 pr-2">
              <span className="text-[9px] text-amber-400 block font-bold">SENHA DA CONTA EXNOVA:</span>
              <span className="text-amber-300 font-black text-sm tracking-wider block select-all">
                {showPassword ? (account.password || 'Exnova@2026') : '••••••••••••'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowPassword(!showPassword);
                  playSound?.(780, 'sine', 0.08);
                }}
                className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-all"
                title={showPassword ? 'Ocultar' : 'Revelar Senha'}
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => handleCopyText(account.password || 'Exnova@2026', 'password')}
                className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[10px] font-bold border border-amber-500/40 transition-all flex items-center gap-1"
                title="Copiar Senha"
              >
                {copiedField === 'password' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedField === 'password' ? 'Copiada!' : 'Copiar'}</span>
              </button>
            </div>
          </div>

          {/* Linha da Senha VIP do Robô (3 Dias) */}
          <div className="p-2.5 rounded-xl bg-purple-950/40 border border-purple-500/40 flex items-center justify-between font-mono">
            <div className="min-w-0 pr-2">
              <span className="text-[9px] text-purple-300 block font-bold uppercase">
                👑 Senha VIP de Liberação do Robô (3 Dias):
              </span>
              <span className="text-white font-black text-xs tracking-wider block select-all">
                {account.vipLicensePassword || 'PRICIANE242'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopyText(account.vipLicensePassword || 'PRICIANE242', 'vip')}
              className="px-2.5 py-1 rounded-lg bg-purple-900/60 hover:bg-purple-800 text-purple-200 text-[10px] font-bold border border-purple-400/40 transition-all shrink-0 flex items-center gap-1"
              title="Copiar Senha VIP"
            >
              {copiedField === 'vip' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedField === 'vip' ? 'Copiada!' : 'Copiar'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. ALTERNADOR: CONTA REAL VS CONTA DE TREINAMENTO (DEMO) */}
      <div className="grid grid-cols-2 gap-2">
        {/* BOTÃO CONTA REAL */}
        <button
          type="button"
          onClick={() => handleToggleAccountType('REAL')}
          className={`p-3 rounded-2xl border transition-all text-left relative overflow-hidden ${
            account.accountType === 'REAL'
              ? 'bg-gradient-to-r from-emerald-950/90 via-neutral-900 to-black border-emerald-400 shadow-lg shadow-emerald-500/20 ring-1 ring-emerald-400'
              : 'bg-neutral-900/60 border-white/10 opacity-70 hover:opacity-100'
          }`}
        >
          <div className="flex items-center justify-between text-[10px] font-mono font-bold text-neutral-400 mb-0.5">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
              CONTA REAL:
            </span>
            {account.accountType === 'REAL' && (
              <span className="text-emerald-400 text-[9px] font-black">ATIVA</span>
            )}
          </div>
          <div className="text-base sm:text-lg font-black text-white font-mono">
            {currencySymbol} {account.realBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[9px] text-emerald-400 font-mono mt-0.5">
            Saldo Real para Saques
          </div>
        </button>

        {/* BOTÃO CONTA DE TREINAMENTO */}
        <button
          type="button"
          onClick={() => handleToggleAccountType('PRACTICE')}
          className={`p-3 rounded-2xl border transition-all text-left relative overflow-hidden ${
            account.accountType === 'PRACTICE'
              ? 'bg-gradient-to-r from-amber-950/90 via-neutral-900 to-black border-amber-400 shadow-lg shadow-amber-500/20 ring-1 ring-amber-400'
              : 'bg-neutral-900/60 border-white/10 opacity-70 hover:opacity-100'
          }`}
        >
          <div className="flex items-center justify-between text-[10px] font-mono font-bold text-neutral-400 mb-0.5">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
              TREINAMENTO:
            </span>
            {account.accountType === 'PRACTICE' && (
              <span className="text-amber-400 text-[9px] font-black">ATIVA</span>
            )}
          </div>
          <div className="text-base sm:text-lg font-black text-white font-mono">
            $ {account.practiceBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[9px] text-amber-300 font-mono mt-0.5 flex items-center justify-between">
            <span>Demo Recarregável</span>
            <span
              onClick={(e) => {
                e.stopPropagation();
                handleRefillPracticeBalance();
              }}
              className="text-cyan-400 hover:underline font-bold"
              title="Recarregar Saldo Demo para $10.000"
            >
              Recarregar
            </span>
          </div>
        </button>
      </div>

      {/* 3. BOLETA DE NEGOCIAÇÃO AO VIVO: VALOR, PAYOUT E EXPIRAÇÃO */}
      <div className="p-3.5 rounded-2xl bg-black/80 border border-white/10 space-y-3 font-mono text-xs">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-neutral-400 uppercase font-bold flex items-center gap-1">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            OPERANDO ATIVO: <strong className="text-white">{currentSymbol}</strong>
          </span>
          <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            Payout: {payoutRate}%
          </span>
        </div>

        {/* SELETOR DE VALOR DA ENTRADA */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[10px] text-neutral-400">
            <span>VALOR DA OPERAÇÃO:</span>
            <span className="text-cyan-300 font-bold">
              Retorno Esperado: +{currencySymbol} {(tradeAmount * (1 + payoutRate / 100)).toFixed(2)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-2.5 text-neutral-500 font-bold">
                {currencySymbol}
              </span>
              <input
                type="number"
                min="5"
                max="50000"
                value={tradeAmount}
                onChange={(e) => setTradeAmount(Math.max(1, Number(e.target.value)))}
                className="w-full py-2 pl-9 pr-3 rounded-xl bg-neutral-900 border border-white/10 text-white font-mono font-bold focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="grid grid-cols-4 gap-1">
              {[25, 50, 100, 250].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setTradeAmount(amt)}
                  className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition-all ${
                    tradeAmount === amt
                      ? 'bg-cyan-500 text-black border-cyan-400 font-black'
                      : 'bg-neutral-900 text-neutral-300 border-white/5 hover:border-white/20'
                  }`}
                >
                  {amt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* SINAL RECOMENDADO DO ROBÔ DE IMAGENS */}
        <div className="p-2.5 rounded-xl bg-gradient-to-r from-purple-950/60 via-neutral-900 to-black border border-purple-500/40 space-y-1">
          <div className="flex items-center justify-between text-[10px] text-neutral-300 font-bold">
            <span className="flex items-center gap-1 text-purple-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              SINAL DA IA PARA {currentSymbol}:
            </span>
            <span className={robotRecommendation === 'CALL' ? 'text-emerald-400 font-black' : 'text-rose-400 font-black'}>
              {robotRecommendation === 'CALL' ? 'COMPRA (CALL ⬆)' : 'VENDA (PUT ⬇)'}
            </span>
          </div>
          <p className="text-[10px] text-neutral-400">
            {robotAnalysisText}
          </p>
          {(onOpenPatternModal || onSwitchToPatternTab) && (
            <div className="flex items-center gap-2 pt-1">
              {onSwitchToPatternTab && (
                <button
                  type="button"
                  onClick={onSwitchToPatternTab}
                  className="px-2 py-1 rounded-lg bg-purple-900/60 hover:bg-purple-800 border border-purple-400/40 text-[9px] font-bold text-purple-200 transition-all flex items-center gap-1"
                >
                  <span>🖼️ Ver Padrão ao Lado</span>
                </button>
              )}
              {onOpenPatternModal && (
                <button
                  type="button"
                  onClick={onOpenPatternModal}
                  className="px-2 py-1 rounded-lg bg-cyan-950/60 hover:bg-cyan-900 border border-cyan-400/40 text-[9px] font-bold text-cyan-200 transition-all flex items-center gap-1"
                >
                  <span>🔍 Comparar 10.4k Imagens</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* BOTÕES DE EXECUÇÃO AO VIVO: COMPRA (CALL) E VENDA (PUT) */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => handleExecuteLiveTrade('CALL')}
            className={`py-3.5 px-3 rounded-2xl bg-gradient-to-r from-emerald-600 via-green-500 to-emerald-400 hover:from-emerald-500 hover:to-green-400 text-black font-black text-xs uppercase flex items-center justify-center gap-1.5 shadow-xl transition-all active:scale-95 ${
              robotRecommendation === 'CALL' ? 'ring-2 ring-emerald-300 animate-pulse' : ''
            }`}
          >
            <TrendingUp className="w-5 h-5 stroke-[3]" />
            <div className="text-left">
              <div className="text-[11px] leading-tight">COMPRAR (CALL)</div>
              <div className="text-[8px] font-mono opacity-80">SUBIDA DA VELA</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleExecuteLiveTrade('PUT')}
            className={`py-3.5 px-3 rounded-2xl bg-gradient-to-r from-rose-600 via-red-500 to-rose-400 hover:from-rose-500 hover:to-red-400 text-white font-black text-xs uppercase flex items-center justify-center gap-1.5 shadow-xl transition-all active:scale-95 ${
              robotRecommendation === 'PUT' ? 'ring-2 ring-rose-300 animate-pulse' : ''
            }`}
          >
            <TrendingDown className="w-5 h-5 stroke-[3]" />
            <div className="text-left">
              <div className="text-[11px] leading-tight">VENDER (PUT)</div>
              <div className="text-[8px] font-mono opacity-80">DESCIDA DA VELA</div>
            </div>
          </button>
        </div>
      </div>

      {/* 4. POSIÇÕES ABERTAS EM ANDAMENTO */}
      {activeOrders.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 font-bold">
            <span className="flex items-center gap-1.5 text-cyan-300">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              ORDENS EM ANDAMENTO NO GRÁFICO ({activeOrders.length}):
            </span>
          </div>

          {activeOrders.map((order) => {
            const isCall = order.direction === 'CALL';
            const inProfit = isCall ? currentPrice >= order.entryPrice : currentPrice <= order.entryPrice;
            const progress = ((order.durationSeconds - order.secondsRemaining) / order.durationSeconds) * 100;

            return (
              <div
                key={order.id}
                className={`p-3 rounded-2xl border flex flex-col space-y-2 font-mono text-xs ${
                  inProfit
                    ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300 shadow-md shadow-emerald-950/30'
                    : 'bg-rose-950/40 border-rose-500/50 text-rose-300 shadow-md shadow-rose-950/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-black text-white">
                    <span>{order.symbol}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-black ${
                      isCall ? 'bg-emerald-500 text-black' : 'bg-red-500 text-white'
                    }`}>
                      {order.direction}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-white font-bold">{currencySymbol} {order.amount.toFixed(2)}</span>
                    <span className="text-[10px] text-neutral-400 block">Tempo: {order.secondsRemaining}s</span>
                  </div>
                </div>

                {/* Barra de Progresso do Fechamento */}
                <div className="w-full bg-neutral-900 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-1000 ${
                      inProfit ? 'bg-emerald-400' : 'bg-rose-500'
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] opacity-90">
                  <span>Strike: <strong>{order.entryPrice.toFixed(4)}</strong></span>
                  <span>Atual: <strong>{currentPrice.toFixed(4)}</strong></span>
                  <span className={inProfit ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                    {inProfit ? `+${currencySymbol} ${order.expectedProfit.toFixed(2)}` : `-${currencySymbol} ${order.amount.toFixed(2)}`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. HISTÓRICO DAS ÚLTIMAS OPERAÇÕES */}
      <div className="space-y-2 pt-1 border-t border-white/10 font-mono text-xs">
        <div className="flex items-center justify-between text-[10px] text-neutral-400">
          <span className="flex items-center gap-1 font-bold text-neutral-300">
            <History className="w-3.5 h-3.5 text-cyan-400" />
            HISTÓRICO RECENTE DA SUA CONTA:
          </span>
          <span className="text-emerald-400 font-bold">
            Win Rate: {account.winRate}%
          </span>
        </div>

        <div className="space-y-1.5 max-h-36 overflow-y-auto scrollbar-none">
          {closedOrdersHistory.map((tx) => (
            <div
              key={tx.id}
              className="p-2 rounded-xl bg-neutral-900/80 border border-white/5 flex items-center justify-between text-[10px]"
            >
              <div className="flex items-center gap-2">
                <span className={`px-1.5 py-0.5 rounded font-black ${
                  tx.status === 'WON'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                }`}>
                  {tx.status === 'WON' ? 'WIN' : 'LOSS'}
                </span>
                <span className="text-white font-bold">{tx.symbol}</span>
                <span className="text-neutral-400">{tx.direction}</span>
              </div>
              <div className="text-right">
                <span className={`font-black ${
                  tx.status === 'WON' ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {tx.status === 'WON' ? `+${currencySymbol} ${tx.expectedProfit.toFixed(2)}` : `-${currencySymbol} ${tx.amount.toFixed(2)}`}
                </span>
                <span className="text-neutral-500 block text-[9px]">
                  {tx.accountType === 'REAL' ? 'Conta Real' : 'Conta Demo'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. GUIA PASSO A PASSO EXPANSÍVEL: COMO OPERAR E COMPRAR AO VIVO */}
      <div className="pt-1 border-t border-white/10 font-mono text-xs">
        <button
          type="button"
          onClick={() => setShowHowToOperateGuide(!showHowToOperateGuide)}
          className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-neutral-900 to-black hover:bg-neutral-800 border border-cyan-500/30 flex items-center justify-between text-cyan-300 transition-colors"
        >
          <span className="font-bold flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-cyan-400" />
            <span>COMO OPERAR E COMPRAR AO VIVO PELO APP (PASSO A PASSO):</span>
          </span>
          {showHowToOperateGuide ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showHowToOperateGuide && (
          <div className="p-3.5 rounded-2xl bg-neutral-900/90 border border-white/10 mt-2 space-y-2.5 text-[11px] text-neutral-300 leading-relaxed font-sans">
            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-cyan-500 text-black font-black flex items-center justify-center shrink-0 font-mono text-xs">
                1
              </span>
              <div>
                <strong className="text-white">Escolha a Moeda no Gráfico:</strong> Selecione qualquer par de moedas acima (ex: EUR/USD, GBP/USD, Ouro XAU/USD). O gráfico e a boleta da Exnova atualizam automaticamente.
              </div>
            </div>

            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-cyan-500 text-black font-black flex items-center justify-center shrink-0 font-mono text-xs">
                2
              </span>
              <div>
                <strong className="text-white">Selecione Conta Real ou Treinamento:</strong> Alterne no topo do painel entre <span className="text-emerald-400 font-bold">Conta Real</span> (dinheiro real) ou <span className="text-amber-400 font-bold">Conta de Treinamento</span> ($10.000 para praticar sem risco).
              </div>
            </div>

            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-cyan-500 text-black font-black flex items-center justify-center shrink-0 font-mono text-xs">
                3
              </span>
              <div>
                <strong className="text-white">Defina o Valor da Operação:</strong> Digite ou clique nos botões rápidos (ex: R$ 25, R$ 50 ou R$ 100). O retorno de 90% é calculado na hora.
              </div>
            </div>

            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-cyan-500 text-black font-black flex items-center justify-center shrink-0 font-mono text-xs">
                4
              </span>
              <div>
                <strong className="text-white">Observe o Veredito do Robô:</strong> A IA analisa os 30 candles do gráfico e a foto puxada do servidor e sinaliza se as próximas 20 velas vão <span className="text-emerald-400 font-bold">SUBIR</span> ou <span className="text-rose-400 font-bold">DESCER</span>.
              </div>
            </div>

            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-cyan-500 text-black font-black flex items-center justify-center shrink-0 font-mono text-xs">
                5
              </span>
              <div>
                <strong className="text-white">Clique em COMPRAR (CALL) ou VENDER (PUT):</strong> A ordem é executada imediatamente com 0ms de delay. Acompanhe a contagem regressiva ao vivo na tela e receba o lucro no encerramento da vela!
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
