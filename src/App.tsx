import React, { useState, useEffect } from 'react';
import {
  initialVideos,
  initialVipPasswords,
  initialOwnerConfig,
  initialNews,
  initialVipRequests,
  initialPackages,
} from './data/initialData';
import {
  VideoItem,
  VipPassword,
  OwnerConfig,
  VipAccessRequest,
  PortalNewsItem,
  VideoPackage,
} from './types';
import { Navbar, AppTabType } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { WelcomeVideoSection } from './components/WelcomeVideoSection';
import { MovieCatalog } from './components/MovieCatalog';
import { CaixaLotteryRobot } from './components/CaixaLotteryRobot';
import { TrafficDisparadorRobot } from './components/TrafficDisparadorRobot';
import { TradingRobotView } from './components/TradingRobotView';
import { InstagramGrowthRobot } from './components/InstagramGrowthRobot';
import { JhonPerckHumanoid } from './components/JhonPerckHumanoid';
import { RobotVideoDemoModal, DemoRobotType } from './components/RobotVideoDemoModal';
import { SalesPackagesModal } from './components/SalesPackagesModal';
import { LotofacilGenerator } from './components/LotofacilGenerator';
import { PortalNewsFeed } from './components/PortalNewsFeed';
import { AdminPanel } from './components/AdminPanel';
import { VideoPlayerModal } from './components/VideoPlayerModal';
import { VipLoungeModal } from './components/VipLoungeModal';
import { TermsModal } from './components/TermsModal';
import { Footer } from './components/Footer';
import { FloatingRobotWidget } from './components/FloatingRobotWidget';
import { InstagramFeedLiveDisparadorWidget } from './components/InstagramFeedLiveDisparadorWidget';
import { salesPackagesList } from './data/salesPackages';

import { generate1000MoviesCatalog } from './data/moviesCatalog1000';
import { initialMoviePackages10 } from './data/moviePackages10';
import { useRealVisitorTracker } from './hooks/useRealVisitorTracker';
import { FlashSaleBanner } from './components/FlashSaleBanner';
import { Package10TabsView } from './components/Package10TabsView';
import { Lotomania50SecretPanel } from './components/Lotomania50SecretPanel';
import { LotteryVisualizerModal } from './components/LotteryVisualizerModal';
import { CryptoLeverageBrokerTool } from './components/CryptoLeverageBrokerTool';
import { HomeLiveCandleGraphShowcase } from './components/HomeLiveCandleGraphShowcase';
import { BankInvestmentAndCurrencyRobot } from './components/BankInvestmentAndCurrencyRobot';
import { InvestmentWalletsAndLeverageStocks } from './components/InvestmentWalletsAndLeverageStocks';
import { EmailInboxServerTool } from './components/EmailInboxServerTool';
import { CustomerRegistrationDatabaseAdmin } from './components/CustomerRegistrationDatabaseAdmin';
import { FloatingWorld3DMarketGlobe } from './components/FloatingWorld3DMarketGlobe';
import { RealAudienceAdminHUD } from './components/RealAudienceAdminHUD';
import { RealAudienceRollingTicker } from './components/RealAudienceRollingTicker';
import { RealAudienceTelemetryService } from './services/realAudienceTelemetryService';
import { SessionVideoRecorderService } from './services/sessionVideoRecorderService';
import { MoviePackage10 } from './types';
import { PlayStorePublishGuideView } from './components/PlayStorePublishGuideView';
import { PackageActionUnlockModal, ProtectedModuleType } from './components/PackageActionUnlockModal';
import { CustomerRegistrationService } from './services/customerRegistrationService';
import { FloatingMarketGainsNotificationWidget } from './components/FloatingMarketGainsNotificationWidget';
import { FloatingJhonPerck3DCompanion } from './components/FloatingJhonPerck3DCompanion';

export default function App() {
  const [currentTab, setCurrentTab] = useState<AppTabType>('movies');
  const [isLotteryVisualizerModalOpen, setIsLotteryVisualizerModalOpen] = useState(false);
  const [lotteryVisualizerTab, setLotteryVisualizerTab] = useState<'lotomania' | 'lotofacil' | 'megasena' | 'quina'>('lotomania');

  const handleOpenLotomaniaVisualizer = () => {
    setLotteryVisualizerTab('lotomania');
    setIsLotteryVisualizerModalOpen(true);
  };

  const [ownerConfig, setOwnerConfig] = useState<OwnerConfig>(() => {
    try {
      const saved = localStorage.getItem('pn_owner_config');
      if (saved) {
        const parsed = JSON.parse(saved);
        const resolvedPassword =
          !parsed.adminPassword ||
          parsed.adminPassword === 'admin123' ||
          parsed.adminPassword === 'ADMIN2025' ||
          parsed.adminPassword === 'hismiler0228'
            ? 'hismi123'
            : parsed.adminPassword;
        return { ...initialOwnerConfig, ...parsed, adminPassword: resolvedPassword };
      }
      return initialOwnerConfig;
    } catch {
      return initialOwnerConfig;
    }
  });

  // Inicializar o Servidor de Gravação Automática de Tela e Ações do Visitante
  useEffect(() => {
    SessionVideoRecorderService.initAutoRecorder(() => currentTab);
  }, []);

  // Heartbeat de audiência (envia batimentos para o servidor e registra ao vivo o que o visitante está mexendo)
  useEffect(() => {
    RealAudienceTelemetryService.startHeartbeat(() => currentTab);

    const tabDescriptions: Record<string, string> = {
      movies: 'Assistindo / Navegando no Catálogo de 1.000 Filmes',
      tradingRobot: 'Operando Robô Trader Pro (Velas de 15m & R1)',
      caixaRobot: 'Gerando Palpites no Robô Loteria Caixa',
      trafficRobot: 'Disparador de Tráfego & Mensagens em Massa',
      growthRobot: 'Robô de Crescimento & Seguidores Instagram',
      vipLounge: 'Na Sala VIP de Filmes e Séries',
      news: 'Lendo Notícias do Amapá (Portal News)',
      admin: 'Acessando Painel do Dono',
      cadastrosDatabase: 'No Servidor Central de Cadastros e Audiência',
      salesPackages: 'Visualizando Pacotes de Filmes e Robôs',
      bankInvestmentRobot: 'Operando Robô Bancário de Moedas e Câmbio',
      investmentsLeverage: 'Visualizando Carteiras e Alavancagem',
      emailInboxServer: 'Acessando Caixa de E-mails do Servidor',
      playstoreGuide: 'Consultando Guia da Google Play Store',
    };

    const actionText = tabDescriptions[currentTab] || `Navegando na aba ${currentTab}`;
    RealAudienceTelemetryService.recordUserAction(actionText, currentTab);

    SessionVideoRecorderService.recordEvent({
      type: 'navigation',
      xPercent: 50,
      yPercent: 12,
      targetLabel: `Apertou na aba: ${actionText}`,
      currentTab,
      screenView: currentTab,
      details: `Navegou para a tela ${currentTab}`,
    });
  }, [currentTab]);

  // Visitor Tracking: Real Telemetry for Owner & Public Counter / Recent Sales (with Owner's chosen range)
  const { onlineCount, recentPurchase, dismissPurchaseNotice, realVisitors, clearRealVisitors } =
    useRealVisitorTracker(currentTab, ownerConfig.visitorCountRange || '50_100');

  // LocalStorage-backed state for customized and 1.000 Filmes Completos do YouTube
  const [movies, setMovies] = useState<VideoItem[]>(() => {
    try {
      // 1. Customized user catalog (additions & deletions preserved)
      const savedCustom = localStorage.getItem('pn_movies_custom_v2');
      if (savedCustom) {
        const parsed = JSON.parse(savedCustom);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }

      // 2. Fallback to v1 if present
      const savedV1 = localStorage.getItem('pn_movies_1000_v1');
      if (savedV1) {
        const parsedV1 = JSON.parse(savedV1);
        if (Array.isArray(parsedV1) && parsedV1.length > 0) {
          return parsedV1;
        }
      }

      const initial1000 = generate1000MoviesCatalog();
      localStorage.setItem('pn_movies_custom_v2', JSON.stringify(initial1000));
      return initial1000;
    } catch {
      return generate1000MoviesCatalog();
    }
  });

  const [moviePackages] = useState<MoviePackage10[]>(initialMoviePackages10);

  const [packages, setPackages] = useState<VideoPackage[]>(() => {
    try {
      const saved = localStorage.getItem('pn_packages');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return initialPackages;
    } catch {
      return initialPackages;
    }
  });

  const [vipPasswords, setVipPasswords] = useState<VipPassword[]>(() => {
    try {
      const saved = localStorage.getItem('pn_vip_passwords');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return initialVipPasswords;
    } catch {
      return initialVipPasswords;
    }
  });

  const [vipRequests, setVipRequests] = useState<VipAccessRequest[]>(() => {
    try {
      const saved = localStorage.getItem('pn_vip_requests');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return initialVipRequests;
    } catch {
      return initialVipRequests;
    }
  });

  const [isUserVip, setIsUserVip] = useState<boolean>(() => {
    return localStorage.getItem('pn_is_user_vip') === 'true';
  });

  // Track purchased/unlocked commercial packages (R$ 50+)
  const [unlockedPackages, setUnlockedPackages] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('pn_unlocked_packages');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Modals state
  const [isTraderUnlocked, setIsTraderUnlocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem('pn_trader_unlocked_hismiler') === 'true';
    } catch {
      return false;
    }
  });

  const [unlockedFeatures, setUnlockedFeatures] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('pn_unlocked_features');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const handleFeaturesSync = () => {
      try {
        const saved = localStorage.getItem('pn_unlocked_features');
        setUnlockedFeatures(saved ? JSON.parse(saved) : []);
      } catch {}
    };
    window.addEventListener('pn_features_unlocked_changed', handleFeaturesSync);
    window.addEventListener('storage', handleFeaturesSync);
    return () => {
      window.removeEventListener('pn_features_unlocked_changed', handleFeaturesSync);
      window.removeEventListener('storage', handleFeaturesSync);
    };
  }, []);

  const [actionUnlockModal, setActionUnlockModal] = useState<{
    isOpen: boolean;
    targetModule: ProtectedModuleType;
    actionTitle?: string;
  }>({
    isOpen: false,
    targetModule: 'filmes',
  });

  useEffect(() => {
    const handleSync = () => {
      try {
        setIsTraderUnlocked(localStorage.getItem('pn_trader_unlocked_hismiler') === 'true');
      } catch {}
    };
    window.addEventListener('pn_trader_unlocked_changed', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('pn_trader_unlocked_changed', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  // Tela principal sempre aberta (tela de bloqueio removida)

  const [isVipModalOpen, setIsVipModalOpen] = useState(false);
  const [isSalesPackagesModalOpen, setIsSalesPackagesModalOpen] = useState(false);
  const [selectedCheckoutPackageId, setSelectedCheckoutPackageId] = useState<string>('pkg_10m_1');
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
  const [isVideoDemoOpen, setIsVideoDemoOpen] = useState(false);
  const [videoDemoInitialRobot, setVideoDemoInitialRobot] = useState<DemoRobotType>('trading');
  const [playerMovie, setPlayerMovie] = useState<VideoItem | null>(null);
  const [playerInitialMode, setPlayerInitialMode] = useState<'trailer' | 'full'>('trailer');

  // Registrar ação ao vivo e gravação de tela quando o usuário abre um filme para assistir
  useEffect(() => {
    if (playerMovie) {
      RealAudienceTelemetryService.recordUserAction(`Assistindo filme: ${playerMovie.title}`, 'movies');
      SessionVideoRecorderService.recordEvent({
        type: 'video_play',
        xPercent: 50,
        yPercent: 50,
        targetLabel: `Deu Play no filme: "${playerMovie.title}"`,
        currentTab: 'movies',
        screenView: 'movies',
        details: `Assistindo ${playerMovie.title} (${playerMovie.category})`,
      });
    }
  }, [playerMovie]);

  const handleOpenBuyPackage = (packageId?: string) => {
    if (packageId) {
      setSelectedCheckoutPackageId(packageId);
    }
    setIsSalesPackagesModalOpen(true);
  };

  const handleOpenVideoDemo = (robot: DemoRobotType = 'trading') => {
    setVideoDemoInitialRobot(robot);
    setIsVideoDemoOpen(true);
  };

  // Save changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('pn_movies_custom_v2', JSON.stringify(movies));
      localStorage.setItem('pn_movies_500_v1', JSON.stringify(movies));
    } catch (e) {
      console.warn('localStorage quota warning:', e);
    }
  }, [movies]);

  useEffect(() => {
    localStorage.setItem('pn_packages', JSON.stringify(packages));
  }, [packages]);

  useEffect(() => {
    localStorage.setItem('pn_vip_passwords', JSON.stringify(vipPasswords));
  }, [vipPasswords]);

  useEffect(() => {
    localStorage.setItem('pn_owner_config', JSON.stringify(ownerConfig));
  }, [ownerConfig]);

  useEffect(() => {
    localStorage.setItem('pn_vip_requests', JSON.stringify(vipRequests));
  }, [vipRequests]);

  useEffect(() => {
    localStorage.setItem('pn_is_user_vip', isUserVip ? 'true' : 'false');
  }, [isUserVip]);

  useEffect(() => {
    localStorage.setItem('pn_unlocked_packages', JSON.stringify(unlockedPackages));
  }, [unlockedPackages]);

  // Initial Sync: Load persisted movies catalog from backend server
  useEffect(() => {
    fetch('/api/movies')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.movies) && data.movies.length > 0) {
          setMovies(data.movies);
          try {
            localStorage.setItem('pn_movies_custom_v2', JSON.stringify(data.movies));
          } catch {}
        }
      })
      .catch((err) => {
        console.warn('Could not fetch /api/movies:', err);
      });
  }, []);

  // 1. Initial Global Sync: Fetch server-owner-config on startup so ALL devices see the same owner video
  useEffect(() => {
    fetch('/api/owner-config')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.config) {
          const resolvedPassword =
            !data.config.adminPassword ||
            data.config.adminPassword === 'admin123' ||
            data.config.adminPassword === 'ADMIN2025'
              ? 'hismiler0228'
              : data.config.adminPassword;
          const merged = { ...initialOwnerConfig, ...data.config, adminPassword: resolvedPassword };
          setOwnerConfig(merged);
          try {
            localStorage.setItem('pn_owner_config', JSON.stringify(merged));
          } catch {}
        } else {
          try {
            const savedLocal = localStorage.getItem('pn_owner_config');
            if (savedLocal) {
              const parsed = JSON.parse(savedLocal);
              if (parsed.welcomeVideoUrl && parsed.welcomeVideoUrl !== initialOwnerConfig.welcomeVideoUrl) {
                const toPush = { ...initialOwnerConfig, ...parsed, adminPassword: 'hismiler0228' };
                fetch('/api/owner-config', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ config: toPush }),
                }).catch(() => {});
              }
            }
          } catch {}
        }
      })
      .catch((err) => {
        console.warn('Could not fetch server-owner-config:', err);
      });
  }, []);

  // Update owner config handler that updates local state AND persists to server across all devices
  const handleUpdateOwnerConfig = (newConfig: OwnerConfig) => {
    const resolvedPassword =
      !newConfig.adminPassword ||
      newConfig.adminPassword === 'admin123' ||
      newConfig.adminPassword === 'ADMIN2025'
        ? 'hismiler0228'
        : newConfig.adminPassword;

    const finalConfig = { ...newConfig, adminPassword: resolvedPassword };
    setOwnerConfig(finalConfig);

    try {
      localStorage.setItem('pn_owner_config', JSON.stringify(finalConfig));
    } catch {}

    // Send to server so it's permanently stored for ALL other devices that open the app link!
    fetch('/api/owner-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ config: finalConfig }),
    }).catch((err) => {
      console.warn('Failed to persist owner-config to server:', err);
    });
  };

  // Video playback triggers
  const handleWatchTrailer = (movie: VideoItem) => {
    setPlayerMovie(movie);
    setPlayerInitialMode('trailer');
  };

  const handleWatchFull = (movie: VideoItem) => {
    setPlayerMovie(movie);
    setPlayerInitialMode('full');
  };

  // Password verification
  const handleUnlockWithPassword = (enteredPassword: string, videoId?: string): boolean => {
    const clean = enteredPassword.trim().toUpperCase();

    // 1. Check with Central Customer Registration Service (client and master passwords)
    const verification = CustomerRegistrationService.verifyPassword(clean);
    if (verification.isValid) {
      if (verification.isMaster) {
        setIsUserVip(true);
        setIsTraderUnlocked(true);
        try {
          localStorage.setItem('pn_is_user_vip', 'true');
          localStorage.setItem('pn_trader_unlocked_hismiler', 'true');
          localStorage.setItem(
            'pn_unlocked_features',
            JSON.stringify(['filmes', 'trader', 'loteria', 'disparador', 'perck', 'growth', 'investimentos', 'vip_all'])
          );
          window.dispatchEvent(new Event('pn_features_unlocked_changed'));
          window.dispatchEvent(new Event('pn_trader_unlocked_changed'));
        } catch {}
        return true;
      }

      if (verification.matchedClient) {
        const clientMods = verification.matchedClient.unlockedModules || [];
        if (clientMods.includes('vip_all')) {
          setIsUserVip(true);
          setIsTraderUnlocked(true);
        }
        if (clientMods.includes('trader')) {
          setIsTraderUnlocked(true);
        }
        try {
          const currentFeats: string[] = JSON.parse(localStorage.getItem('pn_unlocked_features') || '[]');
          const merged = Array.from(new Set([...currentFeats, ...clientMods]));
          localStorage.setItem('pn_unlocked_features', JSON.stringify(merged));
          window.dispatchEvent(new Event('pn_features_unlocked_changed'));
          window.dispatchEvent(new Event('pn_trader_unlocked_changed'));
        } catch {}
        return true;
      }
      return true;
    }

    // 2. Check against master passwords: HIS242254, HIS123, HISMI123, HISMILER0228, PRICIANE242
    if (
      clean === 'HIS242254' ||
      clean === 'HIS123' ||
      clean === 'HISMI123' ||
      clean === 'HISMILER' ||
      clean === 'HISMILER0228' ||
      clean === 'PRICIANE242' ||
      clean === ownerConfig.adminPassword.toUpperCase()
    ) {
      setIsUserVip(true);
      setIsTraderUnlocked(true);
      try {
        localStorage.setItem('pn_is_user_vip', 'true');
        localStorage.setItem('pn_jhon_unlocked', 'true');
        localStorage.setItem('pn_main_screen_unlocked', 'true');
        localStorage.setItem('pn_trader_unlocked_hismiler', 'true');
        localStorage.setItem(
          'pn_unlocked_features',
          JSON.stringify(['filmes', 'trader', 'loteria', 'disparador', 'perck', 'growth', 'investimentos', 'vip_all'])
        );
        window.dispatchEvent(new Event('pn_features_unlocked_changed'));
        window.dispatchEvent(new Event('pn_trader_unlocked_changed'));
      } catch {}
      handleUnlockPackage('pkg_trading_3dias');
      handleUnlockPackage('pkg_trading_ai');
      handleUnlockPackage('pkg_completo_master');
      return true;
    }

    // Check against general VIP passwords or assigned user passwords
    const matchedVip = vipPasswords.find((p) => p.active && p.code.toUpperCase() === clean);
    if (matchedVip) {
      if (matchedVip.packageId) {
        handleUnlockPackage(matchedVip.packageId);
      }
      if (matchedVip.packageId === 'pkg_trading_3dias' || matchedVip.packageId === 'pkg_trading_ai') {
        setIsTraderUnlocked(true);
        try {
          localStorage.setItem('pn_trader_unlocked_hismiler', 'true');
          localStorage.setItem('pn_trader_3dias_license', String(Date.now() + 3 * 24 * 60 * 60 * 1000));
          window.dispatchEvent(new Event('pn_trader_unlocked_changed'));
        } catch {}
      }
      setIsUserVip(true);
      return true;
    }

    // Check if entered password unlocks trading robot packages (R$ 200 3 days or R$ 150)
    if (
      clean === 'TRADER200' ||
      clean === 'VIP-TRADER200' ||
      clean === 'OPERACAO200' ||
      clean === '3DIAS200' ||
      clean === 'ROBO200'
    ) {
      setIsTraderUnlocked(true);
      try {
        localStorage.setItem('pn_trader_unlocked_hismiler', 'true');
        localStorage.setItem('pn_trader_3dias_license', String(Date.now() + 3 * 24 * 60 * 60 * 1000));
        window.dispatchEvent(new Event('pn_trader_unlocked_changed'));
      } catch {}
      handleUnlockPackage('pkg_trading_3dias');
      handleUnlockPackage('pkg_trading_ai');
      return true;
    }

    if (clean === 'TRADER150' || clean === 'VIP-TRADER150') {
      handleUnlockPackage('pkg_trading_ai');
      return true;
    }

    const matchedSalesPkg = salesPackagesList.find(
      (pkg) => pkg.packagePassword.toUpperCase() === clean
    );
    if (matchedSalesPkg) {
      handleUnlockPackage(matchedSalesPkg.id);
      return true;
    }

    // Check if password unlocks any 10-movie package (e.g. VIP-PKG1-PORTAL)
    const matched10mPkg = moviePackages.find(
      (pkg) => pkg.packagePassword.toUpperCase() === clean
    );
    if (matched10mPkg) {
      handleUnlockPackage(matched10mPkg.id);
      return true;
    }

    // Check if the specific movie has a matching custom password
    if (videoId) {
      const target = movies.find((m) => m.id === videoId);
      if (target?.customPassword && target.customPassword.toUpperCase() === clean) {
        return true;
      }
    }

    return false;
  };

  // Unlock package by ID
  const handleUnlockPackage = (pkgId: string) => {
    if (!unlockedPackages.includes(pkgId)) {
      setUnlockedPackages((prev) => [...prev, pkgId]);
    }
    // If master package purchased, unlock general VIP as well
    if (pkgId === 'pkg_completo_master') {
      setIsUserVip(true);
    }
  };

  // Check feature permissions
  const hasLotteryRobotAccess =
    isUserVip ||
    unlockedFeatures.includes('vip_all') ||
    unlockedFeatures.includes('loteria') ||
    unlockedPackages.includes('pkg_cinema_loteria') ||
    unlockedPackages.includes('pkg_completo_master') ||
    unlockedPackages.includes('pkg_loteria_pro');

  const hasTrafficRobotAccess =
    isUserVip ||
    unlockedFeatures.includes('vip_all') ||
    unlockedFeatures.includes('disparador') ||
    unlockedPackages.includes('pkg_cinema_trafego') ||
    unlockedPackages.includes('pkg_completo_master') ||
    unlockedPackages.includes('pkg_trafego_turbo');

  const hasTradingRobotAccess =
    isUserVip ||
    unlockedFeatures.includes('vip_all') ||
    unlockedFeatures.includes('trader') ||
    isTraderUnlocked ||
    unlockedPackages.includes('pkg_trading_3dias');

  // Explicit save all movies to server handler (never resets back!)
  const handleSaveAllMoviesToServer = async (moviesToSave?: VideoItem[]): Promise<boolean> => {
    const list = moviesToSave || movies;
    try {
      localStorage.setItem('pn_movies_custom_v2', JSON.stringify(list));
      const res = await fetch('/api/movies/save-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ movies: list }),
      });
      const data = await res.json();
      return !!data.success;
    } catch (err) {
      console.error('Error saving movies to server:', err);
      return false;
    }
  };

  // Add movie with server persistence
  const handleAddMovie = (newMovie: Omit<VideoItem, 'id' | 'addedAt'>) => {
    const movieWithId: VideoItem = {
      ...newMovie,
      id: 'movie_' + Date.now(),
      addedAt: new Date().toISOString(),
      hasSubtitles: true,
      audioLanguage: 'Português (Brasil)',
      subtitleLanguages: ['Português (Brasil)', 'Português (Automático)'],
    };
    setMovies((prev) => {
      const updated = [movieWithId, ...prev];
      fetch('/api/movies/save-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ movies: updated }),
      }).catch(() => {});
      return updated;
    });
  };

  // Add multiple movies in bulk (YouTube channel import) with server persistence
  const handleAddBatchMovies = (newMoviesList: Array<Omit<VideoItem, 'id' | 'addedAt'>>) => {
    const created: VideoItem[] = newMoviesList.map((m, idx) => ({
      ...m,
      id: 'movie_yt_' + (Date.now() + idx),
      addedAt: new Date().toISOString(),
      hasSubtitles: true,
      audioLanguage: 'Português (Brasil)',
      subtitleLanguages: ['Português (Brasil)', 'Português (Automático)'],
    }));
    setMovies((prev) => {
      const updated = [...created, ...prev];
      fetch('/api/movies/save-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ movies: updated }),
      }).catch(() => {});
      return updated;
    });
  };

  // Delete movie with server persistence
  const handleDeleteMovie = (id: string) => {
    setMovies((prev) => {
      const updated = prev.filter((m) => m.id !== id);
      fetch('/api/movies/save-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ movies: updated }),
      }).catch(() => {});
      return updated;
    });
  };

  // Add VIP Password / User Password
  const handleAddVipPassword = (pwd: {
    code: string;
    description: string;
    packageId?: string;
    assignedToName?: string;
    assignedToWhatsapp?: string;
    assignedToEmail?: string;
  }) => {
    const newPwdItem: VipPassword = {
      id: 'vip_pwd_' + Date.now(),
      code: pwd.code,
      description: pwd.description,
      packageId: pwd.packageId,
      assignedToName: pwd.assignedToName,
      assignedToWhatsapp: pwd.assignedToWhatsapp,
      assignedToEmail: pwd.assignedToEmail,
      active: true,
      createdAt: new Date().toISOString(),
    };
    setVipPasswords((prev) => [newPwdItem, ...prev]);
  };

  // Toggle VIP Password active/inactive
  const handleToggleVipPassword = (id: string) => {
    setVipPasswords((prev) =>
      prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p))
    );
  };

  // Delete VIP Password
  const handleDeleteVipPassword = (id: string) => {
    setVipPasswords((prev) => prev.filter((p) => p.id !== id));
  };

  // Handle client request for VIP password
  const handleSubmitVipRequest = (req: Omit<VipAccessRequest, 'id' | 'requestedAt' | 'status'>) => {
    const newReq: VipAccessRequest = {
      ...req,
      id: 'req_' + Date.now(),
      status: 'pendente',
      requestedAt: new Date().toLocaleString('pt-BR'),
    };
    setVipRequests((prev) => [newReq, ...prev]);
  };

  // Approve client request
  const handleApproveRequest = (requestId: string, passwordCode: string) => {
    setVipRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, status: 'aprovado', sentPassword: passwordCode }
          : r
      )
    );
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans selection:bg-amber-500 selection:text-black relative">
      {/* Navbar Header */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        isUserVip={isUserVip}
        onOpenVipModal={() => setIsSalesPackagesModalOpen(true)}
        onOpenTerms={() => setIsTermsModalOpen(true)}
        portalUrl={ownerConfig.portalUrl}
        showInstallButton={ownerConfig.showInstallButton !== false}
        onOpenLotomaniaVisualizer={handleOpenLotomaniaVisualizer}
      />

      {/* ÍCONE FLUTUANTE NA TELA PRINCIPAL: NOTIFICAÇÃO DE MOEDAS SUBINDO NA BOLSA E BANCO QUE PAGA MAIS */}
      <FloatingMarketGainsNotificationWidget
        onOpenInvestmentsTab={() => {
          setCurrentTab('investmentsWorld');
        }}
        onOpenTradingTab={() => {
          setCurrentTab('tradingRobot');
        }}
      />

      {/* BARRA ROLANTE DE AUDIÊNCIA REAL: IP, APARELHO, CIDADE E HORA (VISÍVEL SOMENTE NO DISPOSITIVO CADASTRADO DO ADMINISTRADOR) */}
      <RealAudienceRollingTicker />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10">
        
        {/* TAB 1: 1.000 FILMES COMPLETOS & ABAS DE PACOTES DE 10 FILMES */}
        {currentTab === 'movies' && (
          <div className="space-y-8">

            {/* Notificação de Valor Relâmpago com Contador e Pessoas Online */}
            <FlashSaleBanner
              onlineCount={onlineCount}
              onOpenPackages={() => {
                const el = document.getElementById('package-10m-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
                else handleOpenBuyPackage('pkg_10m_1');
              }}
              pixKey={ownerConfig.pixKey}
            />

            {/* BOTÃO EM DESTAQUE NA TELA PRINCIPAL: VISUALIZADOR DA LOTOMANIA (SENHA HISMILER) */}
            <div className="rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-emerald-950/90 via-neutral-900 to-teal-950/90 border-2 border-emerald-500/60 shadow-2xl shadow-emerald-950/50 space-y-4">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 via-teal-400 to-emerald-600 flex items-center justify-center text-black font-black text-2xl shadow-lg shadow-emerald-500/40 shrink-0 animate-pulse">
                    🍀
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base sm:text-xl font-black text-white">
                        Visualizador da Lotomania Oficial
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider border border-emerald-500/40 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                        10 CONCURSOS CEF 2026
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                        ACESSO RESTRITO VIP
                      </span>
                    </div>
                    <p className="text-xs text-neutral-300">
                      Visualização completa dos 10 últimos concursos, análise de probabilidade das dezenas mais sorteadas e gerador oficial dos 50 números (Aposta R$ 70,00).
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                  <button
                    type="button"
                    onClick={handleOpenLotomaniaVisualizer}
                    className="flex-1 lg:flex-initial px-6 py-3.5 bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500 hover:from-emerald-300 hover:to-teal-200 active:scale-95 text-black font-black text-sm sm:text-base rounded-2xl shadow-xl shadow-emerald-900/60 flex items-center justify-center gap-2.5 transition-all hover:scale-105"
                  >
                    <span className="text-lg">🍀</span>
                    <span>Visualizador da Lotomania</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const el = document.getElementById('lotomania-50-section');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-4 py-3.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 text-xs font-bold rounded-2xl flex items-center justify-center gap-1.5 transition-all"
                  >
                    <span>🔢 50 Números de Ouro (R$ 70)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setLotteryVisualizerTab('lotofacil');
                      setIsLotteryVisualizerModalOpen(true);
                    }}
                    className="px-3.5 py-3.5 bg-neutral-900/80 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-neutral-800 text-xs font-bold rounded-2xl flex items-center justify-center gap-1 transition-all"
                    title="Outras Loterias (Lotofácil, Mega-Sena, Quina)"
                  >
                    <span>🎯 Outras Loterias</span>
                  </button>
                </div>
              </div>
            </div>

            {/* GLOBO 3D AO VIVO NA TELA PRINCIPAL: BOLSAS, AÇÕES & CRIPTOS MAIS VALORIZADAS */}
            <FloatingWorld3DMarketGlobe
              onNavigateToInvestments={() => setCurrentTab('investmentsWorld')}
              onNavigateToTrader={() => setCurrentTab('tradingRobot')}
              isFloatingOnly={false}
            />

            {/* GRÁFICO DE OPERAÇÕES AO VIVO NA TELA PRINCIPAL (DEMONSTRAÇÃO PARA VISITANTES SEM SINAIS DE ALTA/BAIXA) */}
            <div id="home-candle-showcase-section">
              <HomeLiveCandleGraphShowcase
                onNavigateToTrader={() => setCurrentTab('tradingRobot')}
                onOpenBuyModal={() => setIsSalesPackagesModalOpen(true)}
                isTraderUnlocked={hasTradingRobotAccess}
                onUnlockWithPassword={handleUnlockWithPassword}
              />
            </div>

            {/* Official Welcome Video Section (Owner Video - Medium Size) - Exibição no Topo */}
            {ownerConfig.welcomeVideoEnabled !== false && ownerConfig.welcomeVideoPosition !== 'belowHero' && (
              <WelcomeVideoSection
                videoUrl={ownerConfig.welcomeVideoUrl}
                title={ownerConfig.welcomeVideoTitle}
                description={ownerConfig.welcomeVideoDescription}
                pixKey={ownerConfig.pixKey}
                onOpenVipModal={() => handleOpenBuyPackage('pkg_cinema_loteria')}
                onOpenAdmin={() => setCurrentTab('admin')}
              />
            )}

            {/* ROBÔ DA LOTOMANIA: 50 NÚMEROS MAIS SORTEADOS (BLOQUEADO COM SENHA HISMILER • APOSTA R$ 70,00) */}
            <div id="lotomania-50-section">
              <Lotomania50SecretPanel
                onUnlockWithPassword={handleUnlockWithPassword}
                pixKey={ownerConfig.pixKey}
                onOpenCaixaRobotTab={() => setCurrentTab('caixaRobot')}
              />
            </div>

            {/* ABAS DE PACOTES DE 10 FILMES COMPLETOS + ROBÔS (R$ 60 A R$ 100) */}
            <div id="package-10m-section">
              <Package10TabsView
                packages={moviePackages}
                allMovies={movies}
                unlockedPackages={unlockedPackages}
                isUserVip={isUserVip}
                pixKey={ownerConfig.pixKey}
                onWatchMovie={(m) => {
                  setPlayerMovie(m);
                  setPlayerInitialMode('full');
                }}
                onOpenUnlockModal={(pkgId) => {
                  handleOpenBuyPackage(pkgId || 'pkg_10m_1');
                }}
                onOpenTraderDemo={() => handleOpenVideoDemo('trading')}
                onOpenCaixaDemo={() => handleOpenVideoDemo('caixa')}
                onOpenTrafficDemo={() => handleOpenVideoDemo('traffic')}
              />
            </div>

            {/* Visualizer Hero with Background Trailer */}
            <HeroBanner
              movies={movies}
              isUserVip={isUserVip}
              onWatchTrailer={handleWatchTrailer}
              onWatchFull={handleWatchFull}
              onOpenVipModal={() => setIsSalesPackagesModalOpen(true)}
              onNavigateToLotofacil={() => setCurrentTab('caixaRobot')}
              portalUrl={ownerConfig.portalUrl}
            />

            {/* Official Welcome Video Section (Owner Video - Medium Size) - Se configurado para abaixo do Hero */}
            {ownerConfig.welcomeVideoEnabled !== false && ownerConfig.welcomeVideoPosition === 'belowHero' && (
              <WelcomeVideoSection
                videoUrl={ownerConfig.welcomeVideoUrl}
                title={ownerConfig.welcomeVideoTitle}
                description={ownerConfig.welcomeVideoDescription}
                pixKey={ownerConfig.pixKey}
                onOpenVipModal={() => setIsSalesPackagesModalOpen(true)}
                onOpenAdmin={() => setCurrentTab('admin')}
              />
            )}

            {/* Movie Catalog Grid with 1.000 Full Movies */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-white">
                    Catálogo de Filmes Completos ({movies.length} Títulos de 1h30+ Disponíveis)
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Filmes completos de longa-metragem dublados no YouTube com legendas e tradutor em português
                  </p>
                </div>
              </div>

              <MovieCatalog
                movies={movies}
                isUserVip={isUserVip}
                onWatchTrailer={handleWatchTrailer}
                onWatchFull={handleWatchFull}
                onOpenVipModal={() => setIsSalesPackagesModalOpen(true)}
              />
            </div>
          </div>
        )}

        {/* TAB 2: ROBÔ TRADER IA PRO (5 CANDLESTICKS, IQ OPTION, AÇÕES & CRIPTO) */}
        {currentTab === 'tradingRobot' && (
          <TradingRobotView
            hasAccess={hasTradingRobotAccess}
            onOpenPackagesModal={() => handleOpenBuyPackage('pkg_10m_1')}
            onOpenVideoDemo={() => handleOpenVideoDemo('trading')}
            pixKey={ownerConfig.pixKey}
            connectedPlatforms={ownerConfig.connectedTradingPlatforms}
            onUnlockWithPassword={handleUnlockWithPassword}
            onOpenInvestmentsCenter={() => setCurrentTab('investmentsWorld')}
          />
        )}

        {/* TAB: SERVIDOR DE DADOS CADASTRAIS & LIBERAÇÃO DE SENHAS (EXCLUSIVO DO DONO RAIMUNDO NETTO) */}
        {currentTab === 'cadastrosDatabase' && (
          <CustomerRegistrationDatabaseAdmin
            onBackToApp={() => setCurrentTab('movies')}
            adminName={ownerConfig.pixName || 'Raimundo Netto'}
          />
        )}

        {/* TAB: INBOX E-MAIL & SERVIDOR GMAIL/HOTMAIL (BASE 2 MILHÕES) */}
        {currentTab === 'emailInboxServer' && (
          <EmailInboxServerTool />
        )}

        {/* TAB: GLOBO 3D DE TODAS AS MOEDAS, CARTEIRAS & AÇÕES ALAVANCADAS */}
        {currentTab === 'walletsAndStocks' && (
          <InvestmentWalletsAndLeverageStocks
            onOpenTradingRobot={() => setCurrentTab('tradingRobot')}
            onOpenPackagesModal={() => setIsSalesPackagesModalOpen(true)}
          />
        )}

        {/* TAB: BANCOS DE INVESTIMENTO (CDB/CDI/SELIC), PROJEÇÃO CRIPTO, DÓLAR & MOEDAS MUNDIAIS */}
        {currentTab === 'investmentsWorld' && (
          <BankInvestmentAndCurrencyRobot
            onOpenTradingRobot={() => setCurrentTab('tradingRobot')}
            onOpenCryptoBroker={() => setCurrentTab('cryptoBroker')}
            onOpenPackagesModal={() => setIsSalesPackagesModalOpen(true)}
          />
        )}

        {/* TAB: CRIPTO ALAVANCADA, DIVULGADOR DE TORPEDOS & 5 LINHAS AO VIVO (SENHA POP) */}
        {currentTab === 'cryptoBroker' && (
          <CryptoLeverageBrokerTool
            ownerPassword="pop"
          />
        )}

        {/* TAB 3: ROBÔ LOTERIA CAIXA IA (10 CONCURSOS + FIBONACCI) */}
        {currentTab === 'caixaRobot' && (
          <CaixaLotteryRobot
            hasAccess={hasLotteryRobotAccess}
            onOpenPackagesModal={() => handleOpenBuyPackage('pkg_10m_2')}
            onOpenVideoDemo={() => handleOpenVideoDemo('caixa')}
            pixKey={ownerConfig.pixKey}
            onUnlockWithPassword={handleUnlockWithPassword}
          />
        )}

        {/* TAB: ROBÔ DO INSTAGRAM IA (CRESCIMENTO & POSTAGEM DO SERVIDOR DE VÍDEOS) */}
        {currentTab === 'instagramRobot' && (
          <InstagramGrowthRobot
            movies={movies}
            onOpenVideo={setPlayerMovie}
            onSpeak={(text) => {
              try {
                if ('speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                  const utterance = new SpeechSynthesisUtterance(text);
                  utterance.lang = 'pt-BR';
                  utterance.rate = 1.05;
                  window.speechSynthesis.speak(utterance);
                }
              } catch (e) {
                console.error(e);
              }
            }}
          />
        )}

        {/* TAB 5: ROBÔ DE TRÁFEGO EM MASSA (10K / 30 MIN) */}
        {currentTab === 'trafficRobot' && (
          <TrafficDisparadorRobot
            hasAccess={hasTrafficRobotAccess}
            onOpenPackagesModal={() => handleOpenBuyPackage('pkg_10m_3')}
            onOpenVideoDemo={() => handleOpenVideoDemo('traffic')}
            pixKey={ownerConfig.pixKey}
            onUnlockWithPassword={handleUnlockWithPassword}
            adminPhone={ownerConfig.pixKey || '96981153884'}
            adminName={ownerConfig.pixName || 'Raimundo Netto'}
          />
        )}

        {/* TAB 4: PACOTES DE VENDA (A PARTIR DE R$ 50,00) */}
        {currentTab === 'salesPackages' && (
          <div className="space-y-8">
            <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-amber-950/40 via-neutral-900 to-amber-950/40 border border-amber-500/30 text-center space-y-3">
              <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-black uppercase tracking-wider border border-amber-500/40">
                PACOTES COMERCIAIS DIVIDIDOS POR TAREFA • A PARTIR DE R$ 50,00
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-white">
                Escolha seu Pacote e Leve os Robôs + 500 Filmes
              </h2>
              <p className="text-xs sm:text-sm text-neutral-300 max-w-2xl mx-auto">
                Pagamento via PIX instantâneo para a chave oficial CPF <strong>{ownerConfig.pixKey}</strong>. Liberação imediata através da senha do pacote.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {salesPackagesList.map((pkg) => {
                const isUnlocked = unlockedPackages.includes(pkg.id);

                return (
                  <div
                    key={pkg.id}
                    className={`rounded-3xl p-6 flex flex-col justify-between border transition-all ${
                      pkg.highlighted
                        ? 'bg-gradient-to-b from-neutral-900 via-neutral-900 to-amber-950/20 border-amber-500/50 shadow-2xl'
                        : 'bg-neutral-900 border-neutral-800'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 text-[10px] font-black uppercase tracking-wider border border-amber-500/30">
                          {pkg.badge}
                        </span>
                        {isUnlocked && (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                            ✓ ATIVO
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-black text-white">{pkg.title}</h3>
                      <p className="text-xs text-neutral-400 leading-relaxed">{pkg.description}</p>

                      <div className="space-y-2 pt-2 border-t border-neutral-800">
                        {pkg.features.map((feat, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-neutral-300">
                            <span className="text-amber-400 font-bold">✓</span>
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-6 border-t border-neutral-800 mt-6 space-y-3">
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs text-neutral-400">Valor do Pacote:</span>
                        <span className="text-3xl font-black text-amber-400">
                          R$ {pkg.price.toFixed(2)}
                        </span>
                      </div>

                      <button
                        onClick={() => handleOpenBuyPackage(pkg.id)}
                        className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-extrabold text-sm rounded-xl shadow-lg transition-all"
                      >
                        {isUnlocked ? '✓ Pacote Ativo na sua Conta' : 'Adquirir via PIX (Finalizar no WhatsApp)'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 5: LOTOFACIL CONVENCIONAL */}
        {currentTab === 'lotofacil' && (
          <LotofacilGenerator
            isUserVip={isUserVip}
            onOpenVipModal={() => setIsSalesPackagesModalOpen(true)}
            pixKey={ownerConfig.pixKey}
          />
        )}

        {/* TAB 6: NOTÍCIAS DO PORTAL */}
        {currentTab === 'news' && (
          <PortalNewsFeed
            news={initialNews}
            portalUrl={ownerConfig.portalUrl}
          />
        )}

        {/* TAB 7: PAINEL DO DONO */}
        {currentTab === 'admin' && (
          <AdminPanel
            ownerConfig={ownerConfig}
            onUpdateOwnerConfig={handleUpdateOwnerConfig}
            movies={movies}
            onAddMovie={handleAddMovie}
            onAddBatchMovies={handleAddBatchMovies}
            onDeleteMovie={handleDeleteMovie}
            onSaveAllMoviesToServer={handleSaveAllMoviesToServer}
            vipPasswords={vipPasswords}
            onAddVipPassword={handleAddVipPassword}
            onToggleVipPassword={handleToggleVipPassword}
            onDeleteVipPassword={handleDeleteVipPassword}
            vipRequests={vipRequests}
            onApproveRequest={handleApproveRequest}
            onClose={() => setCurrentTab('movies')}
            onNavigateToTab={setCurrentTab}
            realVisitors={realVisitors}
            onClearRealVisitors={clearRealVisitors}
          />
        )}

        {/* TAB 8: GUIA PASSO A PASSO & DOWNLOADS PARA PUBLICAR NA GOOGLE PLAY STORE */}
        {currentTab === 'playStoreGuide' && (
          <PlayStorePublishGuideView
            portalUrl={ownerConfig.portalUrl}
            adminName={ownerConfig.pixName || 'Raimundo Netto'}
            adminPhone={ownerConfig.pixKey || '(96) 98115-3884'}
            appName="Portal News AP Cine VIP"
            packageName="br.com.portalnewsap.app"
            onOpenAdmin={() => setCurrentTab('admin')}
          />
        )}

      </main>

      {/* Video Player Modal */}
      <VideoPlayerModal
        video={playerMovie}
        isOpen={!!playerMovie}
        onClose={() => setPlayerMovie(null)}
        isUserVip={isUserVip}
        unlockedPackages={unlockedPackages}
        onOpenVipModal={() => handleOpenBuyPackage(playerMovie?.packageId || 'pkg_10m_1')}
        onUnlockWithPassword={handleUnlockWithPassword}
        initialMode={playerInitialMode}
        pixKey={ownerConfig.pixKey || '96981153884'}
        adminPhone={ownerConfig.pixKey || '96981153884'}
        adminName={ownerConfig.pixName || 'Raimundo Netto'}
      />

      {/* Package Action Unlock Modal (Gated Operations) */}
      <PackageActionUnlockModal
        isOpen={actionUnlockModal.isOpen}
        onClose={() => setActionUnlockModal((prev) => ({ ...prev, isOpen: false }))}
        targetModule={actionUnlockModal.targetModule}
        actionTitle={actionUnlockModal.actionTitle}
        pixKey={ownerConfig.pixKey || '96981153884'}
        adminName={ownerConfig.pixName || 'Raimundo Netto'}
        adminPhone={ownerConfig.pixKey || '96981153884'}
        onUnlockSuccess={(module) => {
          if (module === 'trader' || module === 'vip_all') {
            setIsTraderUnlocked(true);
          }
          if (module === 'vip_all') {
            setIsUserVip(true);
          }
        }}
        onOpenFullCatalog={() => setIsSalesPackagesModalOpen(true)}
      />

      {/* Commercial Sales Packages Modal (R$ 50+) */}
      <SalesPackagesModal
        isOpen={isSalesPackagesModalOpen}
        onClose={() => setIsSalesPackagesModalOpen(false)}
        ownerConfig={ownerConfig}
        vipPasswords={vipPasswords}
        unlockedPackages={unlockedPackages}
        onUnlockPackage={handleUnlockPackage}
        onSubmitRequest={handleSubmitVipRequest}
        selectedPackageId={selectedCheckoutPackageId}
      />

      {/* Interactive Video Demonstration Modal for all 3 Robots */}
      <RobotVideoDemoModal
        isOpen={isVideoDemoOpen}
        onClose={() => setIsVideoDemoOpen(false)}
        initialRobot={videoDemoInitialRobot}
        onOpenPackages={() => handleOpenBuyPackage('pkg_10m_1')}
        pixKey={ownerConfig.pixKey}
      />

      {/* VIP Lounge & PIX Modal */}
      <VipLoungeModal
        isOpen={isVipModalOpen}
        onClose={() => setIsVipModalOpen(false)}
        ownerConfig={ownerConfig}
        vipPasswords={vipPasswords}
        isUserVip={isUserVip}
        onUnlockSuccess={() => setIsUserVip(true)}
        onSubmitRequest={handleSubmitVipRequest}
      />

      {/* Terms and Conditions Modal */}
      <TermsModal
        isOpen={isTermsModalOpen}
        onClose={() => setIsTermsModalOpen(false)}
        pixKey={ownerConfig.pixKey}
        portalUrl={ownerConfig.portalUrl}
        termsAccepted={ownerConfig.termsAccepted}
        onAcceptTerms={() => {
          setOwnerConfig((prev) => ({
            ...prev,
            termsAccepted: true,
            termsAcceptedDate: new Date().toLocaleDateString('pt-BR'),
          }));
        }}
        acceptedDate={ownerConfig.termsAcceptedDate}
      />

      {/* Caixa Lottery Visualizer Modal (Password Protected: hismiler) */}
      <LotteryVisualizerModal
        isOpen={isLotteryVisualizerModalOpen}
        onClose={() => setIsLotteryVisualizerModalOpen(false)}
        onNavigateToFullRobot={() => setCurrentTab('caixaRobot')}
        pixKey={ownerConfig.pixKey}
        onUnlockWithPassword={handleUnlockWithPassword}
        initialTab={lotteryVisualizerTab}
      />

      {/* Footer */}
      <Footer
        portalUrl={ownerConfig.portalUrl}
        pixKey={ownerConfig.pixKey}
        onOpenAdmin={() => setCurrentTab('admin')}
        onOpenVip={() => setIsSalesPackagesModalOpen(true)}
        onOpenLotofacil={() => setCurrentTab('caixaRobot')}
        onOpenPackages={() => setIsSalesPackagesModalOpen(true)}
        onOpenTerms={() => setIsTermsModalOpen(true)}
      />


      {/* FLOATING FOREGROUND AI ROBOT MASCOT & QUICK ACCESS HUD */}
      <FloatingRobotWidget
        currentTab={currentTab}
        onNavigateTab={setCurrentTab}
        onOpenPackages={() => setIsSalesPackagesModalOpen(true)}
        onOpenVideoDemo={() => handleOpenVideoDemo('trading')}
        pixKey={ownerConfig.pixKey}
      />

      {/* ROBÔ 3D FLUTUANTE NA TELA PRINCIPAL (Holograma 3D, Conectado à barra de busca do Google e Terminal) */}
      <FloatingJhonPerck3DCompanion
        currentTab={currentTab}
        onNavigateTab={(tab) => setCurrentTab(tab as any)}
        onOpenLottery={() => setCurrentTab('caixaRobot')}
        onOpenTrader={() => setCurrentTab('tradingRobot')}
        onOpenTraffic={() => setCurrentTab('trafficRobot')}
        onOpenInvestments={() => setCurrentTab('investmentsWorld')}
        onOpenPackages={() => setIsSalesPackagesModalOpen(true)}
        movies={movies}
        onOpenMovie={(movie) => setPlayerMovie(movie)}
        pixKey={ownerConfig.pixKey}
      />

      {/* FLOATING BOTTOM-LEFT INSTAGRAM FEED LIVE DISPARADOR (100K PROFILES / ALFA PRODUTOS OFICIAL / nettoraimundo962@gmail.com / R$ 150 DESBLOQUEIO) */}
      <InstagramFeedLiveDisparadorWidget
        movies={movies}
        pixKey={ownerConfig.pixKey}
        pixName={ownerConfig.pixName}
        onOpenVideo={setPlayerMovie}
      />

      {/* VISUALIZADOR REAL DE AUDIÊNCIA (EXCLUSIVO DO DISPOSITIVO REGISTRADO DE RAIMUNDO NETTO) */}
      <RealAudienceAdminHUD adminName={ownerConfig.pixName || 'Raimundo Netto'} />
    </div>
  );
}

