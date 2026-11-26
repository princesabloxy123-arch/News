import React, { useState } from 'react';
import { TcpTerminalModal } from './TcpTerminalModal';
import {
  Film,
  Crown,
  Sparkles,
  Newspaper,
  Settings,
  Globe,
  Terminal,
  Menu,
  X,
  Package,
  FileCheck,
  Bot,
  Rocket,
  TrendingUp,
  Instagram,
  Database,
  Lock,
  KeyRound,
  Coins,
  Building2,
  ExternalLink,
  Mail,
  Wallet,
  Radio,
  Smartphone,
  Download
} from 'lucide-react';

import { useFlashSale } from '../hooks/useFlashSale';
import { PWAInstallButton } from './PWAInstallButton';

export type AppTabType =
  | 'movies'
  | 'cadastrosDatabase'
  | 'emailInboxServer'
  | 'walletsAndStocks'
  | 'investmentsWorld'
  | 'salesPackages'
  | 'caixaRobot'
  | 'trafficRobot'
  | 'tradingRobot'
  | 'cryptoBroker'
  | 'instagramRobot'
  | 'lotofacil'
  | 'news'
  | 'admin'
  | 'playStoreGuide';

interface NavbarProps {
  currentTab: AppTabType;
  onSelectTab: (tab: AppTabType) => void;
  isUserVip: boolean;
  onOpenVipModal: () => void;
  onOpenTerms: () => void;
  portalUrl: string;
  showInstallButton?: boolean;
  onOpenLotomaniaVisualizer?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  isUserVip,
  onOpenVipModal,
  onOpenTerms,
  portalUrl,
  showInstallButton = true,
  onOpenLotomaniaVisualizer,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const flashSale = useFlashSale();

  const navItems = [
    { id: 'movies' as const, label: '500+ Filmes', icon: Film },
    { id: 'cadastrosDatabase' as const, label: 'Servidor de Cadastros', icon: Database },
    { id: 'emailInboxServer' as const, label: 'Inbox E-mail (2M Leads)', icon: Mail },
    { id: 'walletsAndStocks' as const, label: 'Globo 3D & Carteiras', icon: Wallet },
    { id: 'investmentsWorld' as const, label: 'Investimentos, Cripto & Dólar', icon: Coins },
    { id: 'cryptoBroker' as const, label: 'Cripto Alavancada (5L)', icon: TrendingUp },
    { id: 'instagramRobot' as const, label: 'Robô Instagram IA', icon: Instagram },
    { id: 'tradingRobot' as const, label: 'Robô Trader IA (5 Velas)', icon: TrendingUp },
    { id: 'caixaRobot' as const, label: 'Robô Loteria Caixa IA', icon: Bot },
    { id: 'trafficRobot' as const, label: 'Robô Tráfego 10k', icon: Rocket },
    { id: 'salesPackages' as const, label: `Pacotes VIP (⚡ ${flashSale.formattedTime})`, icon: Package },
    { id: 'playStoreGuide' as const, label: 'Guia Play Store', icon: Smartphone },
    { id: 'news' as const, label: 'Notícias AP', icon: Newspaper },
    { id: 'admin' as const, label: 'Painel do Dono', icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-neutral-950/90 backdrop-blur-md border-b border-neutral-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        
        {/* Brand / Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => onSelectTab('movies')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 p-0.5 shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-neutral-950 rounded-[14px] flex items-center justify-center text-amber-400">
                <Film className="w-5 h-5" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base sm:text-lg font-black tracking-tight text-white group-hover:text-amber-400 transition-colors">
                  PORTAL NEWS AP
                </span>
                <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                  CINE VIP
                </span>
              </div>
              <p className="text-[10px] text-neutral-400 font-medium">
                Filmes • Pacotes • Lotofácil
              </p>
            </div>
          </button>
        </div>

        {/* Desktop Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            const isRobotTab =
              item.id === 'cadastrosDatabase' ||
              item.id === 'emailInboxServer' ||
              item.id === 'walletsAndStocks' ||
              item.id === 'investmentsWorld' ||
              item.id === 'caixaRobot' ||
              item.id === 'trafficRobot' ||
              item.id === 'tradingRobot' ||
              item.id === 'cryptoBroker' ||
              item.id === 'instagramRobot';

            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  isRobotTab
                    ? isActive
                      ? 'bg-gradient-to-r from-amber-500/30 to-yellow-500/20 text-amber-300 border border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.5)] scale-105'
                      : 'bg-neutral-900/90 text-amber-300 hover:text-white border border-amber-500/40 hover:border-amber-400 animate-btn-zoom-pulse'
                    : isActive
                      ? 'bg-neutral-800 text-amber-400 shadow-inner'
                      : 'text-neutral-300 hover:text-white hover:bg-neutral-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isRobotTab ? 'text-amber-400' : isActive ? 'text-amber-400' : 'text-neutral-400'}`} />
                <span>{item.label}</span>
                {isRobotTab && (
                  <span className="flex h-2 w-2 relative ml-0.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right CTA Actions: VIP Button & Portal Link */}
        <div className="hidden sm:flex items-center gap-2.5">
          {/* Terms Button */}
          <button
            onClick={onOpenTerms}
            className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-900 text-xs flex items-center gap-1 transition-colors"
            title="Termos de Publicação Concedidos"
          >
            <FileCheck className="w-4 h-4 text-emerald-400" />
            <span className="hidden xl:inline text-[11px]">Termos</span>
          </button>

          {/* Botão de Liberar Pacote / Senha */}
          <button
            onClick={onOpenVipModal}
            className="p-2 sm:px-3 sm:py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black text-xs font-black flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all hover:scale-105"
            title="Liberar Acesso com Pacote de Venda & Senha"
          >
            <KeyRound className="w-4 h-4 text-black" />
            <span className="hidden xl:inline text-[11px]">Liberar com Senha</span>
          </button>

          {/* Visualizador da Lotomania Button in Navbar */}
          {onOpenLotomaniaVisualizer && (
            <button
              onClick={onOpenLotomaniaVisualizer}
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black text-xs font-black flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all hover:scale-105"
              title="Abrir Visualizador da Lotomania Oficial"
            >
              <span>🍀</span>
              <span className="hidden lg:inline">Visualizador Lotomania</span>
            </button>
          )}

          {/* Botão Guia Passo a Passo Play Store com Download */}
          <button
            type="button"
            onClick={() => onSelectTab('playStoreGuide')}
            className={`p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md transition-all hover:scale-105 ${
              currentTab === 'playStoreGuide'
                ? 'bg-emerald-400 text-black shadow-emerald-500/50 ring-2 ring-emerald-300'
                : 'bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-black shadow-emerald-950/50'
            }`}
            title="Abrir Toda a Instrução e Baixar Guia Oficial para Publicar no Google Play Store"
          >
            <Download className="w-3.5 h-3.5 text-black" />
            <Smartphone className="w-3.5 h-3.5 text-black" />
            <span className="hidden xl:inline">Guia Play Store (Download)</span>
          </button>

          {/* External Instagram Page Link */}
          <a
            href="https://www.instagram.com/httpsalfaprodutosoficial.shop?srtk=MTlyNXp4cHJjbTFpaQ=="
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 sm:px-3 sm:py-2 rounded-xl bg-gradient-to-r from-pink-600 via-purple-600 to-amber-500 hover:from-pink-500 hover:via-purple-500 hover:to-amber-400 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-pink-600/20 transition-all hover:scale-105"
            title="Abrir Página Oficial no Instagram Real: @httpsalfaprodutosoficial.shop"
          >
            <Instagram className="w-4 h-4" />
            <span className="hidden xl:inline">Alfa Produtos Oficial</span>
            <ExternalLink className="w-3 h-3 opacity-90" />
          </a>

          {/* External portal link */}
          <a
            href={portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title="Ir para www.portalnews-ap.com.br"
          >
            <Globe className="w-4 h-4 text-neutral-400" />
            <span className="hidden lg:inline text-xs">portalnews-ap.com.br</span>
          </a>

          {/* Install App Button (PWA / Android) */}
          {showInstallButton !== false && <PWAInstallButton />}

          {/* VIP Status Pill / Trigger */}
          {isUserVip ? (
            <button
              onClick={onOpenVipModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-500/40 text-amber-300 text-xs font-black shadow-md hover:scale-102 transition-all"
            >
              <Crown className="w-4 h-4 text-amber-400" />
              <span>VIP ATIVO</span>
            </button>
          ) : (
            <button
              onClick={onOpenVipModal}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black text-xs font-black shadow-lg shadow-amber-950/40 transition-all hover:scale-102"
            >
              <Crown className="w-4 h-4" />
              <span>SALA VIP ({flashSale.formatCurrency(flashSale.currentPrice)})</span>
            </button>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center gap-2">
          {showInstallButton !== false && <PWAInstallButton />}

          {!isUserVip && (
            <button
              onClick={onOpenVipModal}
              className="p-2 rounded-xl bg-amber-500 text-black text-xs font-black flex items-center gap-1"
            >
              <Crown className="w-3.5 h-3.5" /> VIP
            </button>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-300"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-neutral-800 bg-neutral-950 p-4 space-y-2 animate-in slide-in-from-top-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            const isRobotTab =
              item.id === 'cadastrosDatabase' ||
              item.id === 'emailInboxServer' ||
              item.id === 'walletsAndStocks' ||
              item.id === 'investmentsWorld' ||
              item.id === 'caixaRobot' ||
              item.id === 'trafficRobot' ||
              item.id === 'tradingRobot' ||
              item.id === 'cryptoBroker' ||
              item.id === 'instagramRobot';

            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold text-left transition-all ${
                  isRobotTab
                    ? isActive
                      ? 'bg-amber-500/20 text-amber-300 border-2 border-amber-400 shadow-lg'
                      : 'bg-neutral-900 text-amber-300 border border-amber-500/40 hover:border-amber-400'
                    : isActive
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                      : 'text-neutral-300 hover:bg-neutral-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isRobotTab ? 'text-amber-400' : ''}`} />
                  <span>{item.label}</span>
                </div>
                {isRobotTab && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-wider border border-amber-500/40 animate-pulse">
                    ROBÔ IA
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-2 border-t border-neutral-800/80 flex flex-col gap-2">
            {onOpenLotomaniaVisualizer && (
              <button
                onClick={() => {
                  onOpenLotomaniaVisualizer();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
              >
                <span>🍀</span>
                <span>Visualizador da Lotomania</span>
              </button>
            )}

            {/* Guia Passo a Passo Play Store no Mobile */}
            <button
              onClick={() => {
                onSelectTab('playStoreGuide');
                setMobileMenuOpen(false);
              }}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-black font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50"
            >
              <Download className="w-4 h-4 text-black" />
              <Smartphone className="w-4 h-4 text-black" />
              <span>Guia Play Store (Download)</span>
            </button>

            <button
              onClick={() => {
                onOpenVipModal();
                setMobileMenuOpen(false);
              }}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-extrabold text-sm flex items-center justify-center gap-2"
            >
              <Crown className="w-4 h-4" />
              {isUserVip ? 'Ver Detalhes do VIP' : 'Assinar Sala VIP via PIX'}
            </button>

            <button
              onClick={() => {
                onOpenTerms();
                setMobileMenuOpen(false);
              }}
              className="w-full py-2.5 rounded-xl bg-neutral-900 text-neutral-300 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <FileCheck className="w-4 h-4 text-emerald-400" />
              Termos de Publicação Concedidos
            </button>

            <button
              onClick={() => {
                onOpenVipModal();
                setMobileMenuOpen(false);
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-black text-xs font-black flex items-center justify-center gap-1.5 shadow-md"
            >
              <KeyRound className="w-4 h-4 text-black" />
              Liberar com Senha / Pacotes
            </button>

            <a
              href="https://www.instagram.com/httpsalfaprodutosoficial.shop?srtk=MTlyNXp4cHJjbTFpaQ=="
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-600 via-purple-600 to-amber-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-pink-600/30"
            >
              <Instagram className="w-4 h-4" />
              Abrir Página Real no Instagram (@httpsalfaprodutosoficial.shop)
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <a
              href={portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 rounded-xl bg-neutral-900 text-neutral-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-2"
            >
              <Globe className="w-4 h-4" />
              Visitar www.portalnews-ap.com.br
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
