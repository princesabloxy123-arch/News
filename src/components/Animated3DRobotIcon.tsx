import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface Animated3DRobotIconProps {
  size?: number | string; // e.g. 56, 64, 80, "100%"
  className?: string;
  isSpeaking?: boolean;
  isListening?: boolean;
  glowColor?: string;
  showHoloRing?: boolean;
  onTap?: () => void;
}

export const Animated3DRobotIcon: React.FC<Animated3DRobotIconProps> = ({
  size = 64,
  className = '',
  isSpeaking = false,
  isListening = false,
  glowColor = '#06b6d4',
  showHoloRing = true,
  onTap,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const speakingRef = useRef(isSpeaking);
  speakingRef.current = isSpeaking;
  const listeningRef = useRef(isListening);
  listeningRef.current = isListening;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || (typeof size === 'number' ? size : 64);
    const height = container.clientHeight || (typeof size === 'number' ? size : 64);

    let renderer: THREE.WebGLRenderer | null = null;
    let animId: number | null = null;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
      camera.position.set(0, 0.25, 2.8);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'default',
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      container.appendChild(renderer.domElement);

      // Lighting Rig
      const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
      scene.add(ambientLight);

      const cyanLight = new THREE.DirectionalLight(0x06b6d4, 2.5);
      cyanLight.position.set(-2, 2, 2);
      scene.add(cyanLight);

      const amberLight = new THREE.DirectionalLight(0xf59e0b, 2.0);
      amberLight.position.set(2, 2, 2);
      scene.add(amberLight);

      const rimLight = new THREE.PointLight(0x10b981, 2.5, 8);
      rimLight.position.set(0, 1.5, -1.5);
      scene.add(rimLight);

      // --- HOLOGRAPHIC MATERIALS ---
      const darkArmorMat = new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x0284c7,
        emissiveIntensity: 1.1,
        transparent: true,
        opacity: 0.78,
        roughness: 0.15,
        metalness: 0.85,
      });

      const chromeMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0369a1,
        emissiveIntensity: 1.3,
        transparent: true,
        opacity: 0.84,
        roughness: 0.1,
        metalness: 0.95,
      });

      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 1.35,
        transparent: true,
        opacity: 0.88,
        roughness: 0.2,
      });

      const eyeGlowMat = new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x06b6d4,
        emissiveIntensity: 2.5,
      });

      const reactorMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x10b981,
        emissiveIntensity: 3.0,
      });

      // --- ROBOT ROOT GROUP ---
      const robotRoot = new THREE.Group();
      scene.add(robotRoot);

      // 1. Torso
      const torsoGeo = new THREE.BoxGeometry(0.5, 0.55, 0.35);
      const torsoMesh = new THREE.Mesh(torsoGeo, darkArmorMat);
      robotRoot.add(torsoMesh);

      // Gold chest plate
      const chestPlateGeo = new THREE.BoxGeometry(0.42, 0.28, 0.08);
      const chestPlateMesh = new THREE.Mesh(chestPlateGeo, chromeMat);
      chestPlateMesh.position.set(0, 0.06, 0.16);
      robotRoot.add(chestPlateMesh);

      // Arc Reactor in chest (pulsing core)
      const reactorGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.06, 16);
      reactorGeo.rotateX(Math.PI / 2);
      const reactorMesh = new THREE.Mesh(reactorGeo, reactorMat);
      reactorMesh.position.set(0, 0.06, 0.2);
      robotRoot.add(reactorMesh);

      // 2. Head Group (tilts, looks around)
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 0.48, 0);
      robotRoot.add(headGroup);

      const headGeo = new THREE.BoxGeometry(0.44, 0.38, 0.38);
      const headMesh = new THREE.Mesh(headGeo, darkArmorMat);
      headGroup.add(headMesh);

      // Gold crown ridge
      const crownGeo = new THREE.BoxGeometry(0.46, 0.06, 0.4);
      const crownMesh = new THREE.Mesh(crownGeo, goldMat);
      crownMesh.position.set(0, 0.15, 0);
      headGroup.add(crownMesh);

      // Black Visor
      const visorGeo = new THREE.BoxGeometry(0.38, 0.18, 0.06);
      const visorMat = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.1 });
      const visorMesh = new THREE.Mesh(visorGeo, visorMat);
      visorMesh.position.set(0, 0.02, 0.18);
      headGroup.add(visorMesh);

      // Glowing Eyes
      const eyeGeo = new THREE.SphereGeometry(0.04, 12, 12);
      const leftEye = new THREE.Mesh(eyeGeo, eyeGlowMat);
      leftEye.position.set(-0.09, 0.04, 0.2);
      headGroup.add(leftEye);

      const rightEye = new THREE.Mesh(eyeGeo, eyeGlowMat);
      rightEye.position.set(0.09, 0.04, 0.2);
      headGroup.add(rightEye);

      // Head Antenna
      const antStemGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.18, 8);
      const antStem = new THREE.Mesh(antStemGeo, goldMat);
      antStem.position.set(0, 0.26, 0);
      headGroup.add(antStem);

      const antTopGeo = new THREE.SphereGeometry(0.038, 12, 12);
      const antTop = new THREE.Mesh(antTopGeo, eyeGlowMat);
      antTop.position.set(0, 0.36, 0);
      headGroup.add(antTop);

      // 3. Right Arm (Waving & Gesturing!)
      const rightArmPivot = new THREE.Group();
      rightArmPivot.position.set(0.35, 0.2, 0);
      robotRoot.add(rightArmPivot);

      const armGeo = new THREE.CylinderGeometry(0.06, 0.05, 0.28, 8);
      const rightUpperArm = new THREE.Mesh(armGeo, chromeMat);
      rightUpperArm.position.set(0, -0.12, 0);
      rightArmPivot.add(rightUpperArm);

      const rightHandGeo = new THREE.SphereGeometry(0.055, 8, 8);
      const rightHand = new THREE.Mesh(rightHandGeo, goldMat);
      rightHand.position.set(0, -0.28, 0);
      rightArmPivot.add(rightHand);

      // 4. Left Arm (Dynamic Swaying)
      const leftArmPivot = new THREE.Group();
      leftArmPivot.position.set(-0.35, 0.2, 0);
      robotRoot.add(leftArmPivot);

      const leftUpperArm = new THREE.Mesh(armGeo, chromeMat);
      leftUpperArm.position.set(0, -0.12, 0);
      leftArmPivot.add(leftUpperArm);

      const leftHand = new THREE.Mesh(rightHandGeo, goldMat);
      leftHand.position.set(0, -0.28, 0);
      leftArmPivot.add(leftHand);

      // 5. Holographic Orbit Rings
      const ringGeo = new THREE.TorusGeometry(0.65, 0.018, 8, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        transparent: true,
        opacity: 0.55,
      });
      const holoRing = new THREE.Mesh(ringGeo, ringMat);
      holoRing.rotation.x = Math.PI / 2.8;
      if (showHoloRing) scene.add(holoRing);

      // Thruster light below
      const thrusterGeo = new THREE.ConeGeometry(0.18, 0.3, 16);
      thrusterGeo.rotateX(Math.PI);
      const thrusterMat = new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        transparent: true,
        opacity: 0.6,
      });
      const thruster = new THREE.Mesh(thrusterGeo, thrusterMat);
      thruster.position.set(0, -0.42, 0);
      robotRoot.add(thruster);

      // --- ANIMATION LOOP ---
      const clock = new THREE.Clock();

      const animate = () => {
        animId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        const speaking = speakingRef.current;
        const listening = listeningRef.current;

        // Continuous floating levitation
        robotRoot.position.y = Math.sin(t * 3.0) * 0.08;
        // Continuous gentle body 3D rotation
        robotRoot.rotation.y = Math.sin(t * 1.5) * 0.35;
        robotRoot.rotation.z = Math.sin(t * 2.0) * 0.06;

        // Head looking around & nodding
        headGroup.rotation.y = Math.sin(t * 2.2) * 0.25;
        headGroup.rotation.x = Math.sin(t * 1.8) * 0.12;
        headGroup.rotation.z = Math.sin(t * 1.4) * 0.08;

        // RIGHT ARM WAVING / GESTURING
        if (speaking) {
          // Energetic waving speech gesture
          rightArmPivot.rotation.z = -1.2 + Math.sin(t * 8.0) * 0.45;
          rightArmPivot.rotation.x = -0.4 + Math.cos(t * 7.0) * 0.35;
        } else {
          // Friendly continuous waving movement
          rightArmPivot.rotation.z = -0.8 + Math.sin(t * 3.5) * 0.35;
          rightArmPivot.rotation.x = Math.cos(t * 2.5) * 0.2;
        }

        // LEFT ARM DYNAMIC COUNTER-SWAY
        leftArmPivot.rotation.z = 0.3 + Math.sin(t * 2.8) * 0.2;
        leftArmPivot.rotation.x = -Math.cos(t * 2.8) * 0.25;

        // Holographic ring rotation
        if (showHoloRing) {
          holoRing.rotation.z = t * 1.2;
          holoRing.rotation.y = Math.sin(t * 0.8) * 0.3;
        }

        // Pulsing reactor & antenna beacon
        const pulseSpeed = speaking ? 14 : listening ? 10 : 4;
        const glow = 2.0 + Math.sin(t * pulseSpeed) * 1.2;
        reactorMat.emissiveIntensity = glow;
        eyeGlowMat.emissiveIntensity = glow;

        // Eye color: emerald when speaking, cyan when listening
        if (speaking) {
          eyeGlowMat.color.setHex(0x10b981);
          eyeGlowMat.emissive.setHex(0x10b981);
        } else {
          eyeGlowMat.color.setHex(0x06b6d4);
          eyeGlowMat.emissive.setHex(0x06b6d4);
        }

        renderer?.render(scene, camera);
      };

      animate();
    } catch (e) {
      console.warn('Animated3DRobotIcon WebGL failed:', e);
    }

    return () => {
      if (animId) cancelAnimationFrame(animId);
      if (renderer && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
        renderer.dispose();
      }
    };
  }, [size, showHoloRing]);

  const styleSize =
    typeof size === 'number' ? { width: `${size}px`, height: `${size}px` } : { width: size, height: size };

  return (
    <div
      onClick={onTap}
      style={styleSize}
      className={`relative inline-flex items-center justify-center shrink-0 cursor-pointer ${className}`}
      title="Robô 3D Jhon Perck em Movimento"
    >
      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
};
