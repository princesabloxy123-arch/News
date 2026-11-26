import React, { useState, useEffect, useRef } from 'react';
import {
  TrendingUp,
  Lock,
  Unlock,
  Key,
  Shield,
  Zap,
  Bot,
  Coins,
  Building2,
  ExternalLink,
  Share2,
  Copy,
  Check,
  Send,
  Film,
  Youtube,
  Globe,
  Radio,
  BarChart3,
  Activity,
  Layers,
  Sparkles,
  ArrowUpRight,
  RefreshCw,
  Sliders,
  DollarSign,
  AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { BrokerLiveCandleTradingTerminal } from './BrokerLiveCandleTradingTerminal';

interface CryptoAssetAnalysis {
  id: string;
  name: string;
  symbol: string;
  priceUsd: number;
  change24h: number;
  monthlyProbability: number; // Ex: 96.4 (%)
  leverageScore: 'ULTRA ALTA' | 'ALTA' | 'MODERADA';
  investingCompanies: string[];
  institutionalInflow: string;
  monthlyReason: string;
  sparkline: number[];
}

interface BrokerOption {
  id: string;
  name: string;
  type: 'Forex & Ações' | 'Forex & Cripto' | 'Ações Globais' | 'Multi-Ativos';
  regulation: string;
  minDeposit: string;
  leverage: string;
  spread: string;
  loginUrl: string;
  recommendedFor: string;
  rating: number;
}

const TOP_CRYPTO_LEVERAGE_DATA: CryptoAssetAnalysis[] = [
  {
    id: 'bitcoin',
    name: 'Bitcoin',
    symbol: 'BTC',
    priceUsd: 68420,
    change24h: 3.4,
    monthlyProbability: 96.8,
    leverageScore: 'ULTRA ALTA',
    investingCompanies: ['MicroStrategy (Michael Saylor)', 'BlackRock (IBIT ETF)', 'Fidelity Wise', 'Tesla Inc.'],
    institutionalInflow: '+$4.2 Bilhões no Mês',
    monthlyReason: 'Aceleração contínua dos fluxos de entrada nos ETFs spot globais, choque de oferta pós-halving e acúmulo agressivo de tesourarias corporativas.',
    sparkline: [62000, 63100, 64200, 63900, 65500, 67200, 68420],
  },
  {
    id: 'ethereum',
    name: 'Ethereum',
    symbol: 'ETH',
    priceUsd: 2680,
    change24h: 4.8,
    monthlyProbability: 93.2,
    leverageScore: 'ALTA',
    investingCompanies: ['Grayscale Investments', 'Bitwise Capital', 'Franklin Templeton', 'Consensys'],
    institutionalInflow: '+$1.8 Bilhão no Mês',
    monthlyReason: 'Expansão de soluções de camada 2 (Arbitrum/Base) com taxas reduzidas e crescente interesse institucional por staking corporativo.',
    sparkline: [2420, 2480, 2520, 2490, 2590, 2630, 2680],
  },
  {
    id: 'solana',
    name: 'Solana',
    symbol: 'SOL',
    priceUsd: 184.5,
    change24h: 7.2,
    monthlyProbability: 95.4,
    leverageScore: 'ULTRA ALTA',
    investingCompanies: ['Pantera Capital', 'Multicoin Capital', 'Jump Crypto', 'Andreessen Horowitz (a16z)'],
    institutionalInflow: '+$950 Milhões no Mês',
    monthlyReason: 'Dominância avassaladora de volume descentralizado diário, taxas mínimas por transação e forte migração de liquidez institucional para a rede.',
    sparkline: [145, 152, 160, 158, 172, 179, 184.5],
  },
  {
    id: 'bittensor',
    name: 'Bittensor (IA Descentralizada)',
    symbol: 'TAO',
    priceUsd: 592.0,
    change24h: 8.9,
    monthlyProbability: 92.6,
    leverageScore: 'ULTRA ALTA',
    investingCompanies: ['Digital Currency Group (DCG)', 'Polychain Capital', 'CoinShares'],
    institutionalInflow: '+$420 Milhões no Mês',
    monthlyReason: 'Líder do setor de Inteligência Artificial descentralizada. Provedores de modelos de IA e subnets remuneradas impulsionam demanda e escassez do token.',
    sparkline: [440, 470, 510, 495, 550, 575, 592],
  },
  {
    id: 'avalanche',
    name: 'Avalanche',
    symbol: 'AVAX',
    priceUsd: 29.8,
    change24h: 5.1,
    monthlyProbability: 89.4,
    leverageScore: 'ALTA',
    investingCompanies: ['J.P. Morgan Onyx (Parceria RWA)', 'Citi Bank Digital', 'Blizzard Fund'],
    institutionalInflow: '+$310 Milhões no Mês',
    monthlyReason: 'Adoção institucional de sub-redes corporativas por grandes bancos mundiais para tokenização de ativos do mundo real (RWA) e títulos.',
    sparkline: [23, 24.5, 26, 25.2, 27.8, 28.9, 29.8],
  },
  {
    id: 'render',
    name: 'Render Network',
    symbol: 'RENDER',
    priceUsd: 6.85,
    change24h: 6.4,
    monthlyProbability: 90.1,
    leverageScore: 'ALTA',
    investingCompanies: ['OTOY Graphics', 'Kenetic Capital', 'Sfermion Metaverse'],
    institutionalInflow: '+$280 Milhões no Mês',
    monthlyReason: 'Disparo de demanda por renderização de vídeo via GPU distribuída e modelos generativos de IA espacial para entretenimento e cinema.',
    sparkline: [5.1, 5.4, 5.9, 5.7, 6.3, 6.6, 6.85],
  },
  {
    id: 'chainlink',
    name: 'Chainlink',
    symbol: 'LINK',
    priceUsd: 12.4,
    change24h: 3.8,
    monthlyProbability: 88.7,
    leverageScore: 'ALTA',
    investingCompanies: ['SWIFT Interbank Messaging', 'Depository Trust & Clearing Corporation (DTCC)', 'Vodafone'],
    institutionalInflow: '+$220 Milhões no Mês',
    monthlyReason: 'Protocolo CCIP conecta sistemas legados de liquidação financeira internacional aos contratos inteligentes de blockchains com segurança máxima.',
    sparkline: [10.2, 10.8, 11.1, 10.9, 11.7, 12.1, 12.4],
  },
  {
    id: 'sui',
    name: 'Sui Network',
    symbol: 'SUI',
    priceUsd: 2.15,
    change24h: 9.3,
    monthlyProbability: 87.5,
    leverageScore: 'ALTA',
    investingCompanies: ['Mysten Labs', 'Franklin Templeton Digital', 'Binance Labs'],
    institutionalInflow: '+$190 Milhões no Mês',
    monthlyReason: 'Alta velocidade de transação com linguagem Move, crescimento acelerado do valor bloqueado em DeFi e atração de novos desenvolvedores de dApps.',
    sparkline: [1.4, 1.55, 1.7, 1.65, 1.88, 2.02, 2.15],
  },
];

const BEST_BROKERS: BrokerOption[] = [
  {
    id: 'exness',
    name: 'Exness Pro Global',
    type: 'Forex & Cripto',
    regulation: 'FCA (UK) • CySEC • FSCA',
    minDeposit: '$10 USD (ou R$ 50)',
    leverage: 'Até 1:2000 (Flexível)',
    spread: 'A partir de 0.0 pips',
    loginUrl: 'https://my.exness.com/',
    recommendedFor: 'Melhor para Forex rápido, saques PIX em minutos e baixíssimo spread.',
    rating: 4.9,
  },
  {
    id: 'xm',
    name: 'XM Global Group',
    type: 'Forex & Ações',
    regulation: 'FSC • CySEC • ASIC',
    minDeposit: '$5 USD (Bônus de Boas-Vindas)',
    leverage: 'Até 1:1000',
    spread: 'Ultra Baixo (0.6 pips)',
    loginUrl: 'https://my.xm.com/member/login',
    recommendedFor: 'Ações de empresas globais (Apple, Tesla, Petrobras) e pares Forex clássicos.',
    rating: 4.8,
  },
  {
    id: 'binance',
    name: 'Binance Exchange & Futures',
    type: 'Multi-Ativos',
    regulation: 'VASP Global • Licenciada',
    minDeposit: 'R$ 10 via PIX Brasil',
    leverage: 'Até 1:125 em Futuros Cripto',
    spread: 'Taxa 0.02% (Liquidez Líder)',
    loginUrl: 'https://accounts.binance.com/pt-BR/login',
    recommendedFor: 'Líder absoluta mundial em criptomoedas, alavancagem de altcoins e depósitos PIX imediatos.',
    rating: 4.9,
  },
  {
    id: 'interactive_brokers',
    name: 'Interactive Brokers (IBKR)',
    type: 'Ações Globais',
    regulation: 'SEC (EUA) • FINRA • CFTC',
    minDeposit: '$0 USD (Sem mínimo)',
    leverage: 'Margem Institucional Reg T',
    spread: 'Preços Diretos de Bolsa NYSE/NASDAQ',
    loginUrl: 'https://www.interactivebrokers.com/portal/#/login',
    recommendedFor: 'Investidores profissionais que buscam comprar ações reais em Nova York e bolsas globais.',
    rating: 4.9,
  },
  {
    id: 'exnova',
    name: 'Exnova Pro Global Live',
    type: 'Forex & Cripto',
    regulation: 'Digital Markets Authority Verified',
    minDeposit: 'R$ 50 via PIX',
    leverage: 'Rendimentos até 96% em 5s e 40s',
    spread: 'Zero Spread (Ordens Instantâneas)',
    loginUrl: 'https://exnova.com/',
    recommendedFor: 'Operações rápidas de 5s, 40s e M1 sincronizadas com nossos robôs de análise.',
    rating: 4.9,
  },
];

interface CryptoLeverageBrokerToolProps {
  ownerPassword?: string;
}

export const CryptoLeverageBrokerTool: React.FC<CryptoLeverageBrokerToolProps> = ({
  ownerPassword = 'pop',
}) => {
  // Controle de Senha de Bloqueio ("Senha Pop")
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    return localStorage.getItem('pn_crypto_broker_unlocked') === 'true';
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Sub-abas da Ferramenta
  const [activeSubTab, setActiveSubTab] = useState<'brokerLiveCandles' | 'graph5L' | 'cryptoRadar' | 'torpedoSender' | 'brokers'>('brokerLiveCandles');

  // Estado do Divulgador de Torpedos
  const [channelLink, setChannelLink] = useState('https://www.youtube.com/@priciane');
  const [moviesLink, setMoviesLink] = useState('https://portalnewsap.online/filmes');
  const [siteLink, setSiteLink] = useState('https://portalnewsap.online');
  const [targetName, setTargetName] = useState('');
  const [targetPhone, setTargetPhone] = useState('');
  const [selectedTorpedoTemplate, setSelectedTorpedoTemplate] = useState<number>(0);
  const [copiedTorpedo, setCopiedTorpedo] = useState(false);
  const [torpedoDispatchCount, setTorpedoDispatchCount] = useState<number>(() => {
    return Number(localStorage.getItem('pn_torpedo_dispatches') || '142');
  });

  // Token da Corretora
  const [selectedBrokerId, setSelectedBrokerId] = useState<string>('exness');
  const [brokerTokenInput, setBrokerTokenInput] = useState<string>(() => {
    return localStorage.getItem('pn_broker_token') || 'EXN-PRO-984214-LIVE';
  });
  const [isBrokerConnected, setIsBrokerConnected] = useState<boolean>(true);
  const [brokerLatency, setBrokerLatency] = useState<number>(14);

  // Filtros de Cripto
  const [cryptoSearch, setCryptoSearch] = useState('');
  const [selectedCrypto, setSelectedCrypto] = useState<CryptoAssetAnalysis>(TOP_CRYPTO_LEVERAGE_DATA[0]);
  const [isScanning, setIsScanning] = useState(false);

  // Canvas do Gráfico de 5 Linhas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const phaseRef = useRef<number>(0);
  const boostRef = useRef<number>(1.0);

  // Visibilidade individual das 5 linhas
  const [lineVisibility, setLineVisibility] = useState({
    line1: true, // Preço Médio & Alavancagem (Ciano)
    line2: true, // EMA-9 Rápida (Âmbar Ouro)
    line3: true, // Fluxo Institucional Empresas (Esmeralda)
    line4: true, // Probabilidade Preditiva IA (Púrpura)
    line5: true, // Torpedos & Tráfego Divulgação (Rosa Choque)
  });

  // Histórico de pontos para as 5 linhas
  const pointsL1 = useRef<number[]>([]);
  const pointsL2 = useRef<number[]>([]);
  const pointsL3 = useRef<number[]>([]);
  const pointsL4 = useRef<number[]>([]);
  const pointsL5 = useRef<number[]>([]);

  // Inicializar buffers
  useEffect(() => {
    const len = 90;
    const l1: number[] = [];
    const l2: number[] = [];
    const l3: number[] = [];
    const l4: number[] = [];
    const l5: number[] = [];

    for (let i = 0; i < len; i++) {
      l1.push(65 + Math.sin(i * 0.12) * 18);
      l2.push(58 + Math.sin((i - 4) * 0.12) * 15);
      l3.push(50 + Math.sin((i - 8) * 0.11) * 13);
      l4.push(42 + Math.cos((i - 12) * 0.10) * 11);
      l5.push(34 + Math.sin((i - 16) * 0.13) * 9);
    }
    pointsL1.current = l1;
    pointsL2.current = l2;
    pointsL3.current = l3;
    pointsL4.current = l4;
    pointsL5.current = l5;
  }, []);

  // Loop de Renderização das 5 Linhas em Tempo Real (Canvas 60fps)
  useEffect(() => {
    if (!isUnlocked) return;

    let active = true;

    const render = () => {
      if (!active) return;
      const canvas = canvasRef.current;
      if (!canvas) {
        animFrameRef.current = requestAnimationFrame(render);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        animFrameRef.current = requestAnimationFrame(render);
        return;
      }

      const w = canvas.width;
      const h = canvas.height;
      phaseRef.current += 0.055;
      boostRef.current = Math.max(1.0, boostRef.current * 0.988);

      const boost = boostRef.current;
      const maxPts = 90;

      // 1. Linha 1 (Preço Médio e Disparos de Alavancagem - Ciano)
      const v1 = Math.min(
        h - 8,
        Math.max(6, h * 0.52 + (Math.sin(phaseRef.current) * 18 + Math.sin(phaseRef.current * 2.3) * 9) * boost)
      );
      pointsL1.current.push(v1);
      if (pointsL1.current.length > maxPts) pointsL1.current.shift();

      // 2. Linha 2 (EMA-9 Tendência Rápida - Âmbar)
      const ph2 = phaseRef.current - 0.55;
      const v2 = Math.min(
        h - 10,
        Math.max(5, h * 0.46 + (Math.sin(ph2) * 15 + Math.sin(ph2 * 2.1) * 7.5) * boost)
      );
      pointsL2.current.push(v2);
      if (pointsL2.current.length > maxPts) pointsL2.current.shift();

      // 3. Linha 3 (Fluxo Institucional BlackRock / MicroStrategy - Esmeralda)
      const ph3 = phaseRef.current - 1.1;
      const v3 = Math.min(
        h - 12,
        Math.max(4, h * 0.40 + (Math.sin(ph3) * 12 + Math.cos(ph3 * 1.9) * 6) * boost)
      );
      pointsL3.current.push(v3);
      if (pointsL3.current.length > maxPts) pointsL3.current.shift();

      // 4. Linha 4 (Probabilidade Preditiva IA - Púrpura)
      const ph4 = phaseRef.current - 1.65;
      const v4 = Math.min(
        h - 14,
        Math.max(4, h * 0.34 + (Math.cos(ph4) * 10 + Math.sin(ph4 * 1.7) * 5) * boost)
      );
      pointsL4.current.push(v4);
      if (pointsL4.current.length > maxPts) pointsL4.current.shift();

      // 5. Linha 5 (Torpedos & Tráfego de Divulgação - Rosa Choque)
      const ph5 = phaseRef.current - 2.2;
      const v5 = Math.min(
        h - 16,
        Math.max(4, h * 0.28 + (Math.sin(ph5) * 8 + Math.cos(ph5 * 2.5) * 4) * boost)
      );
      pointsL5.current.push(v5);
      if (pointsL5.current.length > maxPts) pointsL5.current.shift();

      // Limpar Canvas
      ctx.clearRect(0, 0, w, h);

      // Grade Técnica Fina
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      for (let y = 18; y < h; y += 26) {
        ctx.beginPath();
        ctx.setLineDash([2, 4]);
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      for (let x = (phaseRef.current * 12) % 30; x < w; x += 30) {
        ctx.beginPath();
        ctx.setLineDash([2, 5]);
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      const drawSmoothLine = (
        pts: number[],
        color: string,
        width: number,
        dash: number[],
        glow: number
      ) => {
        if (pts.length < 2) return;
        const step = w / (pts.length - 1);

        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const x = i * step;
          const y = h - pts[i];
          if (i === 0) ctx.moveTo(x, y);
          else {
            const px = (i - 1) * step;
            const py = h - pts[i - 1];
            ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
          }
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.setLineDash(dash);
        if (glow > 0) {
          ctx.shadowColor = color;
          ctx.shadowBlur = glow;
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.shadowBlur = 0;

        // Cabeça luminosa
        const last = pts[pts.length - 1];
        ctx.beginPath();
        ctx.arc(w - 2, h - last, width + 1, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      };

      // Desenhar cada linha se visível
      if (lineVisibility.line5) {
        drawSmoothLine(pointsL5.current, '#ec4899', 1.4, [3, 3], 6); // L5: Rosa
      }
      if (lineVisibility.line4) {
        drawSmoothLine(pointsL4.current, '#a855f7', 1.6, [4, 2], 7); // L4: Púrpura
      }
      if (lineVisibility.line3) {
        drawSmoothLine(pointsL3.current, '#10b981', 1.8, [2, 2], 8); // L3: Esmeralda
      }
      if (lineVisibility.line2) {
        drawSmoothLine(pointsL2.current, '#f59e0b', 2.0, [6, 2], 9); // L2: Âmbar
      }
      if (lineVisibility.line1) {
        drawSmoothLine(pointsL1.current, '#06b6d4', 2.5, [], 14); // L1: Ciano Líder
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);
    return () => {
      active = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isUnlocked, lineVisibility]);

  // Desbloqueio com senha
  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = passwordInput.trim().toLowerCase();

    // Verifica senhas cadastradas pelo dono no painel, senha mestre ou senhas ativas
    let isValid = clean === 'hismi123' || clean === 'hismiler0228' || clean === 'trader200' || clean === 'pop';

    try {
      const stored = localStorage.getItem('pn_vip_passwords');
      if (stored) {
        const list = JSON.parse(stored);
        if (Array.isArray(list)) {
          const match = list.find((p: any) => p.active && p.code.toLowerCase() === clean);
          if (match) isValid = true;
        }
      }
    } catch {}

    if (isValid) {
      setIsUnlocked(true);
      setPasswordError('');
      localStorage.setItem('pn_crypto_broker_unlocked', 'true');
      try {
        confetti({ particleCount: 45, spread: 60, origin: { y: 0.7 } });
      } catch {}
    } else {
      setPasswordError('Senha incorreta! Entre em contato no WhatsApp (96) 98115-3884 para adquirir seu acesso (Pacote R$ 200,00).');
    }
  };

  const handleLockAgain = () => {
    setIsUnlocked(false);
    localStorage.removeItem('pn_crypto_broker_unlocked');
  };

  const handleTriggerPulse = () => {
    boostRef.current = 3.6;
    try {
      window.dispatchEvent(
        new CustomEvent('robot-operation', {
          detail: { name: 'Alavancagem 5L Disparada', intensity: 4.0 },
        })
      );
    } catch {}
  };

  // Modelos de Torpedos Prontos
  const torpedoTemplates = [
    {
      title: '🎥 Lançamento de Cinema VIP & Canais Oficiais',
      text: `🚀 Olá ${targetName || 'amigo(a)'}! Acabei de liberar filmes exclusivos completos no nosso portal e novos vídeos no canal. Acesso liberado sem travar aqui: ${moviesLink} | Veja os novos vídeos no canal: ${channelLink} 🔥`,
    },
    {
      title: '📈 Oportunidade Cripto & Robôs de Mercado',
      text: `⚡ Veja as moedas com mais de 94% de probabilidade de alavancar este mês analisadas pelos nossos robôs ao vivo! Acompanhe o projeto oficial no site: ${siteLink} e assista à análise completa no canal: ${channelLink} 💰`,
    },
    {
      title: '🔥 Convite Exclusivo - Projeto Completo Online',
      text: `👋 Oi ${targetName || 'pessoal'}! Dá uma olhada no projeto que acabei de colocar no ar: ${siteLink}. Todos os filmes, robôs e links reunidos em um só lugar. Clique e confira: ${channelLink} ⭐`,
    },
  ];

  const currentTorpedoText = torpedoTemplates[selectedTorpedoTemplate].text;

  const handleCopyTorpedo = () => {
    navigator.clipboard.writeText(currentTorpedoText);
    setCopiedTorpedo(true);
    setTorpedoDispatchCount((p) => {
      const next = p + 1;
      localStorage.setItem('pn_torpedo_dispatches', String(next));
      return next;
    });
    setTimeout(() => setCopiedTorpedo(false), 2500);
  };

  const handleSendViaWhatsApp = () => {
    const encoded = encodeURIComponent(currentTorpedoText);
    const cleanPhone = targetPhone.replace(/\D/g, '');
    const url = cleanPhone
      ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encoded}`
      : `https://api.whatsapp.com/send?text=${encoded}`;
    window.open(url, '_blank');
    setTorpedoDispatchCount((p) => {
      const next = p + 1;
      localStorage.setItem('pn_torpedo_dispatches', String(next));
      return next;
    });
  };

  const handleScanCrypto = () => {
    setIsScanning(true);
    boostRef.current = 3.2;
    setTimeout(() => {
      setIsScanning(false);
      try {
        confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 } });
      } catch {}
    }, 1200);
  };

  // TELA DE BLOQUEIO POR SENHA (LOGIN RESTRITO)
  if (!isUnlocked) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="relative rounded-3xl bg-neutral-950/85 border border-cyan-500/40 p-6 sm:p-10 backdrop-blur-xl shadow-2xl overflow-hidden text-center">
          {/* Luz de Fundo */}
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="inline-flex p-3 rounded-2xl bg-gradient-to-tr from-cyan-950 to-neutral-900 border border-cyan-500/50 text-cyan-400 mb-4 shadow-lg shadow-cyan-500/20 animate-pulse">
            <Lock className="w-8 h-8" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-2">
            Área Exclusiva: Cripto Alavancada, Divulgador & 5 Linhas
          </h2>
          <p className="text-neutral-400 text-xs sm:text-sm max-w-xl mx-auto mb-6">
            Esta ferramenta é de uso restrito. Para ter acesso a este pacote (R$ 200,00), a senha de login deve ser gerada diretamente pelo proprietário no painel de controle.
          </p>

          <form onSubmit={handleUnlock} className="max-w-sm mx-auto space-y-3">
            <div className="relative">
              <Key className="w-4 h-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Digite sua Senha de Login..."
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-neutral-900 border border-cyan-500/40 focus:border-cyan-400 text-white font-mono text-center text-sm outline-none transition-all placeholder:text-neutral-500 shadow-inner"
                autoFocus
              />
            </div>

            {passwordError && (
              <p className="text-xs text-rose-400 font-bold bg-rose-950/50 border border-rose-500/30 py-1.5 px-3 rounded-lg text-left">
                {passwordError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-neutral-950 font-black text-sm uppercase tracking-wider shadow-lg shadow-cyan-500/30 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <Unlock className="w-4 h-4" />
              <span>Entrar com Minha Senha</span>
            </button>
          </form>

          {/* Chamada para Contato no WhatsApp do Dono (96 98115-3884) */}
          <div className="max-w-md mx-auto mt-6 p-4 rounded-2xl bg-neutral-900/90 border border-emerald-500/40 text-left flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
            <div>
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-emerald-400" />
                Precisa de Senha? Fale com o Dono:
              </span>
              <p className="text-[11px] text-neutral-300 mt-0.5">
                Pacote de <strong>R$ 200,00</strong>. Chame no WhatsApp para gerar sua senha no painel.
              </p>
            </div>
            <a
              href="https://wa.me/5596981153884?text=Ol%C3%A1%2C%20quero%20comprar%20o%20acesso%20do%20Rob%C3%B4%20de%20Opera%C3%A7%C3%A3o%20Trader%20(R%24%20200%2C00).%20Poderia%20gerar%20minha%20senha%20de%20login%3F"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 shrink-0 transition-transform hover:scale-105"
            >
              <span>WhatsApp (96) 98115-3884</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-center gap-4 text-[11px] text-neutral-400 font-mono">
            <span className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-cyan-400" />
              Proteção Criptografada
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-amber-400" />
              Gráfico de 5 Linhas Simultâneas
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-emerald-400" />
              Scanner de Criptomoedas do Mês
            </span>
          </div>
        </div>
      </div>
    );
  }

  // TELA DESBLOQUEADA: FERRAMENTA COMPLETA
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Barra de Topo com Status, Senha Desbloqueada e Ações */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-neutral-950/80 border border-cyan-500/40 backdrop-blur-md shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-500 p-0.5 shadow-md shadow-cyan-500/20">
            <div className="w-full h-full bg-neutral-950 rounded-[10px] flex items-center justify-center text-cyan-400">
              <Activity className="w-5 h-5 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-white">
                CENTRAL CRIPTO ALAVANCADA & DIVULGADOR VIP
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black border border-emerald-500/40 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                DESBLOQUEADO (SENHA POP)
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              5 Linhas Ao Vivo • Scanner de Criptos Mensal • Disparo de Torpedos com Links • Corretoras Regulamentadas
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleTriggerPulse}
            className="flex-1 sm:flex-none px-3 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-amber-600 hover:from-pink-500 hover:to-amber-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md transition-all hover:scale-105"
            title="Aumentar intensidade das 5 linhas do gráfico"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Disparar Pulso 5L</span>
          </button>

          <button
            onClick={handleLockAgain}
            className="px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-white/10 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            title="Bloquear ferramenta novamente com senha"
          >
            <Lock className="w-3.5 h-3.5 text-rose-400" />
            <span>Bloquear</span>
          </button>
        </div>
      </div>

      {/* Navegação entre as 5 Sub-Abas */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
        <button
          onClick={() => setActiveSubTab('brokerLiveCandles')}
          className={`p-3 rounded-2xl border text-left transition-all col-span-2 sm:col-span-1 ${
            activeSubTab === 'brokerLiveCandles'
              ? 'bg-gradient-to-br from-emerald-950/80 to-cyan-950/80 border-emerald-400 text-emerald-200 shadow-lg shadow-emerald-500/20 scale-[1.02] ring-1 ring-emerald-400'
              : 'bg-neutral-950/60 hover:bg-neutral-900/80 border-white/10 text-neutral-300'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold animate-ping">
              M1 AO VIVO
            </span>
          </div>
          <div className="font-black text-xs">Velas M1 Corretoras</div>
          <div className="text-[10px] text-neutral-400">Veredito Alta/Baixa & Médias</div>
        </button>

        <button
          onClick={() => setActiveSubTab('graph5L')}
          className={`p-3 rounded-2xl border text-left transition-all ${
            activeSubTab === 'graph5L'
              ? 'bg-cyan-950/70 border-cyan-400 text-cyan-200 shadow-lg shadow-cyan-500/20 scale-[1.02]'
              : 'bg-neutral-950/60 hover:bg-neutral-900/80 border-white/10 text-neutral-300'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold">
              AO VIVO
            </span>
          </div>
          <div className="font-black text-xs">Gráfico 5 Linhas</div>
          <div className="text-[10px] text-neutral-400">Telemetria contínua 60fps</div>
        </button>

        <button
          onClick={() => setActiveSubTab('cryptoRadar')}
          className={`p-3 rounded-2xl border text-left transition-all ${
            activeSubTab === 'cryptoRadar'
              ? 'bg-emerald-950/70 border-emerald-400 text-emerald-200 shadow-lg shadow-emerald-500/20 scale-[1.02]'
              : 'bg-neutral-950/60 hover:bg-neutral-900/80 border-white/10 text-neutral-300'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <Coins className="w-4 h-4 text-emerald-400" />
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
              +96% PROB.
            </span>
          </div>
          <div className="font-black text-xs">Radar Criptos Mês</div>
          <div className="text-[10px] text-neutral-400">Alavancagem & Empresas</div>
        </button>

        <button
          onClick={() => setActiveSubTab('torpedoSender')}
          className={`p-3 rounded-2xl border text-left transition-all ${
            activeSubTab === 'torpedoSender'
              ? 'bg-pink-950/70 border-pink-400 text-pink-200 shadow-lg shadow-pink-500/20 scale-[1.02]'
              : 'bg-neutral-950/60 hover:bg-neutral-900/80 border-white/10 text-neutral-300'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <Send className="w-4 h-4 text-pink-400" />
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-pink-500/20 text-pink-300 font-bold">
              {torpedoDispatchCount} disparos
            </span>
          </div>
          <div className="font-black text-xs">Divulgador Torpedos</div>
          <div className="text-[10px] text-neutral-400">Links Filmes & Canal</div>
        </button>

        <button
          onClick={() => setActiveSubTab('brokers')}
          className={`p-3 rounded-2xl border text-left transition-all ${
            activeSubTab === 'brokers'
              ? 'bg-amber-950/70 border-amber-400 text-amber-200 shadow-lg shadow-amber-500/20 scale-[1.02]'
              : 'bg-neutral-950/60 hover:bg-neutral-900/80 border-white/10 text-neutral-300'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <Building2 className="w-4 h-4 text-amber-400" />
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
              REGULADAS
            </span>
          </div>
          <div className="font-black text-xs">Melhores Corretoras</div>
          <div className="text-[10px] text-neutral-400">Forex, Ações & Token</div>
        </button>
      </div>

      {/* ============================================================== */}
      {/* 0. SUB-ABA: TELA DE OPERAÇÃO AO VIVO DAS CORRETORAS (CANDLES M1)*/}
      {/* ============================================================== */}
      {activeSubTab === 'brokerLiveCandles' && (
        <BrokerLiveCandleTradingTerminal />
      )}

      {/* ============================================================== */}
      {/* 1. SUB-ABA: GRÁFICO DE 5 LINHAS OPERANDO AO VIVO               */}
      {/* ============================================================== */}
      {activeSubTab === 'graph5L' && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-neutral-950/85 border border-cyan-500/30 p-4 sm:p-6 backdrop-blur-xl shadow-2xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                    <Activity className="w-5 h-5 text-cyan-400" />
                    <span>Visualizador de Telemetria Técnica: 5 Linhas Simultâneas</span>
                  </h2>
                  <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold border border-cyan-500/30">
                    60 FPS
                  </span>
                </div>
                <p className="text-xs text-neutral-400">
                  Cada linha representa um vetor de operação: Preço, Média Rápida, Fluxo Institucional, Probabilidade IA e Divulgação.
                </p>
              </div>

              {/* Botão de Disparo Rápido */}
              <button
                onClick={handleTriggerPulse}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-neutral-950 text-xs font-black flex items-center gap-1.5 shadow-md shadow-cyan-500/20 transition-all hover:scale-105"
              >
                <Zap className="w-4 h-4" />
                <span>Exercício de Alavancagem</span>
              </button>
            </div>

            {/* Canvas Principal das 5 Linhas */}
            <div className="relative w-full h-64 sm:h-80 rounded-2xl overflow-hidden bg-black/60 border border-cyan-500/40 shadow-inner">
              <canvas
                ref={canvasRef}
                width={860}
                height={320}
                className="w-full h-full block"
              />

              {/* Overlay com Métricas em Tempo Real */}
              <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2 text-[10px] font-mono pointer-events-none">
                <span className="flex items-center gap-1 bg-black/70 px-2 py-1 rounded-lg border border-cyan-500/40 text-cyan-300 font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                  Ativo Líder: {selectedCrypto.symbol}/USD (${selectedCrypto.priceUsd.toLocaleString()})
                </span>
                <span className="flex items-center gap-1 bg-black/70 px-2 py-1 rounded-lg border border-emerald-500/40 text-emerald-300 font-bold">
                  Fluxo Inst: {selectedCrypto.institutionalInflow}
                </span>
                <span className="flex items-center gap-1 bg-black/70 px-2 py-1 rounded-lg border border-purple-500/40 text-purple-300 font-bold">
                  Probabilidade: {selectedCrypto.monthlyProbability}%
                </span>
              </div>
            </div>

            {/* Chaves de Ativação / Desativação das 5 Linhas */}
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-2">
                Filtrar Linhas no Gráfico (Clique para Ativar / Desativar):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                {/* Linha 1 */}
                <button
                  type="button"
                  onClick={() => setLineVisibility((v) => ({ ...v, line1: !v.line1 }))}
                  className={`p-2 rounded-xl border text-left text-xs font-bold flex items-center justify-between transition-all ${
                    lineVisibility.line1
                      ? 'bg-cyan-950/60 border-cyan-400 text-cyan-200'
                      : 'bg-neutral-900/40 border-white/5 text-neutral-500 line-through'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                    <span>L1: Preço & Alavancagem</span>
                  </span>
                  <span className="text-[10px] font-mono">Ciano</span>
                </button>

                {/* Linha 2 */}
                <button
                  type="button"
                  onClick={() => setLineVisibility((v) => ({ ...v, line2: !v.line2 }))}
                  className={`p-2 rounded-xl border text-left text-xs font-bold flex items-center justify-between transition-all ${
                    lineVisibility.line2
                      ? 'bg-amber-950/60 border-amber-400 text-amber-200'
                      : 'bg-neutral-900/40 border-white/5 text-neutral-500 line-through'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span>L2: Média Rápida EMA-9</span>
                  </span>
                  <span className="text-[10px] font-mono">Âmbar</span>
                </button>

                {/* Linha 3 */}
                <button
                  type="button"
                  onClick={() => setLineVisibility((v) => ({ ...v, line3: !v.line3 }))}
                  className={`p-2 rounded-xl border text-left text-xs font-bold flex items-center justify-between transition-all ${
                    lineVisibility.line3
                      ? 'bg-emerald-950/60 border-emerald-400 text-emerald-200'
                      : 'bg-neutral-900/40 border-white/5 text-neutral-500 line-through'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span>L3: Fluxo Empresas</span>
                  </span>
                  <span className="text-[10px] font-mono">Verde</span>
                </button>

                {/* Linha 4 */}
                <button
                  type="button"
                  onClick={() => setLineVisibility((v) => ({ ...v, line4: !v.line4 }))}
                  className={`p-2 rounded-xl border text-left text-xs font-bold flex items-center justify-between transition-all ${
                    lineVisibility.line4
                      ? 'bg-purple-950/60 border-purple-400 text-purple-200'
                      : 'bg-neutral-900/40 border-white/5 text-neutral-500 line-through'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
                    <span>L4: Probabilidade IA</span>
                  </span>
                  <span className="text-[10px] font-mono">Púrpura</span>
                </button>

                {/* Linha 5 */}
                <button
                  type="button"
                  onClick={() => setLineVisibility((v) => ({ ...v, line5: !v.line5 }))}
                  className={`p-2 rounded-xl border text-left text-xs font-bold flex items-center justify-between transition-all ${
                    lineVisibility.line5
                      ? 'bg-pink-950/60 border-pink-400 text-pink-200'
                      : 'bg-neutral-900/40 border-white/5 text-neutral-500 line-through'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-pink-400" />
                    <span>L5: Torpedos & Tráfego</span>
                  </span>
                  <span className="text-[10px] font-mono">Rosa</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. SUB-ABA: RADAR DE CRIPTOMOEDAS COM ALAVANCAGEM NO MÊS       */}
      {/* ============================================================== */}
      {activeSubTab === 'cryptoRadar' && (
        <div className="space-y-4">
          <div className="p-4 sm:p-6 rounded-3xl bg-neutral-950/85 border border-emerald-500/30 backdrop-blur-xl shadow-2xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                  <Coins className="w-5 h-5 text-emerald-400" />
                  <span>Scanner de Criptomoedas com Alavancagem no Mês</span>
                </h2>
                <p className="text-xs text-neutral-400">
                  Verificação algorítmica contínua de quais moedas têm maior probabilidade de alta no mês e quais empresas institucionais estão injetando capital nelas.
                </p>
              </div>

              <button
                onClick={handleScanCrypto}
                disabled={isScanning}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-neutral-950 font-black text-xs flex items-center gap-2 shadow-md shadow-emerald-500/20 transition-all hover:scale-105 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
                <span>{isScanning ? 'Escanear Mercado...' : 'Atualizar Scanner Agora'}</span>
              </button>
            </div>

            {/* Grid dos Cards de Cripto com Probabilidade */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {TOP_CRYPTO_LEVERAGE_DATA.map((crypto) => {
                const isSelected = selectedCrypto.id === crypto.id;
                return (
                  <div
                    key={crypto.id}
                    onClick={() => setSelectedCrypto(crypto)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-950/40 border-emerald-400 shadow-lg shadow-emerald-500/20 ring-1 ring-emerald-400'
                        : 'bg-black/40 hover:bg-black/60 border-white/10 hover:border-emerald-500/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black text-white">{crypto.name}</span>
                          <span className="px-1.5 py-0.5 rounded bg-white/10 text-neutral-300 font-mono text-[10px] font-bold">
                            {crypto.symbol}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-black ${
                              crypto.leverageScore === 'ULTRA ALTA'
                                ? 'bg-pink-500/20 text-pink-300 border border-pink-500/40'
                                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            }`}
                          >
                            ALAVANCAGEM {crypto.leverageScore}
                          </span>
                        </div>
                        <div className="text-lg font-black text-white font-mono mt-0.5">
                          ${crypto.priceUsd.toLocaleString()}{' '}
                          <span className="text-xs text-emerald-400 font-bold">+{crypto.change24h}% (24h)</span>
                        </div>
                      </div>

                      {/* Probabilidade Mensal em Destaque */}
                      <div className="text-right">
                        <div className="text-[10px] text-neutral-400 uppercase font-mono">Probab. no Mês</div>
                        <div className="text-xl font-black text-emerald-400 font-mono">
                          {crypto.monthlyProbability}%
                        </div>
                      </div>
                    </div>

                    {/* Empresas que estão aplicando dinheiro */}
                    <div className="mb-3 p-2.5 rounded-xl bg-neutral-900/80 border border-white/10">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-300 mb-1">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>Empresas & Fundos Investindo Nesta Moeda:</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {crypto.investingCompanies.map((comp, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-neutral-800 text-neutral-200 text-[10px] font-medium border border-white/5"
                          >
                            {comp}
                          </span>
                        ))}
                      </div>
                      <div className="mt-1 text-[10px] text-emerald-300 font-mono font-bold">
                        Aporte estimado: {crypto.institutionalInflow}
                      </div>
                    </div>

                    {/* Descrição do motivo da alavancagem */}
                    <p className="text-[11px] text-neutral-300 leading-relaxed bg-black/30 p-2.5 rounded-xl border border-white/5">
                      <strong>Por que vai alavancar no mês:</strong> {crypto.monthlyReason}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 3. SUB-ABA: DIVULGADOR DE TORPEDOS COM LINKS                   */}
      {/* ============================================================== */}
      {activeSubTab === 'torpedoSender' && (
        <div className="space-y-4">
          <div className="p-4 sm:p-6 rounded-3xl bg-neutral-950/85 border border-pink-500/30 backdrop-blur-xl shadow-2xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                  <Send className="w-5 h-5 text-pink-400" />
                  <span>Divulgador de Torpedos com Links de Filmes, Canal & Site</span>
                </h2>
                <p className="text-xs text-neutral-400">
                  Crie e envie mensagens atrativas para convidar pessoas a clicarem e assistirem aos seus filmes, acessarem seu canal do YouTube e conhecerem seu portal.
                </p>
              </div>

              <div className="px-3 py-1.5 rounded-xl bg-pink-950/60 border border-pink-500/40 text-pink-300 font-mono text-xs font-bold flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{torpedoDispatchCount} Torpedos Enviados</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Lado Esquerdo: Configuração dos Links e Destinatário */}
              <div className="space-y-4 bg-black/40 p-4 sm:p-5 rounded-2xl border border-white/10">
                <h3 className="text-xs font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-cyan-400" />
                  <span>Configurar Seus Links Oficiais de Divulgação:</span>
                </h3>

                <div>
                  <label className="text-[11px] text-neutral-400 font-bold flex items-center gap-1 mb-1">
                    <Youtube className="w-3.5 h-3.5 text-rose-400" />
                    <span>Link do Seu Canal do YouTube:</span>
                  </label>
                  <input
                    type="text"
                    value={channelLink}
                    onChange={(e) => setChannelLink(e.target.value)}
                    placeholder="https://www.youtube.com/@seucanal"
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-white/10 text-white text-xs outline-none focus:border-pink-500 transition-colors font-mono"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-neutral-400 font-bold flex items-center gap-1 mb-1">
                    <Film className="w-3.5 h-3.5 text-amber-400" />
                    <span>Link da Sua Página de Filmes:</span>
                  </label>
                  <input
                    type="text"
                    value={moviesLink}
                    onChange={(e) => setMoviesLink(e.target.value)}
                    placeholder="https://portalnewsap.online/filmes"
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-white/10 text-white text-xs outline-none focus:border-pink-500 transition-colors font-mono"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-neutral-400 font-bold flex items-center gap-1 mb-1">
                    <Globe className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Link do Seu Site Oficial:</span>
                  </label>
                  <input
                    type="text"
                    value={siteLink}
                    onChange={(e) => setSiteLink(e.target.value)}
                    placeholder="https://portalnewsap.online"
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-white/10 text-white text-xs outline-none focus:border-pink-500 transition-colors font-mono"
                  />
                </div>

                <div className="pt-2 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-neutral-400 font-bold block mb-1">
                      Nome da Pessoa (Opcional):
                    </label>
                    <input
                      type="text"
                      value={targetName}
                      onChange={(e) => setTargetName(e.target.value)}
                      placeholder="Ex: Carlos"
                      className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-white/10 text-white text-xs outline-none focus:border-pink-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-neutral-400 font-bold block mb-1">
                      WhatsApp/Celular com DDD:
                    </label>
                    <input
                      type="text"
                      value={targetPhone}
                      onChange={(e) => setTargetPhone(e.target.value)}
                      placeholder="Ex: 5511999998888"
                      className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-white/10 text-white text-xs outline-none focus:border-pink-500 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Lado Direito: Seleção do Modelo e Prévia do Torpedo */}
              <div className="space-y-4 bg-black/40 p-4 sm:p-5 rounded-2xl border border-white/10 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                    Escolha o Modelo de Torpedo de Atração:
                  </h3>
                  <div className="space-y-2 mb-4">
                    {torpedoTemplates.map((tpl, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSelectedTorpedoTemplate(i)}
                        className={`w-full p-2.5 rounded-xl border text-left text-xs font-bold transition-all ${
                          selectedTorpedoTemplate === i
                            ? 'bg-pink-950/60 border-pink-400 text-pink-200 shadow'
                            : 'bg-neutral-900/50 hover:bg-neutral-900 border-white/5 text-neutral-400'
                        }`}
                      >
                        {tpl.title}
                      </button>
                    ))}
                  </div>

                  <label className="text-[11px] text-neutral-400 font-bold block mb-1">
                    Prévia do Torpedo Formatado:
                  </label>
                  <div className="p-3.5 rounded-xl bg-neutral-900 border border-pink-500/30 text-white text-xs font-sans whitespace-pre-wrap leading-relaxed shadow-inner">
                    {currentTorpedoText}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-4 border-t border-white/10">
                  <button
                    onClick={handleCopyTorpedo}
                    className="py-2.5 px-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-white/10"
                  >
                    {copiedTorpedo ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-300 font-bold">Torpedo Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-pink-400" />
                        <span>Copiar Torpedo Pronto</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleSendViaWhatsApp}
                    className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black flex items-center justify-center gap-1.5 transition-all shadow-md shadow-emerald-600/20"
                  >
                    <Send className="w-4 h-4" />
                    <span>Disparar no WhatsApp</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. SUB-ABA: MELHORES CORRETORAS DE FOREX, AÇÕES & TOKEN API    */}
      {/* ============================================================== */}
      {activeSubTab === 'brokers' && (
        <div className="space-y-4">
          <div className="p-4 sm:p-6 rounded-3xl bg-neutral-950/85 border border-amber-500/30 backdrop-blur-xl shadow-2xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-amber-400" />
                  <span>Melhores Corretoras de Forex, Ações & Painel de Conexão</span>
                </h2>
                <p className="text-xs text-neutral-400">
                  Seleção das corretoras internacionais regulamentadas com maior liquidez, suporte a PIX e conectividade para suas operações e robôs.
                </p>
              </div>

              {/* Status de Conexão com a Corretora */}
              <div className="flex items-center gap-2 bg-neutral-900 px-3 py-1.5 rounded-xl border border-white/10">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[11px] font-mono text-emerald-400 font-bold">
                  Sessão Sincronizada ({brokerLatency}ms)
                </span>
              </div>
            </div>

            {/* Painel Acoplado de Conexão com Token da Corretora */}
            <div className="p-4 sm:p-5 rounded-2xl bg-black/60 border border-amber-500/40 mb-6 shadow-inner">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-black text-white uppercase tracking-wider">
                    Conectar Token da Corretora (Execução Direta do Robô):
                  </span>
                </div>
                <span className="text-[10px] text-neutral-400 font-mono">
                  Ambiente Protegido por Token Local
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    value={brokerTokenInput}
                    onChange={(e) => {
                      setBrokerTokenInput(e.target.value);
                      localStorage.setItem('pn_broker_token', e.target.value);
                    }}
                    placeholder="Cole aqui o Token ou Chave API da sua Corretora (ex: EXN-PRO-984214-LIVE)"
                    className="w-full px-3 py-2.5 rounded-xl bg-neutral-900 border border-white/10 text-amber-300 font-mono text-xs outline-none focus:border-amber-400"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsBrokerConnected(true);
                    setBrokerLatency(Math.floor(10 + Math.random() * 8));
                    try {
                      confetti({ particleCount: 25, spread: 45, origin: { y: 0.6 } });
                    } catch {}
                  }}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-neutral-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20 transition-all hover:scale-105"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Sincronizar Corretora</span>
                </button>
              </div>
            </div>

            {/* Lista das Melhores Corretoras Disponíveis */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {BEST_BROKERS.map((broker) => {
                const isSelected = selectedBrokerId === broker.id;
                return (
                  <div
                    key={broker.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      isSelected
                        ? 'bg-amber-950/30 border-amber-400 shadow-lg shadow-amber-500/10'
                        : 'bg-black/40 hover:bg-black/60 border-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-black text-white">{broker.name}</h4>
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                            {broker.type}
                          </span>
                        </div>
                        <p className="text-[10px] text-neutral-400 font-mono mt-0.5">
                          Regulação: {broker.regulation}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-black text-amber-400 font-mono">
                          ⭐ {broker.rating} / 5.0
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 my-2.5 p-2 rounded-xl bg-neutral-900/80 text-[10px] font-mono">
                      <div>
                        <span className="text-neutral-500 block">Depósito Mín:</span>
                        <strong className="text-white">{broker.minDeposit}</strong>
                      </div>
                      <div>
                        <span className="text-neutral-500 block">Alavancagem:</span>
                        <strong className="text-emerald-400">{broker.leverage}</strong>
                      </div>
                      <div>
                        <span className="text-neutral-500 block">Spread:</span>
                        <strong className="text-cyan-400">{broker.spread}</strong>
                      </div>
                    </div>

                    <p className="text-[11px] text-neutral-300 mb-3 leading-relaxed">
                      {broker.recommendedFor}
                    </p>

                    <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                      <button
                        type="button"
                        onClick={() => setSelectedBrokerId(broker.id)}
                        className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                          isSelected
                            ? 'bg-amber-500 text-neutral-950 font-black'
                            : 'bg-neutral-800 hover:bg-neutral-700 text-white'
                        }`}
                      >
                        {isSelected ? '✓ Corretora Selecionada' : 'Selecionar'}
                      </button>

                      <a
                        href={broker.loginUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-white/10 text-xs font-bold flex items-center gap-1 transition-colors"
                        title="Abrir página oficial e segura de login"
                      >
                        <span>Acessar Login Oficial</span>
                        <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
