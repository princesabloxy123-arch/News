import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Sparkles, Maximize2, Minimize2, Volume2, Bot, Globe2, Cpu, Heart, Shield } from 'lucide-react';
import robotHumanoidImg from '../assets/images/jhon_perck_humanoid.jpg';

interface JhonPerck3DViewerProps {
  isSpeaking?: boolean;
  isListening?: boolean;
  isSearching?: boolean;
  searchQuery?: string;
  userEmotion?: string;
  robotEmotion?: string;
  size?: 'small' | 'medium' | 'large';
  onTapRobot?: () => void;
  className?: string;
}

export const JhonPerck3DViewer: React.FC<JhonPerck3DViewerProps> = ({
  isSpeaking = false,
  isListening = false,
  isSearching = false,
  searchQuery = '',
  userEmotion = 'Confiante / Soberano 👑',
  robotEmotion = 'Leal e Atento ao Meu Senhor 🛡️',
  size = 'medium',
  onTapRobot,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  // References for animation loop
  const speakingRef = useRef(isSpeaking);
  speakingRef.current = isSpeaking;

  const listeningRef = useRef(isListening);
  listeningRef.current = isListening;

  const searchingRef = useRef(isSearching);
  searchingRef.current = isSearching;

  const mousePosRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Dimensions
    const width = container.clientWidth || 360;
    const height = container.clientHeight || 280;

    let renderer: THREE.WebGLRenderer | null = null;
    let animationFrameId: number | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let handleMouseMove: ((event: MouseEvent) => void) | null = null;

    try {
      // Test WebGL availability before constructing renderer
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
      if (!gl) {
        setWebglFailed(true);
        return;
      }

      // 1. Scene, Camera, Renderer
      const scene = new THREE.Scene();

      // Camera set wide enough to clearly see Left Robot and Right Brain
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.set(0, 0.65, 3.8);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'default',
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      if (THREE.SRGBColorSpace) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
      }
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      container.appendChild(renderer.domElement);

      // 2. Lighting Rig
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
      scene.add(ambientLight);

      // Left Key Light (Cyan / Tech) on Robot
      const leftLight = new THREE.DirectionalLight(0x06b6d4, 2.8);
      leftLight.position.set(-3, 3, 3);
      scene.add(leftLight);

      // Right Fill Light (Warm Amber / Gold on Brain & 4D World)
      const rightLight = new THREE.DirectionalLight(0xf59e0b, 2.6);
      rightLight.position.set(3, 3, 3);
      scene.add(rightLight);

      // Rim Light (Emerald Backlight)
      const rimLight = new THREE.PointLight(0x10b981, 3.5, 12);
      rimLight.position.set(0, 2, -2);
      scene.add(rimLight);

      // Floating data dust particles
      const particleCount = 55;
      const particleGeometry = new THREE.BufferGeometry();
      const particlePositions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount * 3; i += 3) {
        particlePositions[i] = (Math.random() - 0.5) * 5;
        particlePositions[i + 1] = (Math.random() - 0.5) * 4;
        particlePositions[i + 2] = (Math.random() - 0.5) * 4;
      }
      particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
      const particleMaterial = new THREE.PointsMaterial({
        color: 0x38bdf8,
        size: 0.035,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
      });
      const particles = new THREE.Points(particleGeometry, particleMaterial);
      scene.add(particles);

      // --- Holographic Materials Library ---
      const armorDarkMaterial = new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x0284c7,
        emissiveIntensity: 0.95,
        transparent: true,
        opacity: 0.76,
        roughness: 0.15,
        metalness: 0.85,
      });

      const armorChromeMaterial = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0369a1,
        emissiveIntensity: 1.25,
        transparent: true,
        opacity: 0.82,
        roughness: 0.1,
        metalness: 0.95,
      });

      const goldTrimMaterial = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 1.35,
        transparent: true,
        opacity: 0.88,
        roughness: 0.2,
      });

      const eyeGlowMaterial = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x10b981,
        emissiveIntensity: 2.8,
        roughness: 0.1,
      });

      const coreGlowMaterial = new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x06b6d4,
        emissiveIntensity: 3.2,
        roughness: 0.1,
      });

      const mouthBarMaterial = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x10b981,
        emissiveIntensity: 2.2,
      });

      // ========================================================
      // 🤖 1. ROBÔ HUMANOIDE 3D NO LADO ESQUERDO DA TELA
      // ========================================================
      const robotGroup = new THREE.Group();
      // Explicitly placed on the LEFT side of the screen
      robotGroup.position.set(-0.65, 0, 0);
      scene.add(robotGroup);

      // --- TORSO / CHEST ---
      const torsoGroup = new THREE.Group();
      robotGroup.add(torsoGroup);

      // Main chest plate
      const chestGeo = new THREE.CylinderGeometry(0.36, 0.26, 0.62, 8);
      const chestMesh = new THREE.Mesh(chestGeo, armorDarkMaterial);
      chestMesh.position.y = 0.2;
      torsoGroup.add(chestMesh);

      // Chest golden trim plates
      const chestPlateGeo = new THREE.BoxGeometry(0.48, 0.32, 0.3);
      const chestPlateMesh = new THREE.Mesh(chestPlateGeo, armorChromeMaterial);
      chestPlateMesh.position.set(0, 0.24, 0.05);
      torsoGroup.add(chestPlateMesh);

      // Arc Reactor / Core in center of chest
      const coreRimGeo = new THREE.TorusGeometry(0.11, 0.022, 16, 32);
      const coreRimMesh = new THREE.Mesh(coreRimGeo, goldTrimMaterial);
      coreRimMesh.position.set(0, 0.26, 0.2);
      torsoGroup.add(coreRimMesh);

      const coreCenterGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.04, 32);
      coreCenterGeo.rotateX(Math.PI / 2);
      const coreCenterMesh = new THREE.Mesh(coreCenterGeo, coreGlowMaterial);
      coreCenterMesh.position.set(0, 0.26, 0.19);
      torsoGroup.add(coreCenterMesh);

      // --- SHOULDERS & ARMS ---
      const leftShoulderGeo = new THREE.SphereGeometry(0.13, 16, 16);
      const leftShoulder = new THREE.Mesh(leftShoulderGeo, goldTrimMaterial);
      leftShoulder.position.set(-0.44, 0.36, 0);
      torsoGroup.add(leftShoulder);

      const rightShoulder = new THREE.Mesh(leftShoulderGeo, goldTrimMaterial);
      rightShoulder.position.set(0.44, 0.36, 0);
      torsoGroup.add(rightShoulder);

      // Shoulder pivot groups for active 3D arm motion
      const rightArmGroup = new THREE.Group();
      rightArmGroup.position.set(0.44, 0.32, 0);
      torsoGroup.add(rightArmGroup);

      const leftArmGroup = new THREE.Group();
      leftArmGroup.position.set(-0.44, 0.32, 0);
      torsoGroup.add(leftArmGroup);

      // Upper arms attached to pivots
      const upperArmGeo = new THREE.CylinderGeometry(0.075, 0.065, 0.32, 12);
      const rightArm = new THREE.Mesh(upperArmGeo, armorChromeMaterial);
      rightArm.position.set(0, -0.16, 0.05);
      rightArmGroup.add(rightArm);

      const leftArm = new THREE.Mesh(upperArmGeo, armorChromeMaterial);
      leftArm.position.set(0, -0.16, 0.05);
      leftArmGroup.add(leftArm);

      // Forearms & Hands
      const forearmGeo = new THREE.CylinderGeometry(0.06, 0.05, 0.28, 12);
      const rightForearm = new THREE.Mesh(forearmGeo, armorDarkMaterial);
      rightForearm.position.set(0, -0.34, 0.12);
      rightArmGroup.add(rightForearm);

      const leftForearm = new THREE.Mesh(forearmGeo, armorDarkMaterial);
      leftForearm.position.set(0, -0.34, 0.12);
      leftArmGroup.add(leftForearm);

      const handGeo = new THREE.SphereGeometry(0.055, 12, 12);
      const rightHand = new THREE.Mesh(handGeo, goldTrimMaterial);
      rightHand.position.set(0, -0.48, 0.12);
      rightArmGroup.add(rightHand);

      const leftHand = new THREE.Mesh(handGeo, goldTrimMaterial);
      leftHand.position.set(0, -0.48, 0.12);
      leftArmGroup.add(leftHand);

      // --- NECK ---
      const neckGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.15, 16);
      const neckMesh = new THREE.Mesh(neckGeo, armorChromeMaterial);
      neckMesh.position.y = 0.56;
      robotGroup.add(neckMesh);

      // --- HEAD GROUP ---
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 0.82, 0);
      robotGroup.add(headGroup);

      // Main cranium
      const headGeo = new THREE.BoxGeometry(0.46, 0.42, 0.4);
      const headMesh = new THREE.Mesh(headGeo, armorDarkMaterial);
      headGroup.add(headMesh);

      // Crown / gold band
      const crownGeo = new THREE.BoxGeometry(0.48, 0.08, 0.42);
      const crownMesh = new THREE.Mesh(crownGeo, goldTrimMaterial);
      crownMesh.position.set(0, 0.15, 0.01);
      headGroup.add(crownMesh);

      // Visor Shield / Face screen
      const visorGeo = new THREE.BoxGeometry(0.4, 0.2, 0.06);
      const visorMaterial = new THREE.MeshStandardMaterial({
        color: 0x050505,
        metalness: 0.9,
        roughness: 0.1,
      });
      const visorMesh = new THREE.Mesh(visorGeo, visorMaterial);
      visorMesh.position.set(0, 0.03, 0.2);
      headGroup.add(visorMesh);

      // Left Eye
      const eyeGeo = new THREE.SphereGeometry(0.042, 16, 16);
      const leftEye = new THREE.Mesh(eyeGeo, eyeGlowMaterial);
      leftEye.position.set(-0.09, 0.05, 0.22);
      headGroup.add(leftEye);

      // Right Eye
      const rightEye = new THREE.Mesh(eyeGeo, eyeGlowMaterial);
      rightEye.position.set(0.09, 0.05, 0.22);
      headGroup.add(rightEye);

      // Mouth Audio Visualizer Bars
      const mouthGroup = new THREE.Group();
      mouthGroup.position.set(0, -0.08, 0.22);
      headGroup.add(mouthGroup);

      const mouthBars: THREE.Mesh[] = [];
      const barCount = 5;
      for (let i = 0; i < barCount; i++) {
        const bGeo = new THREE.BoxGeometry(0.022, 0.032, 0.02);
        const bMesh = new THREE.Mesh(bGeo, mouthBarMaterial);
        bMesh.position.x = (i - 2) * 0.042;
        mouthGroup.add(bMesh);
        mouthBars.push(bMesh);
      }

      // Antenna & Top Beacon LED
      const antennaStemGeo = new THREE.CylinderGeometry(0.016, 0.018, 0.26, 8);
      const antennaStem = new THREE.Mesh(antennaStemGeo, goldTrimMaterial);
      antennaStem.position.set(0, 0.36, 0);
      headGroup.add(antennaStem);

      const beaconGeo = new THREE.SphereGeometry(0.042, 16, 16);
      const beaconMaterial = new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x06b6d4,
        emissiveIntensity: 2.0,
      });
      const beaconMesh = new THREE.Mesh(beaconGeo, beaconMaterial);
      beaconMesh.position.set(0, 0.5, 0);
      headGroup.add(beaconMesh);

      // Holographic projector emitter cone beam (rising cyan light)
      const holoBeamGeo = new THREE.ConeGeometry(0.68, 1.5, 32, 1, true);
      holoBeamGeo.rotateX(Math.PI);
      const holoBeamMat = new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const holoBeamMesh = new THREE.Mesh(holoBeamGeo, holoBeamMat);
      holoBeamMesh.position.set(0, 0.45, 0);
      robotGroup.add(holoBeamMesh);

      // Projector Base Disc
      const emitterGeo = new THREE.CylinderGeometry(0.42, 0.48, 0.05, 32);
      const emitterMat = new THREE.MeshStandardMaterial({
        color: 0x0c1322,
        emissive: 0x06b6d4,
        emissiveIntensity: 0.9,
        metalness: 0.9,
      });
      const emitterMesh = new THREE.Mesh(emitterGeo, emitterMat);
      emitterMesh.position.y = -0.34;
      robotGroup.add(emitterMesh);

      // Subtle holographic platform rings under robot
      const ringGeo = new THREE.RingGeometry(0.48, 0.62, 32);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMaterial = new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.55,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMaterial);
      ringMesh.position.y = -0.32;
      robotGroup.add(ringMesh);

      // ========================================================
      // 🧠 2. CÉREBRO NEURAL 3D & 4D WORLD NO LADO DIREITO DA TELA
      // ("figura do 3d robo fique no lado esquerdo e celebro no lado direito")
      // ========================================================
      const rightBrainWorldGroup = new THREE.Group();
      // Explicitly placed on the RIGHT side of the screen
      rightBrainWorldGroup.position.set(0.72, 0.52, 0);
      scene.add(rightBrainWorldGroup);

      // Large Holographic 3D Neural Brain Dome
      const brainDomeGeo = new THREE.SphereGeometry(0.32, 22, 18);
      const brainDomeMat = new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x0284c7,
        emissiveIntensity: 1.2,
        transparent: true,
        opacity: 0.5,
        wireframe: true,
      });
      const brainDomeMesh = new THREE.Mesh(brainDomeGeo, brainDomeMat);
      brainDomeMesh.position.set(0, 0.35, 0);
      rightBrainWorldGroup.add(brainDomeMesh);

      // Neural Synapse Nodes inside the Brain
      const synapseMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const synapseNodes: THREE.Mesh[] = [];
      const synapseCount = 14;
      for (let s = 0; s < synapseCount; s++) {
        const sGeo = new THREE.SphereGeometry(0.024, 8, 8);
        const sMesh = new THREE.Mesh(sGeo, synapseMat);
        sMesh.position.set(
          (Math.random() - 0.5) * 0.45,
          0.35 + (Math.random() - 0.5) * 0.25,
          (Math.random() - 0.5) * 0.45
        );
        rightBrainWorldGroup.add(sMesh);
        synapseNodes.push(sMesh);
      }

      // Brain Cortex Equatorial Ring
      const cortexRingGeo = new THREE.TorusGeometry(0.36, 0.015, 16, 36);
      const cortexRingMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 1.5,
      });
      const cortexRingMesh = new THREE.Mesh(cortexRingGeo, cortexRingMat);
      cortexRingMesh.position.set(0, 0.35, 0);
      cortexRingMesh.rotateX(Math.PI / 2);
      rightBrainWorldGroup.add(cortexRingMesh);

      // 4D World Wireframe Earth Globe (placed right below the brain on right side)
      const globeGeo = new THREE.SphereGeometry(0.25, 18, 14);
      const globeWireMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.8,
      });
      const globeWireMesh = new THREE.Mesh(globeGeo, globeWireMat);
      globeWireMesh.position.set(0, -0.22, 0);
      rightBrainWorldGroup.add(globeWireMesh);

      // Inner glowing core of 4D World
      const globeCoreGeo = new THREE.SphereGeometry(0.14, 16, 16);
      const globeCoreMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        emissive: 0x06b6d4,
        emissiveIntensity: 1.8,
        transparent: true,
        opacity: 0.85,
      });
      const globeCoreMesh = new THREE.Mesh(globeCoreGeo, globeCoreMat);
      globeCoreMesh.position.set(0, -0.22, 0);
      rightBrainWorldGroup.add(globeCoreMesh);

      // 4D Dimensional Orbital Ring 1
      const ring1Geo = new THREE.TorusGeometry(0.34, 0.014, 16, 36);
      const ring1Mat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xb45309,
        emissiveIntensity: 1.4,
      });
      const ring1Mesh = new THREE.Mesh(ring1Geo, ring1Mat);
      ring1Mesh.position.set(0, -0.22, 0);
      rightBrainWorldGroup.add(ring1Mesh);

      // 4D Dimensional Orbital Ring 2
      const ring2Geo = new THREE.TorusGeometry(0.38, 0.014, 16, 36);
      const ring2Mat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x047857,
        emissiveIntensity: 1.5,
      });
      const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
      ring2Mesh.position.set(0, -0.22, 0);
      ring2Mesh.rotation.x = Math.PI / 3;
      rightBrainWorldGroup.add(ring2Mesh);

      // Satellites orbiting 4D World
      const satCount = 4;
      const satellites: THREE.Mesh[] = [];
      for (let sat = 0; sat < satCount; sat++) {
        const satGeo = new THREE.SphereGeometry(0.026, 8, 8);
        const satMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
        const satMesh = new THREE.Mesh(satGeo, satMat);
        rightBrainWorldGroup.add(satMesh);
        satellites.push(satMesh);
      }

      // ========================================================
      // ⚡ 3. FEIXE SINÁPTICO CONECTANDO ROBÔ (ESQUERDA) AO CÉREBRO (DIREITA)
      // ========================================================
      const bridgeGeo = new THREE.CylinderGeometry(0.015, 0.015, 1.35, 8);
      bridgeGeo.rotateZ(Math.PI / 2.3);
      const bridgeMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
      });
      const bridgeMesh = new THREE.Mesh(bridgeGeo, bridgeMat);
      bridgeMesh.position.set(0.04, 0.72, 0);
      scene.add(bridgeMesh);

      // 4. Mouse / Touch interaction for head tracking
      handleMouseMove = (event: MouseEvent) => {
        const rect = container.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
        mousePosRef.current = { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) };
      };

      container.addEventListener('mousemove', handleMouseMove);

      // 5. Animation Loop
      const clock = new THREE.Clock();

      const animate = () => {
        animationFrameId = requestAnimationFrame(animate);

        const elapsedTime = clock.getElapsedTime();
        const isSearch = searchingRef.current;
        const isSpeak = speakingRef.current;
        const isListen = listeningRef.current;

        // Gentle floating hover motion for robot (LEFT)
        robotGroup.position.y = Math.sin(elapsedTime * 2.2) * 0.035;
        robotGroup.rotation.y = -0.15 + Math.sin(elapsedTime * 0.8) * 0.05;

        // Dynamic continuous 3D movement of arms and torso
        if (isSpeak) {
          // Waving / gesturing arm when speaking to Meu Senhor
          rightArmGroup.rotation.x = -0.55 + Math.sin(elapsedTime * 6.5) * 0.35;
          rightArmGroup.rotation.z = -0.3 + Math.sin(elapsedTime * 5.0) * 0.25;
          leftArmGroup.rotation.x = Math.sin(elapsedTime * 3.5) * 0.2;
          leftArmGroup.rotation.z = 0.15 + Math.cos(elapsedTime * 3.0) * 0.15;
        } else {
          // Natural breathing and waving idle motion
          rightArmGroup.rotation.x = -0.2 + Math.sin(elapsedTime * 2.2) * 0.2;
          rightArmGroup.rotation.z = -0.2 + Math.cos(elapsedTime * 1.8) * 0.15;
          leftArmGroup.rotation.x = -0.2 - Math.sin(elapsedTime * 2.2) * 0.2;
          leftArmGroup.rotation.z = 0.2 - Math.cos(elapsedTime * 1.8) * 0.15;
        }
        torsoGroup.rotation.y = Math.sin(elapsedTime * 1.4) * 0.08;

        // Gentle floating hover motion for brain & 4D world (RIGHT)
        rightBrainWorldGroup.position.y = 0.52 + Math.sin(elapsedTime * 2.5 + 1.0) * 0.04;
        rightBrainWorldGroup.rotation.y = 0.15 + Math.sin(elapsedTime * 0.7) * 0.06;

        // Subtle ring rotation
        ringMesh.rotation.y = elapsedTime * 0.5;

        // Mouse tracking head turn on robot
        const targetHeadY = mousePosRef.current.x * 0.35;
        const targetHeadX = -mousePosRef.current.y * 0.25;
        headGroup.rotation.y += (targetHeadY - headGroup.rotation.y) * 0.08;
        headGroup.rotation.x += (targetHeadX - headGroup.rotation.x) * 0.08;

        // 4D World & Brain rotation
        const worldSpinSpeed = isSearch ? 4.0 : isSpeak ? 2.2 : 0.9;
        globeWireMesh.rotation.y += 0.016 * worldSpinSpeed;
        globeWireMesh.rotation.x += 0.009 * worldSpinSpeed;
        ring1Mesh.rotation.x += 0.022 * worldSpinSpeed;
        ring1Mesh.rotation.y += 0.014 * worldSpinSpeed;
        ring2Mesh.rotation.z -= 0.02 * worldSpinSpeed;
        ring2Mesh.rotation.y += 0.025 * worldSpinSpeed;

        brainDomeMesh.rotation.y = elapsedTime * 0.45;
        cortexRingMesh.rotation.z = elapsedTime * 0.6;

        // Satellites orbiting 4D World on the right
        satellites.forEach((sat, idx) => {
          const angle = elapsedTime * (1.6 + idx * 0.7) * worldSpinSpeed;
          const radius = 0.4 + idx * 0.04;
          sat.position.set(
            Math.cos(angle) * radius,
            -0.22 + Math.sin(angle * 1.3) * 0.15,
            Math.sin(angle) * radius
          );
        });

        // Bridge beam intensity pulse between robot and brain
        const beamPulse = isSearch ? 22 : isSpeak ? 14 : 4;
        bridgeMat.opacity = 0.45 + Math.sin(elapsedTime * beamPulse) * 0.35;

        // Synapses pulsing inside brain
        synapseNodes.forEach((node, idx) => {
          const sPulse = Math.sin(elapsedTime * (9 + idx * 2)) * 0.5 + 0.5;
          node.scale.setScalar(0.7 + sPulse * 0.9);
        });

        // Arc reactor pulsing
        const pulseSpeed = isSearch ? 16 : isSpeak ? 8 : isListen ? 12 : 3;
        const coreIntensity = 1.8 + Math.sin(elapsedTime * pulseSpeed) * 0.9;
        coreGlowMaterial.emissiveIntensity = coreIntensity;
        beaconMaterial.emissiveIntensity = coreIntensity;

        // Eye blinking periodically
        const blinkCycle = elapsedTime % 4.5;
        const isBlinking = blinkCycle > 4.3 && blinkCycle < 4.45;
        const eyeScaleY = isBlinking ? 0.1 : 1.0;
        leftEye.scale.y = eyeScaleY;
        rightEye.scale.y = eyeScaleY;

        // Speaking mouth wave animation & eye color
        if (isSpeak) {
          mouthBars.forEach((bar, idx) => {
            const wave = Math.sin(elapsedTime * 14 + idx * 1.2) * 0.5 + 0.5;
            bar.scale.y = 1.0 + wave * 2.4;
            bar.position.y = (bar.scale.y * 0.032) / 2 - 0.015;
          });
          eyeGlowMaterial.color.setHex(0x34d399); // emerald vibrant
        } else if (isSearch) {
          mouthBars.forEach((bar, idx) => {
            const wave = Math.sin(elapsedTime * 20 + idx * 1.5) * 0.6 + 0.6;
            bar.scale.y = 1.2 + wave;
            bar.position.y = 0;
          });
          eyeGlowMaterial.color.setHex(0x38bdf8); // cyber cyan Google
        } else if (isListen) {
          mouthBars.forEach((bar, idx) => {
            const wave = Math.sin(elapsedTime * 10 + idx) * 0.3 + 0.5;
            bar.scale.y = 0.8 + wave;
            bar.position.y = 0;
          });
          eyeGlowMaterial.color.setHex(0xef4444); // red pulsing
        } else {
          mouthBars.forEach((bar) => {
            bar.scale.y = 0.7;
            bar.position.y = 0;
          });
          eyeGlowMaterial.color.setHex(0x10b981); // calm green
        }

        particles.rotation.y = elapsedTime * 0.05;

        if (renderer) {
          renderer.render(scene, camera);
        }
      };

      animate();

      // 6. Resize Observer
      resizeObserver = new ResizeObserver((entries) => {
        if (!entries || entries.length === 0) return;
        const entry = entries[0];
        const newWidth = entry.contentRect.width;
        const newHeight = entry.contentRect.height;
        if (newWidth > 0 && newHeight > 0) {
          camera.aspect = newWidth / newHeight;
          camera.updateProjectionMatrix();
          if (renderer) {
            renderer.setSize(newWidth, newHeight);
          }
        }
      });

      resizeObserver.observe(container);

      // Cleanup resources
      return () => {
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
        if (handleMouseMove) container.removeEventListener('mousemove', handleMouseMove);
        if (resizeObserver) resizeObserver.disconnect();

        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            if (Array.isArray(obj.material)) {
              obj.material.forEach((m) => m.dispose());
            } else {
              obj.material.dispose();
            }
          }
        });
        particleGeometry.dispose();
        particleMaterial.dispose();
        if (renderer) {
          renderer.dispose();
          if (container.contains(renderer.domElement)) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch (err) {
      console.warn('Three.js initialization safely caught:', err);
      setWebglFailed(true);
    }
  }, []);

  const sizeClasses = {
    small: 'w-64 sm:w-80 h-44 sm:h-48',
    medium: 'w-full max-w-xl h-60 sm:h-72',
    large: 'w-full h-84 sm:h-96',
  };

  return (
    <div
      className={`relative rounded-3xl bg-radial from-neutral-900/95 via-neutral-950 to-black border border-cyan-500/30 overflow-hidden shadow-2xl backdrop-blur-md flex flex-col items-center justify-center group ${
        expanded ? 'fixed inset-4 z-50 sm:inset-10 max-w-5xl mx-auto my-auto h-[85vh]' : sizeClasses[size]
      } ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Background glow orb */}
      <div className="absolute inset-0 bg-gradient-to-t from-cyan-950/20 via-transparent to-amber-950/10 pointer-events-none" />

      {/* Top Left: Robô 3D (Lado Esquerdo) */}
      <div className="absolute top-2.5 left-3 z-10 flex items-center gap-1.5 pointer-events-none">
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500" />
        </span>
        <span className="text-[10px] font-mono font-black text-cyan-300 tracking-wider flex items-center gap-1">
          <Bot className="w-3 h-3 text-cyan-400" />
          ROBÔ 3D (ESQUERDA)
        </span>
      </div>

      {/* Top Right: Cérebro Neural & 4D World (Lado Direito) */}
      <div className="absolute top-2.5 right-12 z-10 hidden sm:flex items-center gap-1.5 pointer-events-none">
        <span className="text-[10px] font-mono font-black text-amber-300 tracking-wider flex items-center gap-1">
          <Cpu className="w-3 h-3 text-amber-400" />
          CÉREBRO 3D (DIREITA)
        </span>
        <Globe2 className="w-3 h-3 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
      </div>

      {/* Expand/Collapse Button */}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="absolute top-2 right-2.5 z-10 p-1 rounded-lg bg-neutral-900/80 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors border border-neutral-800"
        title={expanded ? 'Reduzir' : 'Expandir 3D'}
      >
        {expanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
      </button>

      {/* Status Badges: Falando / Buscando / Ouvindo */}
      <div className="absolute top-8 left-3 z-10 flex flex-wrap items-center gap-1 pointer-events-none">
        {isSearching ? (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-[9px] font-mono font-bold text-cyan-300 animate-pulse shadow-md shadow-cyan-950">
            <Globe2 className="w-2.5 h-2.5 text-cyan-300 animate-spin" /> GOOGLE AO VIVO
          </span>
        ) : isSpeaking ? (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[9px] font-mono font-bold text-emerald-300 animate-pulse">
            <Volume2 className="w-2.5 h-2.5" /> FALANDO AO VIVO
          </span>
        ) : isListening ? (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/20 border border-red-400/40 text-[9px] font-mono font-bold text-red-300 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" /> OUVIDO
          </span>
        ) : null}
      </div>

      {/* 2D Fallback if WebGL is disabled or unsupported */}
      {webglFailed ? (
        <div
          onClick={onTapRobot}
          className="flex flex-col items-center justify-center p-4 text-center cursor-pointer space-y-2 z-10"
        >
          <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-2 border-cyan-400 shadow-xl bg-neutral-950">
            <img src={robotHumanoidImg} alt="Jhon Perck" className="w-full h-full object-cover" />
            {isSpeaking && (
              <span className="absolute inset-0 bg-cyan-400/30 animate-pulse pointer-events-none" />
            )}
          </div>
          <div className="flex items-center gap-1 text-[11px] font-mono text-cyan-300">
            <Bot className="w-3.5 h-3.5" />
            <span>Jhon Perck Humanóide 4D</span>
          </div>
        </div>
      ) : (
        /* Three.js Canvas Mount Container */
        <div
          ref={mountRef}
          onClick={onTapRobot}
          className="w-full h-full cursor-grab active:cursor-grabbing flex items-center justify-center"
          title="Toque no Robô para interagir com o Meu Senhor!"
        />
      )}

      {/* Bottom Emotion & Status HUD Banner */}
      <div className="absolute bottom-2 inset-x-3 flex flex-wrap items-center justify-between gap-2 text-[9px] font-mono pointer-events-none">
        {/* User Emotion (Meu Senhor) */}
        <div className="flex items-center gap-1 bg-neutral-950/85 px-2 py-0.5 rounded-lg border border-amber-500/30 text-amber-300">
          <span className="text-[10px]">👑</span>
          <span className="font-bold">Meu Senhor:</span>
          <span className="text-white truncate max-w-[120px]">{userEmotion}</span>
        </div>

        {/* Robot Emotion (Jhon Perck) */}
        <div className="flex items-center gap-1 bg-neutral-950/85 px-2 py-0.5 rounded-lg border border-cyan-500/30 text-cyan-300">
          <span className="text-[10px]">🤖</span>
          <span className="font-bold">Robô:</span>
          <span className="text-white truncate max-w-[140px]">{robotEmotion}</span>
        </div>
      </div>
    </div>
  );
};
