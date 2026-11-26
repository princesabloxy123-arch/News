import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import {
  DispatchTargetNode,
  DEFAULT_ORIGIN,
} from '../services/liveDispatchTrackerService';
import {
  Compass,
  Radio,
  Eye,
  EyeOff,
  Globe,
  MapPin,
  Mail,
  MessageSquare,
  ShieldCheck,
  Zap,
  SlidersHorizontal,
  ChevronRight,
  TrendingUp
} from 'lucide-react';

interface LiveDispatchTerminalGlobe3DProps {
  targets: DispatchTargetNode[];
  progressPercent: number;
}

// Procedural high-tech World Map Canvas Texture
function createWorldMapCanvasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  // Deep cyber ocean background
  ctx.fillStyle = '#020814';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Delicate longitude & latitude cyber grid
  ctx.strokeStyle = 'rgba(2, 132, 199, 0.2)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= canvas.width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Draw stylized continent shapes (approx equirectangular coordinates)
  ctx.fillStyle = 'rgba(14, 116, 144, 0.45)';
  ctx.strokeStyle = 'rgba(6, 182, 212, 0.7)';
  ctx.lineWidth = 1.5;

  const drawPolygon = (pts: [number, number][], highlight = false) => {
    ctx.beginPath();
    pts.forEach(([x, y], idx) => {
      const px = (x / 360) * canvas.width;
      const py = ((180 - y) / 180) * canvas.height;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    if (highlight) {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.55)'; // Highlight South America / Brazil
      ctx.strokeStyle = '#34d399';
    } else {
      ctx.fillStyle = 'rgba(8, 47, 73, 0.65)';
      ctx.strokeStyle = 'rgba(14, 165, 233, 0.6)';
    }
    ctx.fill();
    ctx.stroke();
  };

  // 1. South America (Brazil highlighted)
  drawPolygon([
    [280, 100], [315, 95], [325, 80], [310, 35], [295, 25], [285, 55], [275, 75], [280, 100]
  ], true);

  // 2. North America
  drawPolygon([
    [190, 160], [240, 165], [300, 150], [285, 120], [260, 105], [245, 95], [235, 110], [205, 120], [190, 140]
  ]);

  // 3. Europe
  drawPolygon([
    [350, 160], [390, 165], [405, 150], [400, 130], [365, 130], [350, 145]
  ]);

  // 4. Africa
  drawPolygon([
    [345, 125], [390, 120], [410, 95], [395, 55], [380, 50], [360, 80], [345, 105]
  ]);

  // 5. Asia
  drawPolygon([
    [405, 165], [470, 165], [500, 140], [480, 105], [440, 100], [420, 125], [405, 150]
  ]);

  // 6. Australia
  drawPolygon([
    [470, 75], [510, 70], [515, 50], [480, 45], [465, 60]
  ]);

  // Glowing micro-dots for cyber aesthetic
  ctx.fillStyle = '#38bdf8';
  for (let i = 0; i < 180; i++) {
    const rx = Math.random() * canvas.width;
    const ry = Math.random() * canvas.height;
    ctx.fillRect(rx, ry, 1.5, 1.5);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

export const LiveDispatchTerminalGlobe3D: React.FC<LiveDispatchTerminalGlobe3DProps> = ({
  targets,
  progressPercent,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const globeGroupRef = useRef<THREE.Group | null>(null);
  const trajectoriesGroupRef = useRef<THREE.Group | null>(null);
  const targetMeshesRef = useRef<Map<string, THREE.Mesh>>(new Map());

  // Toggle States (Ativado / Desabilitado requested by user)
  const [showFlags, setShowFlags] = useState(true);
  const [showIps, setShowIps] = useState(true);
  const [showMunicipalities, setShowMunicipalities] = useState(true);
  const [showInboxZap, setShowInboxZap] = useState(true);
  const [showPulses, setShowPulses] = useState(true);
  const [showWorldMap, setShowWorldMap] = useState(true);

  // Active tracked node for Country Tracker HUD
  const [trackedIndex, setTrackedIndex] = useState(0);

  // 2D Screen projection coordinates for overlay cards
  const [projectedNodes, setProjectedNodes] = useState<
    Array<{
      target: DispatchTargetNode;
      x: number;
      y: number;
      isVisible: boolean;
    }>
  >([]);

  // Drag rotation
  const isDraggingRef = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });
  const targetRotation = useRef({ x: 0.15, y: -Math.PI / 3 });

  // Rotate active tracked country every 3.5 seconds
  useEffect(() => {
    if (targets.length === 0) return;
    const timer = setInterval(() => {
      setTrackedIndex((prev) => (prev + 1) % targets.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [targets.length]);

  // Convert Lat/Lon to 3D Cartesian coordinates on sphere
  const latLonToVector3 = (lat: number, lon: number, radius: number): THREE.Vector3 => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    const x = -(radius * Math.sin(phi) * Math.cos(theta));
    const z = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    return new THREE.Vector3(x, y, z);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 380;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 240;
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x06b6d4, 2.2); // Cyan light
    dirLight1.position.set(120, 90, 110);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x10b981, 1.6); // Emerald light
    dirLight2.position.set(-120, -50, -90);
    scene.add(dirLight2);

    // 5. Globe Group
    const globeGroup = new THREE.Group();
    globeGroupRef.current = globeGroup;
    scene.add(globeGroup);

    const R = 70; // Globe Radius

    // A. World Map Textured Sphere (Map no Globo)
    const worldMapTexture = createWorldMapCanvasTexture();
    const sphereGeo = new THREE.SphereGeometry(R, 48, 48);
    const sphereMat = new THREE.MeshPhongMaterial({
      map: showWorldMap ? worldMapTexture : null,
      color: 0x030a16,
      emissive: 0x021124,
      specular: 0x0e7490,
      shininess: 35,
      transparent: true,
      opacity: 0.96,
    });
    const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
    globeGroup.add(sphereMesh);

    // B. Wireframe grid lines
    const wireframeGeo = new THREE.WireframeGeometry(new THREE.SphereGeometry(R + 0.3, 24, 24));
    const wireframeMat = new THREE.LineBasicMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.22,
    });
    const wireframe = new THREE.LineSegments(wireframeGeo, wireframeMat);
    globeGroup.add(wireframe);

    // C. Glowing atmosphere rim
    const atmosGeo = new THREE.SphereGeometry(R + 4, 32, 32);
    const atmosMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.14,
      side: THREE.BackSide,
    });
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    globeGroup.add(atmosMesh);

    // D. Origin Beacon (Brazil / Macapá-AP)
    const originPos = latLonToVector3(DEFAULT_ORIGIN.coords.lat, DEFAULT_ORIGIN.coords.lon, R);
    const originPinGeo = new THREE.SphereGeometry(2.6, 16, 16);
    const originPinMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    const originPin = new THREE.Mesh(originPinGeo, originPinMat);
    originPin.position.copy(originPos);
    globeGroup.add(originPin);

    // Pulsing beacon ring around origin
    const ringGeo = new THREE.RingGeometry(3.5, 5.0, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.copy(originPos.clone().multiplyScalar(1.02));
    ringMesh.lookAt(new THREE.Vector3(0, 0, 0));
    globeGroup.add(ringMesh);

    // E. Group for Trajectory Arcs and moving signal pulses
    const trajectoriesGroup = new THREE.Group();
    trajectoriesGroupRef.current = trajectoriesGroup;
    globeGroup.add(trajectoriesGroup);

    const animatedPointsGroup = new THREE.Group();
    globeGroup.add(animatedPointsGroup);

    // Build curved arcs (Google Maps flight lines style)
    const curves: { curve: THREE.QuadraticBezierCurve3; color: string }[] = [];
    const nodeMeshesMap = new Map<string, THREE.Mesh>();

    targets.forEach((target) => {
      const targetPos = latLonToVector3(target.lat, target.lon, R);

      // Target Pin Marker on Globe
      const targetPinGeo = new THREE.SphereGeometry(2.0, 14, 14);
      const targetPinMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(target.colorHex || '#38bdf8'),
      });
      const targetPin = new THREE.Mesh(targetPinGeo, targetPinMat);
      targetPin.position.copy(targetPos);
      globeGroup.add(targetPin);
      nodeMeshesMap.set(target.id, targetPin);

      // Arc calculation
      const midVector = new THREE.Vector3()
        .addVectors(originPos, targetPos)
        .multiplyScalar(0.5);

      const distance = originPos.distanceTo(targetPos);
      const arcHeight = Math.max(18, distance * 0.3);
      midVector.normalize().multiplyScalar(R + arcHeight);

      const curve = new THREE.QuadraticBezierCurve3(originPos, midVector, targetPos);
      curves.push({ curve, color: target.colorHex });

      if (showPulses) {
        // Line arc geometry
        const points = curve.getPoints(50);
        const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
        const lineMat = new THREE.LineBasicMaterial({
          color: new THREE.Color(target.colorHex || '#06b6d4'),
          transparent: true,
          opacity: 0.6,
        });
        const line = new THREE.Line(lineGeo, lineMat);
        trajectoriesGroup.add(line);
      }
    });
    targetMeshesRef.current = nodeMeshesMap;

    // Animated light pulses travelling along trajectories
    interface PulseData {
      mesh: THREE.Mesh;
      curve: THREE.QuadraticBezierCurve3;
      t: number;
      speed: number;
    }
    const pulses: PulseData[] = [];

    if (showPulses) {
      curves.forEach(({ curve, color }) => {
        for (let i = 0; i < 3; i++) {
          const pulseGeo = new THREE.SphereGeometry(1.6, 8, 8);
          const pulseMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(color),
            transparent: true,
            opacity: 0.95,
          });
          const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
          animatedPointsGroup.add(pulseMesh);

          pulses.push({
            mesh: pulseMesh,
            curve,
            t: (i * 0.33) % 1,
            speed: 0.007 + Math.random() * 0.004,
          });
        }
      });
    }

    // Drag Interaction handlers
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

    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    container.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);

    container.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('touchend', onPointerUp);

    // Animation loop & 2D Screen projection for Country/IP/Zap badges
    let animationId: number;
    let ringScale = 1;
    let ringDirection = 1;
    const tempVec = new THREE.Vector3();
    const cameraDir = new THREE.Vector3();

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      if (!isDraggingRef.current) {
        targetRotation.current.y += 0.0028;
      }

      if (globeGroupRef.current) {
        globeGroupRef.current.rotation.y += (targetRotation.current.y - globeGroupRef.current.rotation.y) * 0.08;
        globeGroupRef.current.rotation.x += (targetRotation.current.x - globeGroupRef.current.rotation.x) * 0.08;
      }

      // Animate pulsing origin ring
      ringScale += 0.012 * ringDirection;
      if (ringScale > 1.35) ringDirection = -1;
      if (ringScale < 0.9) ringDirection = 1;
      ringMesh.scale.set(ringScale, ringScale, ringScale);

      // Animate light pulses
      pulses.forEach((p) => {
        p.t += p.speed;
        if (p.t > 1) p.t = 0;
        const pt = p.curve.getPoint(p.t);
        p.mesh.position.copy(pt);
      });

      // Project 3D nodes to 2D screen positions for floating country/IP/Zap cards
      if (cameraRef.current && containerRef.current) {
        const curW = containerRef.current.clientWidth || 500;
        const curH = containerRef.current.clientHeight || 380;
        cameraRef.current.getWorldDirection(cameraDir);

        const projections: Array<{
          target: DispatchTargetNode;
          x: number;
          y: number;
          isVisible: boolean;
        }> = [];

        targets.forEach((tgt) => {
          const mesh = nodeMeshesMap.get(tgt.id);
          if (mesh) {
            mesh.getWorldPosition(tempVec);
            const dot = tempVec.clone().normalize().dot(cameraRef.current!.position.clone().normalize());

            // Facing front towards camera
            const isVisible = dot > 0.08;

            tempVec.project(cameraRef.current!);
            const screenX = (tempVec.x * 0.5 + 0.5) * curW;
            const screenY = (-(tempVec.y * 0.5) + 0.5) * curH;

            projections.push({
              target: tgt,
              x: screenX,
              y: screenY,
              isVisible,
            });
          }
        });
        setProjectedNodes(projections);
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
      worldMapTexture.dispose();
      wireframeGeo.dispose();
      wireframeMat.dispose();
      atmosGeo.dispose();
      atmosMat.dispose();
      originPinGeo.dispose();
      originPinMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
    };
  }, [targets, showWorldMap, showPulses]);

  const currentTracked = targets[trackedIndex] || targets[0];

  return (
    <div className="relative w-full h-full min-h-[340px] sm:min-h-[420px] flex items-center justify-center overflow-hidden rounded-2xl bg-black/75 border border-cyan-500/30 shadow-2xl">
      
      {/* Canvas Three.js do Globo */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* 1. BARRA DE FERRAMENTAS: OPÇÕES DE ATIVADO E DESABILITADO (SOLICITADO PELO USUÁRIO) */}
      <div className="absolute top-2 right-2 z-20 flex items-center gap-1.5 flex-wrap max-w-[280px] sm:max-w-none justify-end">
        
        {/* Toggle Bandeiras dos Países */}
        <button
          type="button"
          onClick={() => setShowFlags(!showFlags)}
          className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all ${
            showFlags
              ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/30'
              : 'bg-black/80 text-neutral-400 border border-white/10 hover:text-white'
          }`}
          title="Ativar/Desabilitar Bandeiras dos Países no Globo"
        >
          <span>🏳️ Bandeiras</span>
          <span className="text-[9px] font-black">{showFlags ? 'ON' : 'OFF'}</span>
        </button>

        {/* Toggle IPs e Portas */}
        <button
          type="button"
          onClick={() => setShowIps(!showIps)}
          className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all ${
            showIps
              ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/30'
              : 'bg-black/80 text-neutral-400 border border-white/10 hover:text-white'
          }`}
          title="Ativar/Desabilitar Endereços IP no Globo"
        >
          <span>🌐 IPs</span>
          <span className="text-[9px] font-black">{showIps ? 'ON' : 'OFF'}</span>
        </button>

        {/* Toggle Estados e Municípios */}
        <button
          type="button"
          onClick={() => setShowMunicipalities(!showMunicipalities)}
          className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all ${
            showMunicipalities
              ? 'bg-amber-500 text-black shadow-md shadow-amber-500/30'
              : 'bg-black/80 text-neutral-400 border border-white/10 hover:text-white'
          }`}
          title="Ativar/Desabilitar Estados e Municípios no Globo"
        >
          <span>📍 Municípios</span>
          <span className="text-[9px] font-black">{showMunicipalities ? 'ON' : 'OFF'}</span>
        </button>

        {/* Toggle Contadores Inbox & Zap */}
        <button
          type="button"
          onClick={() => setShowInboxZap(!showInboxZap)}
          className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all ${
            showInboxZap
              ? 'bg-purple-500 text-white shadow-md shadow-purple-500/30'
              : 'bg-black/80 text-neutral-400 border border-white/10 hover:text-white'
          }`}
          title="Ativar/Desabilitar Números de Inbox e Zap no Globo"
        >
          <span>💬 Inbox/Zap</span>
          <span className="text-[9px] font-black">{showInboxZap ? 'ON' : 'OFF'}</span>
        </button>

        {/* Toggle Linhas de Pulso */}
        <button
          type="button"
          onClick={() => setShowPulses(!showPulses)}
          className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all ${
            showPulses
              ? 'bg-sky-500 text-black shadow-md shadow-sky-500/30'
              : 'bg-black/80 text-neutral-400 border border-white/10 hover:text-white'
          }`}
          title="Ativar/Desabilitar Linhas de Pulso 3D"
        >
          <span>⚡ Pulsos</span>
          <span className="text-[9px] font-black">{showPulses ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      {/* 2. RASTREADOR DE PAÍS & ROTA EM TEMPO REAL NO TOPO ESQUERDO DO GLOBO */}
      <div className="absolute top-2 left-2 z-20 max-w-[270px] sm:max-w-xs bg-black/85 backdrop-blur-md p-2.5 rounded-2xl border border-cyan-500/40 text-xs font-mono space-y-1 shadow-xl">
        <div className="flex items-center justify-between text-[10px] font-black uppercase text-cyan-300">
          <span className="flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            RASTREADOR DE PAÍS & ROTA
          </span>
          <span className="px-1.5 py-0.2 rounded bg-emerald-500 text-black font-black text-[9px]">
            ● AO VIVO
          </span>
        </div>

        {/* Rota Ativa: Origem ➔ Destino */}
        <div className="p-1.5 rounded-xl bg-neutral-950/80 border border-white/5 space-y-0.5 text-[11px]">
          <div className="flex items-center justify-between text-neutral-300">
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <span>🇧🇷</span>
              <span>Macapá (AP), Brasil</span>
            </span>
            <span className="text-[9px] text-neutral-400">{DEFAULT_ORIGIN.ip}</span>
          </div>

          <div className="flex items-center justify-center text-cyan-400 text-[10px] py-0.5">
            <span>▼ ENVIANDO PULSO DE SINAL TCP/IP ▼</span>
          </div>

          {currentTracked && (
            <div className="flex items-center justify-between text-white font-bold bg-cyan-950/40 p-1 rounded-lg border border-cyan-500/30">
              <span className="flex items-center gap-1">
                <span>{currentTracked.flag}</span>
                <span className="truncate max-w-[130px]">
                  {currentTracked.country} • {currentTracked.municipality}
                </span>
              </span>
              <span className="text-yellow-400 text-[10px]">{currentTracked.ip}</span>
            </div>
          )}
        </div>

        {/* Contadores Globais de Inbox & Zap */}
        {showInboxZap && currentTracked && (
          <div className="grid grid-cols-2 gap-1 text-[10px] pt-0.5">
            <div className="px-1.5 py-0.5 rounded bg-blue-950/60 border border-blue-500/30 text-blue-300 flex items-center gap-1">
              <Mail className="w-3 h-3 text-blue-400" />
              <span>{currentTracked.inboxCount.toLocaleString('pt-BR')} Inbox</span>
            </div>
            <div className="px-1.5 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 flex items-center gap-1">
              <MessageSquare className="w-3 h-3 text-emerald-400" />
              <span>{currentTracked.zapCount.toLocaleString('pt-BR')} Zap</span>
            </div>
          </div>
        )}
      </div>

      {/* 3. TAGS & BEACONS FLUTUANTES NO GLOBO 3D (PROJETADOS DIRETAMENTE NAS COORDENADAS DOS PAÍSES) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
        {projectedNodes.map(({ target, x, y, isVisible }) => {
          if (!isVisible) return null;

          // Hide if off canvas
          if (x < -20 || x > 1500 || y < -20 || y > 1500) return null;

          return (
            <div
              key={target.id}
              className="absolute -translate-x-1/2 -translate-y-full transition-transform duration-75"
              style={{
                left: `${x}px`,
                top: `${y - 10}px`,
              }}
            >
              <div className="bg-black/90 backdrop-blur-md rounded-xl p-1.5 border border-cyan-500/60 shadow-xl shadow-cyan-950/80 font-mono text-[9px] space-y-0.5 min-w-[125px] sm:min-w-[145px] animate-in fade-in zoom-in-95">
                
                {/* Bandeira + País + Município */}
                <div className="flex items-center justify-between gap-1 pb-0.5 border-b border-white/10">
                  <div className="flex items-center gap-1">
                    {showFlags && <span className="text-xs">{target.flag}</span>}
                    <strong className="text-white text-[10px] truncate max-w-[85px]">
                      {showMunicipalities ? target.municipality : target.country}
                    </strong>
                  </div>
                  <span className="text-emerald-400 font-bold text-[8px]">{target.latencyMs}ms</span>
                </div>

                {/* Endereço IP & Porta */}
                {showIps && (
                  <div className="text-cyan-300 font-bold text-[8.5px] truncate flex items-center gap-0.5">
                    <span className="text-neutral-500">IP:</span>
                    <span>{target.ip}:{target.port}</span>
                  </div>
                )}

                {/* Estado & País detalhados se ativado */}
                {showMunicipalities && (
                  <div className="text-neutral-400 text-[8px] truncate">
                    {target.state}, {target.country}
                  </div>
                )}

                {/* Números de Inbox & Zap */}
                {showInboxZap && (
                  <div className="flex items-center justify-between text-[8px] pt-0.5 text-neutral-300 font-bold border-t border-white/5">
                    <span className="text-blue-300 flex items-center gap-0.5">
                      <Mail className="w-2.5 h-2.5 text-blue-400" />
                      {target.inboxCount.toLocaleString('pt-BR')}
                    </span>
                    <span className="text-emerald-300 flex items-center gap-0.5">
                      <MessageSquare className="w-2.5 h-2.5 text-emerald-400" />
                      {target.zapCount.toLocaleString('pt-BR')}
                    </span>
                  </div>
                )}
              </div>

              {/* Ponteiro para a coordenada no globo */}
              <div className="w-1.5 h-1.5 bg-cyan-400 rotate-45 mx-auto -mt-1 shadow-md" />
            </div>
          );
        })}
      </div>

      {/* 4. RODAPÉ COM INDICADOR DE PULSO E RASTREIO */}
      <div className="absolute bottom-2 left-2 z-20 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-xl border border-white/10 text-[10px] font-mono text-neutral-300 flex items-center gap-2 pointer-events-none">
        <Compass className="w-3.5 h-3.5 text-cyan-400" />
        <span>Gire o Globo 360° • Bandeiras, IPs e Municípios Ativos</span>
      </div>

      <div className="absolute bottom-2 right-2 z-20 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-xl border border-emerald-500/40 text-[10px] font-mono text-emerald-300 flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        <span>DISPARO: {progressPercent}% CONCLUÍDO</span>
      </div>
    </div>
  );
};
