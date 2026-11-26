import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Globe,
  TrendingUp,
  Maximize2,
  Minimize2,
  X,
  Compass,
  RotateCw,
  Sparkles,
  Building2,
  Coins,
  DollarSign,
  ArrowRight,
  ShieldCheck,
  Award
} from 'lucide-react';
import confetti from 'canvas-confetti';

export interface GlobeMarketPoint {
  id: string;
  name: string;
  category: 'BOLSA' | 'ACAO' | 'CRIPTO' | 'MOEDA';
  country: string;
  city: string;
  flag: string;
  lat: number;
  lon: number;
  currentValue: string;
  changePercent: string;
  status: 'MAIS_VALORIZADA' | 'ALTA_FORTE' | 'REFUGIO_SEGURO';
  color: number;
  details: string;
  ranking: string;
  recommendedWalletOrBroker: string;
}

export const TOP_GLOBAL_MARKET_POINTS: GlobeMarketPoint[] = [
  // 1. Bolsas Mais Valorizadas
  {
    id: 'wall-street',
    name: 'Wall Street (NYSE & Nasdaq)',
    category: 'BOLSA',
    country: 'Estados Unidos',
    city: 'Nova York',
    flag: '🇺🇸',
    lat: 40.7128,
    lon: -74.006,
    currentValue: 'US$ 52.4 Trilhões',
    changePercent: '+38.4% (Ano)',
    status: 'MAIS_VALORIZADA',
    color: 0x10b981, // Emerald
    ranking: '🥇 1ª Bolsa Mais Valorizada do Mundo',
    details: 'A maior bolsa do planeta impulsionada pelo superciclo de Inteligência Artificial (Nvidia, Microsoft, Apple, Google).',
    recommendedWalletOrBroker: 'Avenue, Nomad ou Interactive Brokers para comprar ações.',
  },
  {
    id: 'b3-brasil',
    name: 'B3 (Brasil Bolsa Balcão)',
    category: 'BOLSA',
    country: 'Brasil',
    city: 'São Paulo',
    flag: '🇧🇷',
    lat: -23.5505,
    lon: -46.6333,
    currentValue: 'R$ 4.8 Trilhões',
    changePercent: '+24.6% em Ações Chave',
    status: 'ALTA_FORTE',
    color: 0x06b6d4, // Cyan
    ranking: '🥈 Bolsa Mais Atrativa de Juros Reais da América Latina',
    details: 'Com Selic a 13,75% ao ano e dividend yields recordes em Petrobras (PETR4) e PRIO (PRIO3).',
    recommendedWalletOrBroker: 'BTG Pactual e XP Investimentos.',
  },
  {
    id: 'swiss-exchange',
    name: 'SIX Swiss Exchange',
    category: 'BOLSA',
    country: 'Suíça',
    city: 'Zurique',
    flag: '🇨🇭',
    lat: 47.3769,
    lon: 8.5417,
    currentValue: 'CHF 1.9 Trilhão',
    changePercent: '+16.2%',
    status: 'REFUGIO_SEGURO',
    color: 0xf59e0b, // Amber Gold
    ranking: '🛡️ Bolsa Mais Segura e Estável do Globo',
    details: 'Lastreada no Franco Suíço (CHF), a melhor moeda do mundo, menor inflação e reservas em ouro.',
    recommendedWalletOrBroker: 'Wise e Interactive Brokers para saldo em CHF.',
  },
  {
    id: 'tokyo-exchange',
    name: 'Tokyo Stock Exchange (JPX)',
    category: 'BOLSA',
    country: 'Japão',
    city: 'Tóquio',
    flag: '🇯🇵',
    lat: 35.6762,
    lon: 139.6503,
    currentValue: 'US$ 6.2 Trilhões',
    changePercent: '+18.5%',
    status: 'ALTA_FORTE',
    color: 0x38bdf8,
    ranking: '🥉 Maior Bolsa da Ásia',
    details: 'Alta histórica do Nikkei com fortes exportações de tecnologia e semicondutores.',
    recommendedWalletOrBroker: 'Interactive Brokers (IBKR).',
  },
  {
    id: 'dubai-dfm',
    name: 'Dubai Financial Market (DFM)',
    category: 'BOLSA',
    country: 'Emirados Árabes',
    city: 'Dubai',
    flag: '🇦🇪',
    lat: 25.2048,
    lon: 55.2708,
    currentValue: 'AED 720 Bilhões',
    changePercent: '+25.1%',
    status: 'MAIS_VALORIZADA',
    color: 0x10b981,
    ranking: '💎 Polo Global de Riqueza e Zero Imposto',
    details: 'Centro financeiro que mais atrai novos milionários e fundos soberanos de investimento.',
    recommendedWalletOrBroker: 'Wise (Dirham AED com IOF de 1,1%).',
  },

  // 2. Ações Mais Valorizadas
  {
    id: 'nvidia-stock',
    name: 'NVIDIA (NVDA)',
    category: 'ACAO',
    country: 'EUA / Vale do Silício',
    city: 'Santa Clara',
    flag: '🇺🇸',
    lat: 37.3541,
    lon: -121.9552,
    currentValue: '$138.80 / R$ 761,31',
    changePercent: '+85.0% Alavancagem Estimada',
    status: 'MAIS_VALORIZADA',
    color: 0x22c55e,
    ranking: '👑 Ação Mais Valorizada de IA no Mundo',
    details: 'Monopólio absoluto de 90%+ dos chips GPUs para Inteligência Artificial com arquitetura Blackwell esgotada.',
    recommendedWalletOrBroker: 'Avenue, Nomad ou Interactive Brokers.',
  },
  {
    id: 'tesla-stock',
    name: 'Tesla, Inc. (TSLA)',
    category: 'ACAO',
    country: 'EUA (Texas)',
    city: 'Austin',
    flag: '🇺🇸',
    lat: 30.2672,
    lon: -97.7431,
    currentValue: '$252.00 / R$ 1.382,22',
    changePercent: '+95.0% Alavancagem Estimada',
    status: 'MAIS_VALORIZADA',
    color: 0x22c55e,
    ranking: '⚡ Líder Global em Robotáxi e Robôs Humanoides',
    details: 'Lançamento do Cybercab autônomo e comercialização do robô Optimus para linhas de produção.',
    recommendedWalletOrBroker: 'Nomad Global ou Avenue.',
  },
  {
    id: 'prio-stock',
    name: 'PRIO (PRIO3)',
    category: 'ACAO',
    country: 'Brasil (Rio de Janeiro)',
    city: 'Rio de Janeiro',
    flag: '🇧🇷',
    lat: -22.9068,
    lon: -43.1729,
    currentValue: 'R$ 42.80',
    changePercent: '+58.0% Alavancagem Estimada',
    status: 'MAIS_VALORIZADA',
    color: 0x10b981,
    ranking: '🥇 Ação Brasileira de Maior Crescimento',
    details: 'Alta exponencial de produção nos campos de petróleo Wahoo e Frade com custos operacionais reduzidos.',
    recommendedWalletOrBroker: 'BTG Pactual e XP.',
  },
  {
    id: 'petrobras-stock',
    name: 'Petrobras (PETR4)',
    category: 'ACAO',
    country: 'Brasil',
    city: 'Rio de Janeiro',
    flag: '🇧🇷',
    lat: -22.9100,
    lon: -43.2000,
    currentValue: 'R$ 36.40',
    changePercent: '+42.0% Alavancagem Estimada',
    status: 'ALTA_FORTE',
    color: 0x06b6d4,
    ranking: '💰 Maior Pagadora de Dividendos da América Latina',
    details: 'Dividend yield acima de 16% ao ano e custo do Pré-Sal de apenas US$ 6 por barril.',
    recommendedWalletOrBroker: 'BTG Pactual / XP.',
  },

  // 3. Criptomoedas Mais Valorizadas
  {
    id: 'solana-crypto',
    name: 'Solana (SOL)',
    category: 'CRIPTO',
    country: 'Global / Crypto Hub',
    city: 'San Francisco',
    flag: '🪙',
    lat: 37.7749,
    lon: -122.4194,
    currentValue: '$181.50 / R$ 995,52',
    changePercent: '+93.6% Chance de Alta',
    status: 'MAIS_VALORIZADA',
    color: 0x8b5cf6, // Violet
    ranking: '🚀 Criptomoeda Mais Rápida e com Maior Volume',
    details: 'Volume recorde em exchanges descentralizadas e quebra de resistência R1 rumo a $205.',
    recommendedWalletOrBroker: 'Binance, Phantom ou Terminal Cripto 5L do Portal.',
  },
  {
    id: 'bitcoin-crypto',
    name: 'Bitcoin (BTC)',
    category: 'CRIPTO',
    country: 'Suíça (Zug Crypto Valley)',
    city: 'Zug',
    flag: '🪙',
    lat: 47.1662,
    lon: 8.5155,
    currentValue: '$68.720 / R$ 376.929',
    changePercent: '+91.8% Chance de Alta',
    status: 'MAIS_VALORIZADA',
    color: 0xf59e0b,
    ranking: '👑 Ouro Digital e Reserva Soberana',
    details: 'Rompimento da Resistência R1 com fluxo institucional contínuo de ETFs à vista.',
    recommendedWalletOrBroker: 'Binance ou Terminal Cripto 5L.',
  },
];

interface FloatingWorld3DMarketGlobeProps {
  onNavigateToInvestments?: () => void;
  onNavigateToTrader?: () => void;
  isFloatingOnly?: boolean;
}

export const FloatingWorld3DMarketGlobe: React.FC<FloatingWorld3DMarketGlobeProps> = ({
  onNavigateToInvestments,
  onNavigateToTrader,
  isFloatingOnly = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedPoint, setSelectedPoint] = useState<GlobeMarketPoint>(TOP_GLOBAL_MARKET_POINTS[0]);
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'BOLSA' | 'ACAO' | 'CRIPTO'>('ALL');
  const [isExpandedModal, setIsExpandedModal] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isAutoRotating, setIsAutoRotating] = useState(true);

  // Three.js References
  const globeGroupRef = useRef<THREE.Group | null>(null);
  const targetRotation = useRef({ x: 0.15, y: 0 });
  const isDraggingRef = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });
  const pinMeshesMap = useRef<Map<string, THREE.Mesh>>(new Map());

  // Convert Lat/Lon to 3D Cartesian coordinates on sphere
  const latLonToVector3 = (lat: number, lon: number, radius: number): THREE.Vector3 => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    const x = -(radius * Math.sin(phi) * Math.cos(theta));
    const z = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    return new THREE.Vector3(x, y, z);
  };

  const focusOnPoint = (point: GlobeMarketPoint) => {
    setSelectedPoint(point);
    const targetY = -((point.lon + 180) * (Math.PI / 180)) + Math.PI / 2;
    const targetX = (point.lat * (Math.PI / 180));
    targetRotation.current.y = targetY;
    targetRotation.current.x = targetX;
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 320;

    // 1. Scene
    const scene = new THREE.Scene();

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 210;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.3);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x06b6d4, 2.2);
    dirLight1.position.set(120, 100, 100);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xf59e0b, 1.8);
    dirLight2.position.set(-120, -60, -100);
    scene.add(dirLight2);

    // 5. Globe Group
    const globeGroup = new THREE.Group();
    globeGroupRef.current = globeGroup;
    scene.add(globeGroup);

    const globeRadius = 65;

    // A. Dark oceanic inner sphere
    const sphereGeo = new THREE.SphereGeometry(globeRadius, 40, 40);
    const sphereMat = new THREE.MeshPhongMaterial({
      color: 0x030816,
      emissive: 0x021024,
      specular: 0x0284c7,
      shininess: 30,
      transparent: true,
      opacity: 0.95,
    });
    const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
    globeGroup.add(sphereMesh);

    // B. Glowing grid wireframe
    const wireframeGeo = new THREE.WireframeGeometry(new THREE.SphereGeometry(globeRadius + 0.3, 20, 20));
    const wireframeMat = new THREE.LineBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0.25,
    });
    const wireframe = new THREE.LineSegments(wireframeGeo, wireframeMat);
    globeGroup.add(wireframe);

    // C. Glowing atmosphere
    const atmosGeo = new THREE.SphereGeometry(globeRadius + 3.5, 30, 30);
    const atmosMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.14,
      side: THREE.BackSide,
    });
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    globeGroup.add(atmosMesh);

    // D. Pinos 3D das Bolsas, Ações e Criptos Mais Valorizadas
    pinMeshesMap.current.clear();
    const pinsGroup = new THREE.Group();
    globeGroup.add(pinsGroup);

    TOP_GLOBAL_MARKET_POINTS.forEach((pt) => {
      const pos = latLonToVector3(pt.lat, pt.lon, globeRadius + 1.2);
      const pinSubGroup = new THREE.Group();
      pinSubGroup.position.copy(pos);
      pinSubGroup.lookAt(0, 0, 0);

      // Glowing Bead
      const isTop = pt.status === 'MAIS_VALORIZADA';
      const beadGeo = new THREE.SphereGeometry(isTop ? 2.8 : 2.0, 12, 12);
      const beadMat = new THREE.MeshStandardMaterial({
        color: pt.color,
        emissive: pt.color,
        emissiveIntensity: 0.9,
        roughness: 0.2,
      });
      const beadMesh = new THREE.Mesh(beadGeo, beadMat);
      beadMesh.userData = { pointId: pt.id };
      pinSubGroup.add(beadMesh);

      // Glowing Pulsating Ring
      const ringGeo = new THREE.RingGeometry(isTop ? 3.5 : 2.5, isTop ? 4.8 : 3.5, 16);
      const ringMat = new THREE.MeshBasicMaterial({
        color: pt.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      pinSubGroup.add(ringMesh);

      pinsGroup.add(pinSubGroup);
      pinMeshesMap.current.set(pt.id, beadMesh);
    });

    // Orientation
    focusOnPoint(selectedPoint);

    // Mouse / Touch handlers
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      isDraggingRef.current = true;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      previousMousePosition.current = { x: clientX, y: clientY };
    };

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      if (!isDraggingRef.current) return;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      const deltaX = clientX - previousMousePosition.current.x;
      const deltaY = clientY - previousMousePosition.current.y;

      targetRotation.current.y += deltaX * 0.005;
      targetRotation.current.x += deltaY * 0.005;
      targetRotation.current.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, targetRotation.current.x));

      previousMousePosition.current = { x: clientX, y: clientY };
    };

    const onPointerUp = (e: MouseEvent | TouchEvent) => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;

      const rect = container.getBoundingClientRect();
      const clientX = 'changedTouches' in e ? e.changedTouches[0].clientX : (e as MouseEvent).clientX;
      const clientY = 'changedTouches' in e ? e.changedTouches[0].clientY : (e as MouseEvent).clientY;

      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const meshesToTest = Array.from(pinMeshesMap.current.values());
      const intersects = raycaster.intersectObjects(meshesToTest, false);

      if (intersects.length > 0) {
        const id = intersects[0].object.userData?.pointId;
        const match = TOP_GLOBAL_MARKET_POINTS.find((p) => p.id === id);
        if (match) {
          focusOnPoint(match);
          confetti({ particleCount: 30, spread: 45, origin: { y: 0.6 } });
        }
      }
    };

    container.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);

    container.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('touchend', onPointerUp);

    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      if (globeGroupRef.current) {
        if (isAutoRotating && !isDraggingRef.current) {
          targetRotation.current.y += 0.0035;
        }
        globeGroupRef.current.rotation.y += (targetRotation.current.y - globeGroupRef.current.rotation.y) * 0.08;
        globeGroupRef.current.rotation.x += (targetRotation.current.x - globeGroupRef.current.rotation.x) * 0.08;
      }
      renderer.render(scene, camera);
    };
    animate();

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width: nw, height: nh } = entry.contentRect;
        if (nw > 0 && nh > 0) {
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      container.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      container.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);
      sphereGeo.dispose();
      sphereMat.dispose();
      wireframeGeo.dispose();
      wireframeMat.dispose();
      atmosGeo.dispose();
      atmosMat.dispose();
      renderer.dispose();
    };
  }, [isAutoRotating, isExpandedModal]);

  const filteredPoints = TOP_GLOBAL_MARKET_POINTS.filter((p) => {
    if (activeFilter === 'ALL') return true;
    return p.category === activeFilter;
  });

  return (
    <>
      {/* 1. SEÇÃO DE DESTAQUE NA TELA PRINCIPAL (EMBEDDED SHOWCASE) */}
      {!isFloatingOnly && (
        <div className="rounded-3xl p-5 sm:p-7 bg-gradient-to-r from-neutral-950 via-slate-900 to-cyan-950/70 border-2 border-cyan-500/50 shadow-2xl space-y-4">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-mono font-bold uppercase tracking-wider border border-cyan-500/40 flex items-center gap-1.5 shadow-sm">
                  <Globe className="w-4 h-4 text-cyan-400 animate-spin-slow" />
                  GLOBO 3D AO VIVO • BOLSAS, AÇÕES & CRIPTOS MAIS VALORIZADAS
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-black text-xs font-black">
                  RANKING MUNDIAL
                </span>
              </div>
              <h3 className="text-xl sm:text-3xl font-black text-white">
                Qual Bolsa e Qual Ação Está Mais Valorizada no Mundo Hoje?
              </h3>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                Gire o Globo 3D na tela principal para inspecionar em tempo real as <strong>Bolsas de Valores mais valorizadas (Wall Street NYSE +38%, B3 Brasil +24%, Zurique SIX)</strong>, as <strong>Ações com maior alavancagem (Nvidia +85%, Tesla +95%, PRIO +58%, Petrobras +42%)</strong> e as <strong>Criptomoedas em explosão (Solana +93%, Bitcoin +91%)</strong>.
              </p>
            </div>

            <div className="flex items-center gap-2.5 w-full lg:w-auto">
              {onNavigateToInvestments && (
                <button
                  type="button"
                  onClick={onNavigateToInvestments}
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-black font-black text-xs flex items-center justify-center gap-2 shadow-xl shadow-cyan-950/50 transition-all hover:scale-105"
                >
                  <TrendingUp className="w-4 h-4" />
                  <span>Ver Central de Investimentos Completa</span>
                </button>
              )}
            </div>
          </div>

          {/* Grid: Canvas 3D + Painel de Destaques da Bolsa/Ação Selecionada */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center pt-2">
            
            {/* Visualizador 3D do Globo - Limpo do meio para o esquerdo */}
            <div className="lg:col-span-6 relative h-72 sm:h-80 rounded-2xl overflow-hidden bg-black/80 border border-cyan-500/30 flex items-center justify-center">
              <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
            </div>

            {/* Card de Detalhes da Bolsa / Ação Selecionada */}
            <div className="lg:col-span-6 space-y-3">
              <div className="p-4 sm:p-5 rounded-2xl bg-neutral-950 border border-cyan-500/40 shadow-xl space-y-3">
                <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-white/10">
                  <div className="flex items-center gap-2.5">
                    <span className="text-3xl shrink-0">{selectedPoint.flag}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-base sm:text-lg font-black text-white">{selectedPoint.name}</h4>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded font-black bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                          {selectedPoint.category}
                        </span>
                      </div>
                      <span className="text-xs text-neutral-400 font-mono">{selectedPoint.city}, {selectedPoint.country}</span>
                    </div>
                  </div>

                  <div className="text-right font-mono shrink-0">
                    <span className="text-[10px] text-neutral-400 block">VALORIZAÇÃO / RETORNO</span>
                    <span className="text-base font-black text-emerald-400">{selectedPoint.changePercent}</span>
                    <span className="text-[10px] text-white block">{selectedPoint.currentValue}</span>
                  </div>
                </div>

                {/* Ranking Oficial */}
                <div className="p-2.5 rounded-xl bg-cyan-950/50 border border-cyan-500/30 text-xs font-mono text-cyan-200 flex items-center gap-2">
                  <Award className="w-4 h-4 text-cyan-400 shrink-0" />
                  <strong className="text-white">{selectedPoint.ranking}</strong>
                </div>

                <p className="text-xs text-neutral-300 leading-relaxed bg-black/50 p-2.5 rounded-xl border border-white/5">
                  {selectedPoint.details}
                </p>

                {/* Qual Carteira / Corretora Investe */}
                <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs font-mono space-y-0.5">
                  <span className="text-[10px] text-emerald-400 font-bold uppercase block">
                    Melhor Carteira / Corretora para Operar:
                  </span>
                  <p className="text-white font-bold text-[11px]">{selectedPoint.recommendedWalletOrBroker}</p>
                </div>

                {/* Barra de Seleção Rápida dos Destaques no Globo */}
                <div className="pt-1">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase font-bold block mb-1">
                    Bolsas & Ações em Alta no Globo:
                  </span>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {TOP_GLOBAL_MARKET_POINTS.map((pt) => {
                      const isSel = selectedPoint.id === pt.id;

                      return (
                        <button
                          key={pt.id}
                          type="button"
                          onClick={() => focusOnPoint(pt)}
                          className={`px-2.5 py-1 rounded-xl text-xs font-mono font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                            isSel
                              ? 'bg-cyan-500 text-black shadow-md scale-102 font-black'
                              : 'bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-800'
                          }`}
                        >
                          <span>{pt.flag}</span>
                          <span>{pt.name.split(' ')[0]}</span>
                          <span className="text-[10px] text-emerald-400 font-bold">{pt.changePercent.split(' ')[0]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. GLOBINHO GIRANDO COMPACTO NA BASE (SEM ABAS BULKY PARA NÃO ATRAPALHAR A OUTRA ABA DE ROBÔ) */}
      <div className="fixed bottom-4 right-4 z-40 flex items-center">
        <button
          type="button"
          onClick={() => {
            if (onNavigateToInvestments) {
              onNavigateToInvestments();
            }
          }}
          className="group px-3 py-2 rounded-full bg-neutral-950/90 hover:bg-neutral-900 border border-cyan-500/50 hover:border-cyan-400 shadow-xl shadow-cyan-950/60 backdrop-blur-md flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
          title="Abrir Globo 3D de Câmbio & Bolsas"
        >
          {/* Globinho Girando com Glow */}
          <div className="w-7 h-7 rounded-full bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-400 shadow-sm shadow-cyan-500/30">
            <Globe className="w-4 h-4 animate-spin-slow group-hover:text-cyan-300" />
          </div>
          <span className="text-xs font-bold text-neutral-200 group-hover:text-white font-mono flex items-center gap-1 pr-1">
            <span>Globo 3D</span>
            <span className="text-[10px] text-emerald-400">● 360°</span>
          </span>
        </button>
      </div>
    </>
  );
};
