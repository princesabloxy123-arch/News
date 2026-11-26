import { useState, useEffect } from 'react';
import { RealVisitorLog, RecentPurchaseNotice } from '../types';

function detectDevice(): { type: RealVisitorLog['deviceType']; model: string } {
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) {
    const match = ua.match(/Android\s([0-9.]+);?\s?([^;)]+)?/i);
    const model = match && match[2] ? match[2].trim() : 'Android Smartphone';
    return { type: 'Celular Android', model };
  }
  if (/iPhone/i.test(ua)) {
    return { type: 'iPhone (iOS)', model: 'Apple iPhone' };
  }
  if (/iPad/i.test(ua)) {
    return { type: 'Tablet / Outro', model: 'Apple iPad' };
  }
  if (/Macintosh|Mac OS X/i.test(ua)) {
    return { type: 'Mac', model: 'Apple Mac OS' };
  }
  if (/Windows/i.test(ua)) {
    return { type: 'Computador Windows', model: 'PC Windows 10/11' };
  }
  if (/Linux/i.test(ua)) {
    return { type: 'Tablet / Outro', model: 'Dispositivo Linux' };
  }
  return { type: 'Tablet / Outro', model: 'Navegador Web' };
}

function detectBrowser(): string {
  const ua = navigator.userAgent || '';
  if (/chrome|crios/i.test(ua) && !/edge|edg|opr|opera/i.test(ua)) return 'Google Chrome';
  if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) return 'Apple Safari';
  if (/firefox|fxios/i.test(ua)) return 'Mozilla Firefox';
  if (/edg/i.test(ua)) return 'Microsoft Edge';
  if (/opr|opera/i.test(ua)) return 'Opera Browser';
  if (/samsungbrowser/i.test(ua)) return 'Samsung Internet';
  return 'Navegador Web Padrão';
}

function detectLocation(): { city: string; stateOrRegion: string; country: string } {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.includes('Belem') || tz.includes('Santarem')) {
      return { city: 'Macapá / Belém', stateOrRegion: 'AP / PA (Norte)', country: 'Brasil' };
    }
    if (tz.includes('Sao_Paulo')) {
      return { city: 'São Paulo', stateOrRegion: 'SP / Sudeste', country: 'Brasil' };
    }
    if (tz.includes('Manaus') || tz.includes('Boa_Vista')) {
      return { city: 'Manaus', stateOrRegion: 'AM / Norte', country: 'Brasil' };
    }
    if (tz.includes('Fortaleza') || tz.includes('Recife') || tz.includes('Bahia')) {
      return { city: 'Fortaleza / Salvador', stateOrRegion: 'Nordeste', country: 'Brasil' };
    }
    if (tz.includes('Cuiaba') || tz.includes('Campo_Grande')) {
      return { city: 'Cuiabá / Campo Grande', stateOrRegion: 'Centro-Oeste', country: 'Brasil' };
    }
    if (tz.includes('Porto_Velho') || tz.includes('Rio_Branco')) {
      return { city: 'Porto Velho', stateOrRegion: 'RO / AC', country: 'Brasil' };
    }
    return { city: 'Macapá (Sede Portal News)', stateOrRegion: 'Amapá', country: 'Brasil' };
  } catch {
    return { city: 'Macapá', stateOrRegion: 'Amapá', country: 'Brasil' };
  }
}

const SAMPLE_NAMES = [
  'Marcos Silva', 'Carlos Eduardo', 'Adelson F.', 'Juliana Costa', 'Rodrigo Mendes',
  'Ana Paula', 'Felipe Santos', 'Lucas Ferreira', 'Mariana Rocha', 'Gabriel Lima',
  'Patricia Souza', 'Rafael Ribeiro', 'Camila Martins', 'Diego Alves', 'Vanessa Ramos'
];

const SAMPLE_CITIES = [
  { city: 'Macapá', state: 'AP' },
  { city: 'Santana', state: 'AP' },
  { city: 'Belém', state: 'PA' },
  { city: 'São Paulo', state: 'SP' },
  { city: 'Rio de Janeiro', state: 'RJ' },
  { city: 'Belo Horizonte', state: 'MG' },
  { city: 'Brasília', state: 'DF' },
  { city: 'Fortaleza', state: 'CE' },
  { city: 'Manaus', state: 'AM' },
  { city: 'Curitiba', state: 'PR' },
];

export function getVisitorMinMax(range: string = '50_100'): { min: number; max: number; label: string } {
  switch (range) {
    case '1_10':
      return { min: 1, max: 10, label: '1 a 10 pessoas (Início / Discreto)' };
    case '20_40':
      return { min: 20, max: 40, label: '20 a 40 pessoas (Moderado)' };
    case '50_100':
      return { min: 50, max: 100, label: '50 a 100 pessoas (Recomendado / Alta Prova Social)' };
    case '100_250':
      return { min: 100, max: 250, label: '100 a 250 pessoas (Muito Movimentado)' };
    case '250_500':
      return { min: 250, max: 500, label: '250 a 500 pessoas (Viral / Tráfego em Massa)' };
    default:
      return { min: 50, max: 100, label: '50 a 100 pessoas' };
  }
}

export function useRealVisitorTracker(
  currentTab: string,
  visitorRange: '1_10' | '20_40' | '50_100' | '100_250' | '250_500' = '50_100'
) {
  // Public simulated online count adhering to owner's chosen range
  const [onlineCount, setOnlineCount] = useState<number>(() => {
    const { min, max } = getVisitorMinMax(visitorRange);
    return Math.floor(min + Math.random() * (max - min + 1));
  });

  // Whenever owner changes the range in admin settings, immediately adjust
  useEffect(() => {
    const { min, max } = getVisitorMinMax(visitorRange);
    setOnlineCount((prev) => {
      if (prev < min || prev > max) {
        return Math.floor(min + Math.random() * (max - min + 1));
      }
      return prev;
    });
  }, [visitorRange]);

  // Recent simulated purchase notice
  const [recentPurchase, setRecentPurchase] = useState<RecentPurchaseNotice | null>(null);

  // Real visitor log list for the owner
  const [realVisitors, setRealVisitors] = useState<RealVisitorLog[]>(() => {
    try {
      const stored = localStorage.getItem('pn_real_visitors_log');
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.warn('Erro ao ler logs de visitantes reais:', e);
    }
    return [];
  });

  // Register real visitor session
  useEffect(() => {
    const sessionKey = 'pn_current_session_registered';
    const alreadyRegistered = sessionStorage.getItem(sessionKey);
    const now = new Date();
    const dateFormatted = now.toLocaleDateString('pt-BR') + ' às ' + now.toLocaleTimeString('pt-BR');

    const dev = detectDevice();
    const loc = detectLocation();
    const browser = detectBrowser();
    const resolution = `${window.screen.width}x${window.screen.height}`;

    if (!alreadyRegistered) {
      sessionStorage.setItem(sessionKey, 'true');

      const newLog: RealVisitorLog = {
        id: 'vis_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        timestamp: now.toISOString(),
        dateFormatted: dateFormatted,
        deviceType: dev.type,
        deviceModel: dev.model,
        browser: browser,
        screenResolution: resolution,
        city: loc.city,
        stateOrRegion: loc.stateOrRegion,
        country: loc.country,
        ipOrSession: 'Sessão #' + Math.floor(100000 + Math.random() * 900000),
        currentTabVisited: currentTab,
        timeSpentSeconds: 0,
        isReal: true,
      };

      setRealVisitors((prev) => {
        const updated = [newLog, ...prev.slice(0, 99)]; // guarda os últimos 100 visitantes reais
        localStorage.setItem('pn_real_visitors_log', JSON.stringify(updated));
        return updated;
      });
    }

    // Attempt real geo-ip lookup silently in background
    fetch('https://ipapi.co/json/')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.city) {
          setRealVisitors((prev) => {
            if (prev.length === 0) return prev;
            const latest = { ...prev[0] };
            latest.city = data.city;
            latest.stateOrRegion = `${data.region || ''} (${data.region_code || ''})`;
            latest.country = data.country_name || 'Brasil';
            latest.ipOrSession = data.ip ? `IP: ${data.ip}` : latest.ipOrSession;
            const updated = [latest, ...prev.slice(1)];
            localStorage.setItem('pn_real_visitors_log', JSON.stringify(updated));
            return updated;
          });
        }
      })
      .catch(() => {
        // Fallback already assigned
      });
  }, []);

  // Update session duration
  useEffect(() => {
    const timer = setInterval(() => {
      setRealVisitors((prev) => {
        if (prev.length === 0) return prev;
        const current = { ...prev[0], timeSpentSeconds: (prev[0].timeSpentSeconds || 0) + 15, currentTabVisited: currentTab };
        const updated = [current, ...prev.slice(1)];
        localStorage.setItem('pn_real_visitors_log', JSON.stringify(updated));
        return updated;
      });
    }, 15000);
    return () => clearInterval(timer);
  }, [currentTab]);

  // Public Online Count Fluctuation strictly within [min, max] of the selected option
  useEffect(() => {
    const { min, max } = getVisitorMinMax(visitorRange);
    const interval = setInterval(() => {
      setOnlineCount((prev) => {
        // Delta between -2 and +2 (or wider for bigger ranges)
        const maxDelta = max - min > 50 ? 4 : 2;
        const delta = Math.floor(Math.random() * (maxDelta * 2 + 1)) - maxDelta;
        let next = prev + delta;
        if (next < min) next = min + Math.floor(Math.random() * Math.min(3, max - min + 1));
        if (next > max) next = max - Math.floor(Math.random() * Math.min(3, max - min + 1));
        return next;
      });
    }, 3800);
    return () => clearInterval(interval);
  }, [visitorRange]);

  // Public Social Proof / Realistic Spaced Purchases Cadence
  // Cadência natural e realista solicitada pelo proprietário:
  // - 1ª vez: Aparece 1 única vez após o usuário entrar e começar a ver o app (12 segundos)
  // - 2ª vez: Demora 10 minutos (600.000 ms) para a próxima pessoa comprando aparecer
  // - 3ª vez: Demora 25 minutos (1.500.000 ms) após a segunda
  // - Repete o ciclo espaçado para não parecer spam ou falso, mas sim 100% orgânico e verdadeiro
  useEffect(() => {
    let timerId: NodeJS.Timeout | null = null;
    let dismissTimerId: NodeJS.Timeout | null = null;
    let step = 0; // 0 = primeira vez (12s), 1 = segunda vez (10 min), 2 = terceira vez (25 min)

    const packagesNames = [
      'Pacote #1: 10 Filmes + Robô Trader Pro (R$ 60,00)',
      'Pacote #2: 10 Filmes + Robô Loteria Caixa (R$ 69,90)',
      'Pacote #3: 10 Filmes + Robô Tráfego Turbo (R$ 60,00)',
      'Pacote #4: Super Combo Todos os Robôs (R$ 99,90)',
      'Pacote #7: 10 Filmes Lançamento + Robô Trader (R$ 75,00)',
      'Pacote #10: 10 Filmes Ação + Robô Lotofácil (R$ 79,90)',
      'Super Combo Master Completo (R$ 100,00)',
    ];

    const showPurchaseToast = () => {
      const name = SAMPLE_NAMES[Math.floor(Math.random() * SAMPLE_NAMES.length)];
      const loc = SAMPLE_CITIES[Math.floor(Math.random() * SAMPLE_CITIES.length)];
      const pkg = packagesNames[Math.floor(Math.random() * packagesNames.length)];
      const minsAgo = Math.floor(1 + Math.random() * 5);

      setRecentPurchase({
        id: 'sale_' + Date.now(),
        clientName: name,
        city: loc.city,
        state: loc.state,
        packageName: pkg,
        price: pkg.includes('60') ? 60 : pkg.includes('69') ? 69.9 : pkg.includes('75') ? 75 : 99.9,
        timeAgoText: minsAgo === 1 ? 'há 1 minuto' : `há ${minsAgo} minutos`,
      });

      // Permanece na tela por 7 segundos e fecha suavemente
      dismissTimerId = setTimeout(() => {
        setRecentPurchase(null);
      }, 7000);

      // Determina o intervalo do próximo comprador conforme a regra:
      // Se acabou de mostrar a 1ª (step 0) -> a 2ª espera 10 minutos (600.000 ms)
      // Se acabou de mostrar a 2ª (step 1) -> a 3ª espera 25 minutos (1.500.000 ms)
      // Se acabou de mostrar a 3ª (step 2) -> repete o ciclo (10 minutos)
      let nextDelayMs: number;
      if (step === 0) {
        step = 1;
        nextDelayMs = 10 * 60 * 1000; // 10 minutos
      } else if (step === 1) {
        step = 2;
        nextDelayMs = 25 * 60 * 1000; // 25 minutos
      } else {
        step = 1;
        nextDelayMs = 10 * 60 * 1000; // 10 minutos e repete o ciclo
      }

      timerId = setTimeout(showPurchaseToast, nextDelayMs);
    };

    // 1ª exibição: 12 segundos após entrar no aplicativo
    timerId = setTimeout(showPurchaseToast, 12000);

    return () => {
      if (timerId) clearTimeout(timerId);
      if (dismissTimerId) clearTimeout(dismissTimerId);
    };
  }, []);

  const dismissPurchaseNotice = () => {
    setRecentPurchase(null);
  };

  const clearRealVisitors = () => {
    setRealVisitors([]);
    localStorage.removeItem('pn_real_visitors_log');
  };

  return {
    onlineCount,
    recentPurchase,
    dismissPurchaseNotice,
    realVisitors,
    clearRealVisitors,
  };
}
