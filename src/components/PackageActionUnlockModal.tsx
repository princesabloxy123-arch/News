import React, { useState } from 'react';
import {
  X,
  Lock,
  KeyRound,
  Crown,
  Sparkles,
  MessageCircle,
  Copy,
  Check,
  Film,
  TrendingUp,
  Bot,
  Rocket,
  Coins,
  Database,
  Instagram,
  CheckCircle2,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CustomerRegistrationService } from '../services/customerRegistrationService';

export type ProtectedModuleType =
  | 'filmes'
  | 'trader'
  | 'loteria'
  | 'disparador'
  | 'perck'
  | 'growth'
  | 'investimentos'
  | 'vip_all';

interface PackageActionUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetModule: ProtectedModuleType;
  actionTitle?: string;
  pixKey?: string;
  adminName?: string;
  adminPhone?: string;
  onUnlockSuccess: (module: ProtectedModuleType) => void;
  onOpenFullCatalog?: () => void;
}

interface ModulePackageDetail {
  title: string;
  subtitle: string;
  priceFormatted: string;
  priceValue: number;
  badge: string;
  icon: any;
  accentGradient: string;
  borderColor: string;
  description: string;
  benefits: string[];
  defaultPasswordHint?: string;
}

const MODULE_DETAILS: Record<ProtectedModuleType, ModulePackageDetail> = {
  filmes: {
    title: 'Pacote 10 Filmes Completos + Cine VIP',
    subtitle: 'Catálogo de 1.000 Filmes de 1h30+ em Alta Definição',
    priceFormatted: 'R$ 60,00',
    priceValue: 60,
    badge: 'CINEMA VIP 🎬',
    icon: Film,
    accentGradient: 'from-amber-500 to-yellow-400',
    borderColor: 'border-amber-500/50',
    description:
      'Acesso imediato para assistir a todos os filmes completos de longa-metragem dublados no YouTube sem travas, com legendas e tradutor em português do Brasil.',
    benefits: [
      '10 Filmes Completos por pacote (ou catálogo completo no Master)',
      'Sem anúncios nem interrupções',
      'Áudio e legendas sincronizadas em português',
      'Senha exclusiva individual fornecida no WhatsApp',
      'Liberação instantânea após confirmação do PIX',
    ],
  },
  trader: {
    title: 'Pacote Robô Trader Pro (Velas 15m & R1)',
    subtitle: 'Análise de Candlesticks em Tempo Real na Exnova Pro & Forex',
    priceFormatted: 'R$ 60,00',
    priceValue: 60,
    badge: 'MAIS VENDIDO 🔥',
    icon: TrendingUp,
    accentGradient: 'from-emerald-500 to-teal-400',
    borderColor: 'border-emerald-500/50',
    description:
      'Inteligência Artificial que analisa os 5 últimos candles e velas de 15 minutos (M15/M1) com confluência de Médias Móveis e Fibonacci para indicar SUBIR (CALL) ou DESCER (PUT) com 100% de probabilidade.',
    benefits: [
      'Análise de 70 e 50 candles anteriores com somatória real',
      'Veredito em tempo real: SUBIR ou DESCER',
      'Compatível com Exnova Pro, Deriv, IQ Option e Forex',
      'Licença de operações ao vivo com terminal TCP/IP',
      'Senha oficial gerada pelo administrador',
    ],
  },
  loteria: {
    title: 'Pacote Robô Loteria Caixa Inteligente',
    subtitle: 'Lotomania dos 50 Segredos, Lotofácil & Mega-Sena',
    priceFormatted: 'R$ 69,90',
    priceValue: 69.9,
    badge: 'PREMIADO 🍀',
    icon: Bot,
    accentGradient: 'from-purple-500 to-pink-500',
    borderColor: 'border-purple-500/50',
    description:
      'Algoritmo matemático oficial conectado aos resultados da Caixa Econômica Federal. Analisa os últimos 10 concursos, frequência de Fibonacci e gera fechamentos otimizados de alta probabilidade.',
    benefits: [
      'Painel Secreto dos 50 Números de Ouro da Lotomania (Aposta R$ 70)',
      'Gerador neural com análise de 10 concursos CEF 2026',
      'Filtros de Fibonacci e dezenas em atraso',
      'Exportação e cópia de jogos para volante em 1 clique',
      'Senha de desbloqueio vitalícia',
    ],
  },
  disparador: {
    title: 'Pacote Robô de Tráfego Turbo 10k/30min',
    subtitle: 'Disparo em Massa Multicanal no WhatsApp e Telegram',
    priceFormatted: 'R$ 60,00',
    priceValue: 60,
    badge: 'ALTO ALCANCE 🚀',
    icon: Rocket,
    accentGradient: 'from-indigo-500 to-cyan-500',
    borderColor: 'border-indigo-500/50',
    description:
      'Vincule qualquer link de perfil, página ou produto. O robô automatiza e distribui chamadas estratégicas para redes sociais e canais de nicho alcançando no mínimo 10.000 pessoas a cada ciclo de 30 minutos.',
    benefits: [
      'Alcance garantido de no mínimo 10.000 pessoas / 30 minutos',
      'Disparos reais via WhatsApp, Telegram, Instagram e Redes',
      'Gerador de copys persuasivas de alta conversão com IA',
      'Relatórios e métricas de cliques em tempo real',
      'Senha de liberação imediata',
    ],
  },
  perck: {
    title: 'Pacote Robô Perck • 2M Perfis Facebook',
    subtitle: 'Banco com 2.000.000 Perfis Ativos (Brasil & Argentina)',
    priceFormatted: 'R$ 100,00',
    priceValue: 100,
    badge: 'EXCLUSIVO 👥',
    icon: Database,
    accentGradient: 'from-indigo-600 to-purple-600',
    borderColor: 'border-indigo-500/50',
    description:
      'Disparo de torpedos e link direto para 1.250.000 perfis no Brasil e 750.000 na Argentina, com terminal TCP/IP ao vivo e controle de velocidade até 1.000 envios/segundo.',
    benefits: [
      'Base de dados completa com 2 milhões de perfis reais',
      'Controle Start / Pause / Reset de disparo em massa',
      'Integração oficial Meta Graph API e modo humano seguro',
      'Licença semanal de disparo ilimitado',
      'Senha individual emitida no painel do dono',
    ],
  },
  growth: {
    title: 'Pacote Robô de Crescimento Instagram',
    subtitle: 'Automação de Seguidores Reais e Engajamento',
    priceFormatted: 'R$ 60,00',
    priceValue: 60,
    badge: 'POPULAR ⭐',
    icon: Instagram,
    accentGradient: 'from-pink-500 via-rose-500 to-amber-500',
    borderColor: 'border-pink-500/50',
    description:
      'Automação inteligente de engajamento e atração de novos seguidores reais e qualificados no seu perfil do Instagram através de algoritmos de nicho.',
    benefits: [
      'Atração diária de novos seguidores do seu nicho',
      'Interações e direct automático de boas-vindas',
      'Totalmente seguro e compatível com as diretrizes do Instagram',
      'Senha de ativação rápida',
    ],
  },
  investimentos: {
    title: 'Central de Inteligência Bancária & Câmbio 3D',
    subtitle: 'Comparativo CDB/CDI/Selic, Dólar e Cripto Alavancada',
    priceFormatted: 'R$ 60,00',
    priceValue: 60,
    badge: 'FINANÇAS 🌐',
    icon: Coins,
    accentGradient: 'from-amber-400 to-emerald-400',
    borderColor: 'border-amber-500/50',
    description:
      'Painel interativo com Globo 3D de moedas mundiais, comparativo de rendimento bancário em tempo real e ferramentas de alavancagem de ações e criptomoedas.',
    benefits: [
      'Globo 3D interativo de todas as moedas mundiais',
      'Comparativo: Qual banco rende mais hoje (Nubank, Inter, PicPay, etc.)',
      'Simulador de projeção cripto e alavancagem 5L',
      'Acesso vitalício liberado com senha',
    ],
  },
  vip_all: {
    title: 'Super Pacote Master All-in-One (Tudo Liberado)',
    subtitle: '1.000 Filmes + Robô Trader + Robô Caixa + Tráfego + Câmbio',
    priceFormatted: 'R$ 99,90',
    priceValue: 99.9,
    badge: 'TUDO LIBERADO 👑',
    icon: Crown,
    accentGradient: 'from-yellow-400 via-amber-500 to-yellow-600',
    borderColor: 'border-amber-400',
    description:
      'O pacote definitivo com acesso total a todas as ferramentas, robôs de trading, robô da loteria, disparador de tráfego e todo o catálogo de filmes completos.',
    benefits: [
      '★ Todos os 1.000 filmes completos liberados',
      '★ Robô Trader Pro com velas de 15m e sinais de alta/baixa',
      '★ Robô Loteria Caixa com 50 números e histórico CEF',
      '★ Robô de Tráfego 10k/30min no WhatsApp e Telegram',
      '★ Robô Perck com 2 milhões de perfis Facebook',
      '★ Suporte VIP prioritário direto com o proprietário',
    ],
  },
};

export const PackageActionUnlockModal: React.FC<PackageActionUnlockModalProps> = ({
  isOpen,
  onClose,
  targetModule,
  actionTitle,
  pixKey = '96981153884',
  adminName = 'Raimundo Netto',
  adminPhone = '96981153884',
  onUnlockSuccess,
  onOpenFullCatalog,
}) => {
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [copiedPix, setCopiedPix] = useState(false);

  if (!isOpen) return null;

  const pkg = MODULE_DETAILS[targetModule] || MODULE_DETAILS.filmes;
  const IconComponent = pkg.icon;

  const handleCopyPix = () => {
    navigator.clipboard.writeText(pixKey);
    setCopiedPix(true);
    setTimeout(() => setCopiedPix(false), 2500);
  };

  const handleValidatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = passwordInput.trim().toUpperCase();
    if (!clean) {
      setPasswordError('Digite a sua senha de liberação.');
      return;
    }

    // 1. Check with Central Customer Registration Service
    const verification = CustomerRegistrationService.verifyPassword(clean);

    let isAccepted = verification.isValid;

    // 2. Check known specific package passwords
    if (!isAccepted) {
      const allowedModulePasswords: Record<ProtectedModuleType, string[]> = {
        filmes: ['VIP-CINE100', 'VIP-FILMES60', 'CINEVIP', 'FILME60', 'VIP100', 'VIP-PKG1-PORTAL'],
        trader: ['TRADER200', 'VIP-TRADER150', 'TRADER60', 'TRADER150', 'ROBO200', '3DIAS200', 'OPERACAO200', 'TRADER-MARCOS84'],
        loteria: ['VIP-LOTERIA100', 'LOTERIA60', 'CAIXA50', 'LOTOMANIA70', 'LOTERIA69', 'CAIXA69'],
        disparador: ['VIP-TRAFEGO100', 'TRAFEGO60', 'ZAP-CAMILA91', 'TRAFEGO150', 'TURBO10'],
        perck: ['PERCK100', 'PERCK-TURBO', 'FACEBOOK100'],
        growth: ['INSTA60', 'GROWTH60'],
        investimentos: ['CAMBIO60', 'INVEST60', 'BANCOS60'],
        vip_all: ['MASTER-SUPREMO100', 'VIP-ALL', 'TUDOLIBERADO', 'VITALICIO250'],
      };

      const specificList = allowedModulePasswords[targetModule] || [];
      if (specificList.includes(clean)) {
        isAccepted = true;
      }
    }

    if (isAccepted) {
      setPasswordSuccess(true);
      setPasswordError('');
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });

      try {
        // Save module unlock state in localStorage
        const savedUnlocked: string[] = JSON.parse(
          localStorage.getItem('pn_unlocked_features') || '[]'
        );
        if (!savedUnlocked.includes(targetModule)) {
          savedUnlocked.push(targetModule);
          localStorage.setItem('pn_unlocked_features', JSON.stringify(savedUnlocked));
        }

        if (verification.isMaster || targetModule === 'vip_all') {
          localStorage.setItem('pn_is_user_vip', 'true');
          localStorage.setItem('pn_trader_unlocked_hismiler', 'true');
        }

        window.dispatchEvent(new Event('pn_features_unlocked_changed'));
      } catch {}

      setTimeout(() => {
        onUnlockSuccess(targetModule);
        onClose();
      }, 1200);
    } else {
      setPasswordError(
        'Senha não autorizada para este pacote! Digite a senha cadastrada pelo proprietário ou realize o PIX para liberação.'
      );
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Olá ${adminName}! Estou no aplicativo Portal News AP e quero adquirir o pacote:\n\n📦 *${pkg.title}*\n💰 *Valor:* ${pkg.priceFormatted}\n\nChave PIX: ${pixKey}\n\nJá estou com o aplicativo aberto, por favor me envie a chave/senha de liberação imediata!`
  );

  const cleanAdminPhone = adminPhone.replace(/\D/g, '');
  const formattedAdminPhone = cleanAdminPhone.startsWith('55')
    ? cleanAdminPhone
    : `55${cleanAdminPhone || '96981153517'}`;

  const whatsappUrl = `https://wa.me/${formattedAdminPhone}?text=${whatsappMessage}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div
        className={`relative w-full max-w-2xl bg-neutral-950 border-2 ${pkg.borderColor} rounded-3xl shadow-2xl overflow-hidden my-auto`}
      >
        {/* Glow Header */}
        <div
          className={`h-2.5 w-full bg-gradient-to-r ${pkg.accentGradient} animate-pulse`}
        />

        {/* Top Header Bar */}
        <div className="flex items-start justify-between p-5 sm:p-6 border-b border-neutral-800/80 bg-neutral-900/60">
          <div className="flex items-start gap-3.5">
            <div
              className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${pkg.accentGradient} flex items-center justify-center text-black font-black shadow-lg shrink-0`}
            >
              <IconComponent className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-wider border border-amber-500/40">
                  {pkg.badge}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 text-[10px] font-bold border border-red-500/30 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-red-400" />
                  ACESSO RESTRITO POR PACOTE & SENHA
                </span>
              </div>

              <h3 className="text-lg sm:text-xl font-black text-white">
                {actionTitle ? actionTitle : pkg.title}
              </h3>
              <p className="text-xs text-neutral-400">{pkg.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white rounded-xl hover:bg-neutral-800 transition-colors shrink-0"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-5 sm:p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Explanation Box */}
          <div className="p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800 text-xs text-neutral-300 space-y-2">
            <p className="leading-relaxed">
              Toda a navegação pelo catálogo e demonstrações é 100% aberta, porém para <strong>utilizar, assistir ou operar esta funcionalidade completa</strong>, é necessário a liberação através deste <strong>Pacote de Venda</strong> com sua senha exclusiva.
            </p>
          </div>

          {/* Package Offer Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-neutral-900 via-neutral-900 to-amber-950/20 border border-neutral-800 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs text-neutral-400 font-semibold block">
                  Pacote de Venda Recomendado:
                </span>
                <h4 className="text-base sm:text-lg font-black text-white">
                  {pkg.title}
                </h4>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-[11px] text-neutral-400 block line-through">
                  De R$ 120,00
                </span>
                <div className="text-2xl font-black text-amber-400">
                  {pkg.priceFormatted}
                </div>
                <span className="text-[10px] text-emerald-400 font-bold">
                  Pagamento Único no PIX
                </span>
              </div>
            </div>

            {/* Benefits List */}
            <ul className="space-y-1.5 pt-2 border-t border-neutral-800/80">
              {pkg.benefits.map((benefit, i) => (
                <li
                  key={i}
                  className="flex items-center gap-2 text-xs text-neutral-300"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>

            {/* Direct WhatsApp & PIX Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-900/40 flex items-center justify-center gap-2 transition-transform hover:scale-102"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Pedir Senha no WhatsApp ({adminPhone})</span>
              </a>

              <button
                type="button"
                onClick={handleCopyPix}
                className="py-3 px-4 bg-neutral-800 hover:bg-neutral-700 active:scale-95 text-amber-300 font-bold text-xs rounded-xl border border-neutral-700 flex items-center justify-center gap-2 transition-colors shrink-0"
              >
                {copiedPix ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4 text-amber-400" />
                )}
                <span>{copiedPix ? 'PIX Copiado!' : `Copiar PIX: ${pixKey}`}</span>
              </button>
            </div>
            <div className="text-[11px] text-neutral-400 text-center">
              Administrador: <strong>{adminName}</strong> • Contato direto via WhatsApp: <strong>(96) 98115-3517 ou (96) 98115-3884</strong>
            </div>
          </div>

          {/* Form to Type Password and Unlock */}
          <div className="p-5 rounded-2xl bg-neutral-900/90 border-2 border-amber-500/40 space-y-3">
            <div className="flex items-center gap-2 text-white font-black text-sm">
              <KeyRound className="w-4 h-4 text-amber-400" />
              <span>Já possui a senha liberada? Digite aqui para desbloquear:</span>
            </div>

            <form
              onSubmit={handleValidatePassword}
              className="flex flex-col sm:flex-row items-stretch gap-2.5"
            >
              <div className="relative flex-1">
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Digite sua senha de acesso..."
                  className="w-full bg-neutral-950 border border-neutral-700 focus:border-amber-400 rounded-xl px-4 py-3 text-white text-sm placeholder-neutral-500 outline-none uppercase font-mono tracking-wider"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-3 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 active:scale-95 text-black font-black text-sm rounded-xl shadow-lg transition-transform hover:scale-102 flex items-center justify-center gap-2 shrink-0"
              >
                <ShieldCheck className="w-4 h-4 text-black" />
                <span>Liberar Acesso Agora</span>
              </button>
            </form>

            {passwordError && (
              <div className="p-3 rounded-xl bg-red-950/80 border border-red-500/60 text-red-300 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{passwordError}</span>
              </div>
            )}

            {passwordSuccess && (
              <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/80 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Acesso Liberado com Sucesso! Abrindo conteúdo...</span>
              </div>
            )}
          </div>

          {/* Alternative: View All Packages */}
          {onOpenFullCatalog && (
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullCatalog();
                }}
                className="text-xs text-amber-400 hover:text-amber-300 font-bold underline transition-colors"
              >
                Ver todos os 100 Pacotes de Filmes e Combos Promocionais
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
