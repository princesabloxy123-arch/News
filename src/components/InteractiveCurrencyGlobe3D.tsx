import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Globe,
  RotateCw,
  TrendingUp,
  TrendingDown,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Compass,
  ArrowRight,
  Bell,
  AlertTriangle,
  Lock,
  Award,
  CheckCircle2
} from 'lucide-react';
import { WorldCurrencyItem, WORLD_CURRENCIES_LIST, MARKET_RATES } from '../services/investmentAndCurrencyService';

interface InteractiveCurrencyGlobe3DProps {
  onSelectCurrency?: (currency: WorldCurrencyItem) => void;
  selectedCurrencyCode?: string;
}

export const InteractiveCurrencyGlobe3D: React.FC<InteractiveCurrencyGlobe3DProps> = ({
  onSelectCurrency,
  selectedCurrencyCode = 'USD',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeCurrency, setActiveCurrency] = useState<WorldCurrencyItem>(() => {
    return (
      WORLD_CURRENCIES_LIST.find((c) => c.code === selectedCurrencyCode) ||
      WORLD_CURRENCIES_LIST[1] // Default to USD
    );
  });
  const [isAutoRotating, setIsAutoRotating] = useState(true);

  // Filter: All vs Only Appreciating (Subindo) vs Only Depreciating (Caindo)
  const [trendFilter, setTrendFilter] = useState<'ALL' | 'VALORIZANDO' | 'DESVALORIZANDO'>('ALL');

  // Real-time notification ticker index
  const [notificationIndex, setNotificationIndex] = useState(0);

  // References to Three.js objects
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const globeGroupRef = useRef<THREE.Group | null>(null);
  const pinsGroupRef = useRef<THREE.Group | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const pinMeshesMap = useRef<Map<string, THREE.Mesh>>(new Map());

  // Mouse drag control state
  const isDraggingRef = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });
  const targetRotation = useRef({ x: 0.2, y: 0 });

  // Notifications list cycling through Dollar and world currencies
  const globeAlerts = [
    {
      code: 'USD',
      flag: '🇺🇸',
      title: 'DÓLAR AMERICANO (USD): PROJEÇÃO DE SUBIDA ⬆',
      detail: `R$ ${MARKET_RATES.dolarComercial.toFixed(3)} (+0.42%) • Rompimento da Resistência R1 em R$ 5,48 rumo ao alvo de R$ 5,55 a R$ 5,60!`,
      type: 'UP' as const,
      wallet: 'Nomad Global & Avenue (Seguro SIPC até US$ 500.000)',
    },
    {
      code: 'CHF',
      flag: '🇨🇭',
      title: 'FRANCO SUÍÇO (CHF): VALORIZAÇÃO MÁXIMA ⬆',
      detail: 'R$ 6,32 (+0.28%) • Menor inflação do planeta (1,2%) e cofre mundial protegido de guerras.',
      type: 'UP' as const,
      wallet: 'Wise & Interactive Brokers (Guarda Francos Suíços na Europa)',
    },
    {
      code: 'EUR',
      flag: '🇪🇺',
      title: 'EURO (EUR): LEVE ALTA NO RADAR ⬆',
      detail: 'R$ 5,96 (+0.15%) • Estabilização cambial frente a moedas emergentes.',
      type: 'UP' as const,
      wallet: 'Wise (Conta com IBAN europeu próprio no seu nome)',
    },
    {
      code: 'JPY',
      flag: '🇯🇵',
      title: 'IENE JAPONÊS (JPY): DESVALORIZANDO ⬇',
      detail: 'R$ 0,0361 (-0.45%) • Pressão de carry trade global e taxas do Banco do Japão.',
      type: 'DOWN' as const,
      wallet: 'Interactive Brokers (Proteção com hedge cambial)',
    },
    {
      code: 'ARS',
      flag: '🇦🇷',
      title: 'PESO ARGENTINO (ARS): FORTE DESVALORIZAÇÃO ⬇',
      detail: 'R$ 0,0055 (-0.80%) • Hiperinflação superior a 140% a.a. Evite manter saldo em pesos!',
      type: 'DOWN' as const,
      wallet: 'Nomad / Wise (Proteja seu capital em Dólares com segurança)',
    },
    {
      code: 'GBP',
      flag: '🇬🇧',
      title: 'LIBRA ESTERLINA (GBP): VALORIZANDO ⬆',
      detail: 'R$ 7,12 (+0.31%) • Moeda forte de alta cotação unitária.',
      type: 'UP' as const,
      wallet: 'Wise (Conta britânica com Sort Code oficial)',
    },
  ];

  // Rotate notifications every 4.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setNotificationIndex((prev) => (prev + 1) % globeAlerts.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [globeAlerts.length]);

  // Update active currency if prop changes
  useEffect(() => {
    if (selectedCurrencyCode) {
      const match = WORLD_CURRENCIES_LIST.find((c) => c.code === selectedCurrencyCode);
      if (match) {
        setActiveCurrency(match);
        focusOnCurrency(match);
      }
    }
  }, [selectedCurrencyCode]);

  // Convert lat/lon to spherical coordinate vector
  const latLonToVector3 = (lat: number, lon: number, radius: number): THREE.Vector3 => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    const x = -(radius * Math.sin(phi) * Math.cos(theta));
    const z = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    return new THREE.Vector3(x, y, z);
  };

  const focusOnCurrency = (currency: WorldCurrencyItem) => {
    if (!globeGroupRef.current) return;
    const targetY = -((currency.lon + 180) * (Math.PI / 180)) + Math.PI / 2;
    const targetX = (currency.lat * (Math.PI / 180));
    targetRotation.current.y = targetY;
    targetRotation.current.x = targetX;
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 240;
    cameraRef.current = camera;

    // 3. Renderer with antialias
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x38bdf8, 2.2);
    dirLight1.position.set(150, 100, 120);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xf59e0b, 1.6);
    dirLight2.position.set(-150, -50, -100);
    scene.add(dirLight2);

    // 5. Globe Group
    const globeGroup = new THREE.Group();
    globeGroupRef.current = globeGroup;
    scene.add(globeGroup);

    const globeRadius = 75;

    // A. Dark oceanic inner sphere
    const sphereGeo = new THREE.SphereGeometry(globeRadius, 48, 48);
    const sphereMat = new THREE.MeshPhongMaterial({
      color: 0x050d1a,
      emissive: 0x031326,
      specular: 0x1e3a8a,
      shininess: 25,
      transparent: true,
      opacity: 0.95,
    });
    const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
    globeGroup.add(sphereMesh);

    // B. Glowing Wireframe / Grid Meridians & Parallels
    const wireframeGeo = new THREE.WireframeGeometry(new THREE.SphereGeometry(globeRadius + 0.3, 24, 24));
    const wireframeMat = new THREE.LineBasicMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.22,
    });
    const wireframe = new THREE.LineSegments(wireframeGeo, wireframeMat);
    globeGroup.add(wireframe);

    // C. Glowing Atmosphere Rim
    const atmosGeo = new THREE.SphereGeometry(globeRadius + 4, 32, 32);
    const atmosMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.14,
      side: THREE.BackSide,
    });
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    globeGroup.add(atmosMesh);

    // D. Starfield Background Particles
    const starGeo = new THREE.BufferGeometry();
    const starCount = 350;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      const dist = 180 + Math.random() * 150;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i] = dist * Math.sin(phi) * Math.cos(theta);
      starPositions[i + 1] = dist * Math.sin(phi) * Math.sin(theta);
      starPositions[i + 2] = dist * Math.cos(phi);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 1.5,
      transparent: true,
      opacity: 0.6,
    });
    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);

    // E. 3D Country Pins for World Currencies with Green (Up) vs Red (Down) Colors
    const pinsGroup = new THREE.Group();
    pinsGroupRef.current = pinsGroup;
    globeGroup.add(pinsGroup);
    pinMeshesMap.current.clear();

    const ringMeshes: THREE.Mesh[] = [];

    WORLD_CURRENCIES_LIST.forEach((currency) => {
      // Check filter
      const isUp = currency.change24h >= 0;
      if (trendFilter === 'VALORIZANDO' && !isUp) return;
      if (trendFilter === 'DESVALORIZANDO' && isUp) return;

      const pos = latLonToVector3(currency.lat, currency.lon, globeRadius + 1.2);

      const pinGroup = new THREE.Group();
      pinGroup.position.copy(pos);
      pinGroup.lookAt(0, 0, 0);

      // Color coding: Green/Gold if Rising/Safe, Red/Coral if Dropping
      const isDollar = currency.code === 'USD';
      const isBest = currency.isBestSafeHaven;
      const pinColor = isDollar
        ? 0x22c55e // Bright green for USD rising
        : isBest
        ? 0xfbbf24 // Gold for Swiss Franc
        : isUp
        ? 0x10b981 // Emerald for rising
        : 0xf43f5e; // Rose red for falling

      const beadGeo = new THREE.SphereGeometry(isDollar || isBest ? 2.6 : 1.9, 12, 12);
      const beadMat = new THREE.MeshStandardMaterial({
        color: pinColor,
        emissive: pinColor,
        emissiveIntensity: 0.85,
        roughness: 0.2,
      });
      const beadMesh = new THREE.Mesh(beadGeo, beadMat);
      beadMesh.userData = { currencyCode: currency.code };
      pinGroup.add(beadMesh);

      // Outer pulsating ring
      const ringGeo = new THREE.RingGeometry(isDollar || isBest ? 3.0 : 2.2, isDollar || isBest ? 4.2 : 3.0, 16);
      const ringMat = new THREE.MeshBasicMaterial({
        color: pinColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      pinGroup.add(ringMesh);
      ringMeshes.push(ringMesh);

      pinsGroup.add(pinGroup);
      pinMeshesMap.current.set(currency.code, beadMesh);
    });

    // Initial orientation
    focusOnCurrency(activeCurrency);

    // Raycaster for click detection
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      isDraggingRef.current = true;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      previousMousePosition.current = { x: clientX, y: clientY };
    };

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      if (!isDraggingRef.current || !globeGroupRef.current) return;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      const deltaX = clientX - previousMousePosition.current.x;
      const deltaY = clientY - previousMousePosition.current.y;

      targetRotation.current.y += deltaX * 0.005;
      targetRotation.current.x += deltaY * 0.005;

      // Clamp vertical tilt
      targetRotation.current.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, targetRotation.current.x));

      previousMousePosition.current = { x: clientX, y: clientY };
    };

    const handlePointerUp = (e: MouseEvent | TouchEvent) => {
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
        const clickedMesh = intersects[0].object as THREE.Mesh;
        const code = clickedMesh.userData?.currencyCode;
        if (code) {
          const match = WORLD_CURRENCIES_LIST.find((c) => c.code === code);
          if (match) {
            setActiveCurrency(match);
            focusOnCurrency(match);
            if (onSelectCurrency) onSelectCurrency(match);
          }
        }
      }
    };

    container.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);

    container.addEventListener('touchstart', handlePointerDown, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });
    window.addEventListener('touchend', handlePointerUp);

    // Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      if (globeGroupRef.current) {
        if (isAutoRotating && !isDraggingRef.current) {
          targetRotation.current.y += 0.003;
        }

        globeGroupRef.current.rotation.y += (targetRotation.current.y - globeGroupRef.current.rotation.y) * 0.08;
        globeGroupRef.current.rotation.x += (targetRotation.current.x - globeGroupRef.current.rotation.x) * 0.08;
      }

      // Pulsate rings on country pins
      const pulseScale = 1 + Math.sin(elapsedTime * 4) * 0.15;
      ringMeshes.forEach((ring) => {
        ring.scale.set(pulseScale, pulseScale, 1);
      });

      starPoints.rotation.y -= 0.0005;

      renderer.render(scene, camera);
    };

    animate();

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width: newW, height: newH } = entry.contentRect;
        if (newW > 0 && newH > 0) {
          camera.aspect = newW / newH;
          camera.updateProjectionMatrix();
          renderer.setSize(newW, newH);
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();

      container.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);

      container.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);

      sphereGeo.dispose();
      sphereMat.dispose();
      wireframeGeo.dispose();
      wireframeMat.dispose();
      atmosGeo.dispose();
      atmosMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
    };
  }, [isAutoRotating, trendFilter]);

  const currentAlert = globeAlerts[notificationIndex];
  const isSelectedUp = activeCurrency.change24h >= 0;

  return (
    <div className="relative rounded-3xl overflow-hidden border border-cyan-500/40 bg-gradient-to-b from-neutral-950 via-slate-950 to-black p-4 sm:p-6 shadow-2xl space-y-4">
      
      {/* 1. RADAR / BANNER DE NOTIFICAÇÃO EM TEMPO REAL NO GLOBO (DÓLAR E TODAS AS MOEDAS) */}
      <div
        className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg ${
          currentAlert.type === 'UP'
            ? 'bg-gradient-to-r from-emerald-950/80 via-neutral-900 to-black border-emerald-500/60 text-emerald-200'
            : 'bg-gradient-to-r from-rose-950/80 via-neutral-900 to-black border-rose-500/60 text-rose-200'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-xl shrink-0 shadow-md ${
              currentAlert.type === 'UP' ? 'bg-emerald-500 text-black' : 'bg-rose-500 text-white'
            }`}
          >
            {currentAlert.flag}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-black uppercase flex items-center gap-1.5 text-white">
                <Bell className="w-3.5 h-3.5 text-yellow-400 animate-bounce" />
                {currentAlert.title}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase ${
                  currentAlert.type === 'UP' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                {currentAlert.type === 'UP' ? '▲ VALORIZANDO' : '▼ DESVALORIZANDO'}
              </span>
            </div>
            <p className="text-xs text-neutral-300 font-mono mt-0.5">{currentAlert.detail}</p>
          </div>
        </div>

        {/* Carteira Confiável Indicada para esse Alerta */}
        <div className="px-3 py-1.5 rounded-xl bg-black/60 border border-white/10 text-right shrink-0 w-full sm:w-auto font-mono text-xs">
          <span className="text-[10px] text-cyan-300 block font-bold flex items-center justify-end gap-1">
            <ShieldCheck className="w-3 h-3 text-cyan-400" />
            Carteira Segura Indicada:
          </span>
          <span className="text-white font-bold text-[11px] block">{currentAlert.wallet}</span>
        </div>
      </div>

      {/* Top Header do Globo e Filtros */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 flex items-center justify-center font-black">
            <Globe className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-black text-white">
                Globo 3D: Notificação de Valorização & Carteiras Confiáveis
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold border border-cyan-500/30">
                INTERATIVO 360°
              </span>
            </div>
            <p className="text-[11px] text-neutral-400">
              Pontos verdes = Moedas subindo/valorizando • Pontos vermelhos = Moedas em queda
            </p>
          </div>
        </div>

        {/* Filtros de Tendência (Valorizando vs Desvalorizando) */}
        <div className="flex items-center gap-1.5 flex-wrap self-end sm:self-auto text-xs font-mono">
          <button
            type="button"
            onClick={() => setTrendFilter('ALL')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
              trendFilter === 'ALL'
                ? 'bg-cyan-500 text-black'
                : 'bg-neutral-900 text-neutral-400 hover:text-white'
            }`}
          >
            Todas
          </button>
          <button
            type="button"
            onClick={() => setTrendFilter('VALORIZANDO')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
              trendFilter === 'VALORIZANDO'
                ? 'bg-emerald-500 text-black font-black'
                : 'bg-neutral-900 text-emerald-400 hover:text-white'
            }`}
          >
            ▲ Valorizando
          </button>
          <button
            type="button"
            onClick={() => setTrendFilter('DESVALORIZANDO')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
              trendFilter === 'DESVALORIZANDO'
                ? 'bg-rose-500 text-white font-black'
                : 'bg-neutral-900 text-rose-400 hover:text-white'
            }`}
          >
            ▼ Desvalorizando
          </button>
          <button
            type="button"
            onClick={() => setIsAutoRotating(!isAutoRotating)}
            className={`p-1.5 rounded-lg border transition-all ${
              isAutoRotating ? 'bg-cyan-950 text-cyan-300 border-cyan-500/40' : 'bg-neutral-900 text-neutral-400 border-neutral-700'
            }`}
            title="Auto-giro"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isAutoRotating ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Grid: Canvas 3D + Card Lateral da Moeda Selecionada */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        
        {/* Container Three.js 3D - Limpo apenas com o Globo rodando do meio para o esquerdo sem flutuantes sobrepostos */}
        <div className="lg:col-span-7 relative h-80 sm:h-[420px] rounded-2xl overflow-hidden bg-black/60 border border-cyan-500/20 flex items-center justify-center">
          <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        </div>

        {/* Card Lateral de Detalhes da Moeda e Carteiras Confiáveis */}
        <div className="lg:col-span-5 space-y-3">
          <div
            className={`p-4 rounded-2xl border transition-all ${
              activeCurrency.code === 'USD'
                ? 'bg-gradient-to-br from-emerald-950/60 to-neutral-950 border-emerald-500 shadow-xl shadow-emerald-950/30'
                : activeCurrency.isBestSafeHaven
                ? 'bg-gradient-to-br from-yellow-950/60 to-neutral-950 border-yellow-500/70 shadow-lg shadow-yellow-950/30'
                : 'bg-neutral-950/90 border-cyan-500/40 shadow-xl'
            }`}
          >
            {/* Topo do Card da Moeda */}
            <div className="flex items-start justify-between gap-3 mb-2 pb-2 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <span className="text-3xl shrink-0">{activeCurrency.flag}</span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-black text-white text-base">{activeCurrency.code}</span>
                    <span className="text-xs text-neutral-400 font-mono">({activeCurrency.name})</span>
                  </div>
                  <span className="text-xs text-cyan-300 font-medium">{activeCurrency.country}</span>
                </div>
              </div>

              <div className="text-right font-mono">
                <span className="text-[10px] text-neutral-400 block">COTAÇÃO EM REAIS</span>
                <span className="text-lg font-black text-white">
                  R$ {activeCurrency.priceInBrl.toLocaleString('pt-BR', { minimumFractionDigits: activeCurrency.priceInBrl < 0.01 ? 4 : 2 })}
                </span>
                <span
                  className={`text-[10px] font-bold block ${
                    isSelectedUp ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {isSelectedUp ? '▲ VAI SUBIR (+)' : '▼ VAI CAIR (-)'} {Math.abs(activeCurrency.change24h)}%
                </span>
              </div>
            </div>

            {/* SEÇÃO PRINCIPAL PEDIDA: CARTEIRAS DE SEGURANÇA CONFIÁVEL PARA INVESTIR */}
            <div className="p-3.5 rounded-xl bg-black/80 border border-cyan-500/40 space-y-2 my-2 font-mono">
              <div className="flex items-center justify-between text-xs font-bold text-cyan-300">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  CARTEIRAS CONFIÁVEIS PARA INVESTIR COM SEGURANÇA:
                </span>
              </div>

              {/* Badges das Carteiras Confiáveis */}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {activeCurrency.accessibleWallets.map((w, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-lg bg-cyan-950/80 text-cyan-200 border border-cyan-400/30 text-[10px] font-bold flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    {w}
                  </span>
                ))}
              </div>

              {/* Selo de Proteção e Recomendação Prática */}
              <div className="pt-1.5 border-t border-white/5 space-y-1 text-[11px]">
                <div className="flex items-center gap-1 text-emerald-400 font-bold">
                  <Lock className="w-3 h-3" />
                  <span>Proteção Regulamentada: SIPC até US$ 500k / FGC R$ 250k</span>
                </div>
                <p className="text-neutral-200 leading-snug">
                  {activeCurrency.walletRecommendation}
                </p>
              </div>
            </div>

            {/* Atalhos Rápidos para Focar Moedas no Globo */}
            <div className="pt-1">
              <span className="text-[10px] font-mono text-neutral-400 uppercase font-bold block mb-1">
                Clique para Focar Moeda no Globo:
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {['USD', 'CHF', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'SGD', 'AED', 'BRL'].map((cCode) => {
                  const item = WORLD_CURRENCIES_LIST.find((c) => c.code === cCode);
                  if (!item) return null;
                  const isCur = activeCurrency.code === cCode;
                  const isUp = item.change24h >= 0;

                  return (
                    <button
                      key={cCode}
                      onClick={() => {
                        setActiveCurrency(item);
                        focusOnCurrency(item);
                        if (onSelectCurrency) onSelectCurrency(item);
                      }}
                      className={`px-2 py-1 rounded-lg text-xs font-mono font-bold shrink-0 transition-all flex items-center gap-1 ${
                        isCur
                          ? 'bg-cyan-500 text-black shadow-md'
                          : 'bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-800'
                      }`}
                    >
                      <span>{item.flag}</span>
                      <span>{cCode}</span>
                      <span className={`text-[9px] ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {isUp ? '▲' : '▼'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
