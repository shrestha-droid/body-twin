'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Billboard, OrbitControls } from '@react-three/drei';
import type { Lang, OrganId, OrganStatus } from '@/lib/types';
import { t } from '@/lib/i18n';
import Anatomy from './Anatomy';

interface BodySceneProps {
  phase: 'intake' | 'analysing' | 'results' | 'error';
  statuses: Record<OrganId, OrganStatus>;
  selected: OrganId | null;
  onSelect: (id: OrganId | null) => void;
  reducedMotion: boolean;
  lang: Lang;
  revealKey: number;
}

function SceneInner({
  phase,
  statuses,
  selected,
  onSelect,
  reducedMotion,
  lang,
  revealKey,
}: BodySceneProps) {
  const bodyGroupRef = useRef<THREE.Group | null>(null);
  const scanLineGroupRef = useRef<THREE.Group | null>(null);
  const scanYRef = useRef<number>(-99);
  const scanOnRef = useRef<boolean>(false);

  const draggingRef = useRef<boolean>(false);
  const idleResumeAtRef = useRef<number>(0);
  const revealSweepStartRef = useRef<number | null>(null);
  const lastRevealKeyRef = useRef<number>(revealKey);
  const analysingStartRef = useRef<number>(performance.now());

  useEffect(() => {
    if (phase === 'analysing') {
      analysingStartRef.current = performance.now();
    }
  }, [phase]);

  useEffect(() => {
    if (revealKey !== lastRevealKeyRef.current) {
      lastRevealKeyRef.current = revealKey;
      if (!reducedMotion && phase === 'results') {
        revealSweepStartRef.current = performance.now();
      } else {
        revealSweepStartRef.current = null;
      }
    }
  }, [revealKey, reducedMotion, phase]);

  useFrame((_, dt) => {
    const now = performance.now();

    if (bodyGroupRef.current) {
      if (selected !== null) {
        const y = bodyGroupRef.current.rotation.y;
        const target = Math.round(y / (2 * Math.PI)) * 2 * Math.PI;
        if (reducedMotion) {
          bodyGroupRef.current.rotation.y = target;
        } else {
          bodyGroupRef.current.rotation.y = THREE.MathUtils.damp(y, target, 6, dt);
        }
      } else if (!reducedMotion && !draggingRef.current && now >= idleResumeAtRef.current) {
        bodyGroupRef.current.rotation.y += dt * 0.18;
      }
    }

    let showScan = false;
    let scanY = -99;

    if (phase === 'analysing') {
      showScan = true;
      if (reducedMotion) {
        scanY = 0.55;
      } else {
        const elapsed = now - analysingStartRef.current;
        const pass = (elapsed % 4800) / 2400;
        const p = pass <= 1 ? pass : 2 - pass;
        const eased = 0.5 - 0.5 * Math.cos(Math.PI * p);
        scanY = 1.85 - (1.85 - -0.75) * eased;
      }
    } else if (phase === 'results' && revealSweepStartRef.current !== null && !reducedMotion) {
      const elapsed = now - revealSweepStartRef.current;
      if (elapsed <= 900) {
        showScan = true;
        const p = elapsed / 900;
        scanY = 1.85 - (1.85 - -0.75) * p;
      } else {
        revealSweepStartRef.current = null;
      }
    }

    scanOnRef.current = showScan;
    scanYRef.current = scanY;

    if (scanLineGroupRef.current) {
      scanLineGroupRef.current.visible = showScan;
      scanLineGroupRef.current.position.y = scanY;
    }
  });

  return (
    <>
      <ambientLight intensity={0.35} color="#9FB6C9" />
      <directionalLight position={[2, 3, 4]} intensity={0.8} />

      <group ref={bodyGroupRef}>
        <Anatomy
          phase={phase}
          statuses={statuses}
          selected={selected}
          onSelect={onSelect}
          reducedMotion={reducedMotion}
          revealKey={revealKey}
          scanYRef={scanYRef}
          scanOnRef={scanOnRef}
          lang={lang}
        />
      </group>

      <Billboard>
        <group ref={scanLineGroupRef} position={[0, 0.55, 0.45]} visible={false}>
          <mesh>
            <planeGeometry args={[1.4, 0.006]} />
            <meshBasicMaterial
              color="#7FF3E4"
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              transparent
              opacity={0.9}
            />
          </mesh>
          <mesh>
            <planeGeometry args={[1.4, 0.12]} />
            <meshBasicMaterial
              color="#7FF3E4"
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              transparent
              opacity={0.18}
            />
          </mesh>
        </group>
      </Billboard>

      <OrbitControls
        target={[0, 0.55, 0]}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={2.2}
        maxDistance={7}
        minPolarAngle={Math.PI * 0.3}
        maxPolarAngle={Math.PI * 0.7}
        onStart={() => {
          draggingRef.current = true;
        }}
        onEnd={() => {
          draggingRef.current = false;
          idleResumeAtRef.current = performance.now() + 2500;
        }}
      />
    </>
  );
}

export default function BodyScene(props: BodySceneProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0.55, 4.6], fov: 30, near: 0.1, far: 50 }}
      aria-label={t('canvasLabel', props.lang)}
      role="img"
      style={{ touchAction: 'none' }}
      onPointerMissed={(e) => {
        if (props.phase === 'results' && e.type === 'click') {
          props.onSelect(null);
        }
      }}
    >
      <SceneInner {...props} />
    </Canvas>
  );
}
