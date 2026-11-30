'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type { Lang, OrganId, OrganStatus } from '@/lib/types';
import { ORGAN_IDS, ORGANS, TONE } from '@/lib/organs';
import { t } from '@/lib/i18n';

interface AnatomyProps {
  phase: 'intake' | 'analysing' | 'results' | 'error';
  statuses: Record<OrganId, OrganStatus>;
  selected: OrganId | null;
  onSelect: (id: OrganId | null) => void;
  reducedMotion: boolean;
  revealKey: number;
  scanYRef: React.MutableRefObject<number>;
  scanOnRef: React.MutableRefObject<boolean>;
  lang: Lang;
}

const TARGET_PARAMS: Record<OrganStatus, { color: string; E: number; O: number; halo: number }> = {
  normal: { color: TONE.normal, E: 0.55, O: 0.85, halo: 0.30 },
  borderline: { color: TONE.borderline, E: 0.85, O: 0.88, halo: 0.50 },
  low: { color: TONE.low, E: 1.1, O: 0.90, halo: 0.65 },
  high: { color: TONE.high, E: 1.1, O: 0.90, halo: 0.65 },
  critical: { color: TONE.critical, E: 1.3, O: 0.92, halo: 0.75 },
  unknown: { color: TONE.unknown, E: 0.3, O: 0.75, halo: 0.12 },
  none: { color: '#2A3644', E: 0.0, O: 0.35, halo: 0.0 },
};

const ORGAN_CENTERS: Record<OrganId, [number, number, number]> = {
  thyroid: [0, 1.225, 0.09],
  lungs: [0, 0.80, 0],
  heart: [0.05, 0.74, 0.08],
  liver: [-0.10, 0.42, 0.04],
  stomach: [0.14, 0.41, 0.07],
  pancreas: [0.04, 0.27, 0],
  kidneys: [0, 0.22, -0.09],
  intestines: [0, -0.02, 0.04],
  bones: [0, 0.48, -0.13],
  blood: [-0.05, 0.35, -0.04],
  other: [0, 0, 0],
};

function createHaloTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.25, 'rgba(255,255,255,0.5)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export default function Anatomy({
  phase,
  statuses,
  selected,
  onSelect,
  reducedMotion,
  revealKey,
  scanYRef,
  scanOnRef,
  lang,
}: AnatomyProps) {
  const [hovered, setHovered] = useState<OrganId | null>(null);
  const [isFinePointer, setIsFinePointer] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    setIsFinePointer(mq.matches);
    const onChange = () => setIsFinePointer(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (phase !== 'results') {
      setHovered(null);
      document.body.style.cursor = '';
    }
  }, [phase]);

  const shellMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      uniforms: {
        uColor: { value: new THREE.Color('#8FB3D1') },
        uScanY: { value: -99 },
        uScanOn: { value: 0 },
      },
      vertexShader: `
        varying vec3 vN;
        varying vec3 vV;
        varying float vY;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vY = wp.y;
          vec4 mv = viewMatrix * wp;
          vN = normalize(normalMatrix * normal);
          vV = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uScanY;
        uniform float uScanOn;
        varying vec3 vN;
        varying vec3 vV;
        varying float vY;
        void main() {
          float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
          float lines = 0.85 + 0.15 * step(0.5, fract(vY * 48.0));
          float scan = uScanOn * smoothstep(0.09, 0.0, abs(vY - uScanY));
          float a = (0.035 + 0.55 * fres) * lines + scan * 0.45;
          gl_FragColor = vec4(mix(uColor, vec3(0.498, 0.953, 0.894), scan), a);
        }
      `,
    });
  }, []);

  const haloTex = useMemo(() => createHaloTexture(), []);

  const geos = useMemo(() => {
    const torsoPts = [
      [0, -0.32],
      [0.24, -0.30],
      [0.34, -0.18],
      [0.36, -0.02],
      [0.31, 0.22],
      [0.29, 0.40],
      [0.32, 0.62],
      [0.36, 0.84],
      [0.40, 1.02],
      [0.38, 1.12],
      [0.22, 1.19],
      [0.09, 1.21],
      [0, 1.21],
    ].map(([x, y]) => new THREE.Vector2(x, y));

    const heartPts = [
      [0, -0.13],
      [0.05, -0.09],
      [0.09, -0.02],
      [0.105, 0.04],
      [0.095, 0.09],
      [0.06, 0.12],
      [0, 0.13],
    ].map(([x, y]) => new THREE.Vector2(x, y));

    const aortaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.03 - 0.05, 0.85 - 0.74, 0.07 - 0.08),
      new THREE.Vector3(0.02 - 0.05, 0.95 - 0.74, 0.06 - 0.08),
      new THREE.Vector3(-0.05 - 0.05, 0.97 - 0.74, 0.02 - 0.08),
      new THREE.Vector3(-0.06 - 0.05, 0.90 - 0.74, -0.02 - 0.08),
    ]);

    const stomachCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.06, 0.52, 0.08),
      new THREE.Vector3(0.16, 0.50, 0.07),
      new THREE.Vector3(0.20, 0.40, 0.06),
      new THREE.Vector3(0.14, 0.30, 0.07),
      new THREE.Vector3(0.04, 0.31, 0.08),
    ]);

    const intestinePts: THREE.Vector3[] = [];
    for (let r = 0; r <= 4; r++) {
      const y = 0.14 - r * 0.075;
      const even = r % 2 === 0;
      const startX = even ? -0.18 : 0.18;
      const endX = even ? 0.18 : -0.18;
      const midY = y + (even ? 0.015 : -0.015);
      intestinePts.push(new THREE.Vector3(startX, y, 0.04));
      intestinePts.push(new THREE.Vector3(0, midY, 0.04));
      intestinePts.push(new THREE.Vector3(endX, y, 0.04));
    }
    const intestineCurve = new THREE.CatmullRomCurve3(intestinePts);

    const spineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.22, -0.10),
      new THREE.Vector3(0, 0.95, -0.14),
      new THREE.Vector3(0, 0.60, -0.16),
      new THREE.Vector3(0, 0.25, -0.13),
      new THREE.Vector3(0, -0.05, -0.12),
      new THREE.Vector3(0, -0.25, -0.14),
    ]);
    const vertebraePositions = Array.from({ length: 22 }, (_, i) => spineCurve.getPointAt(i / 21));

    const clavicleL = new THREE.LineCurve3(
      new THREE.Vector3(0, 1.12, 0.04),
      new THREE.Vector3(0.32, 1.14, -0.02)
    );
    const clavicleR = new THREE.LineCurve3(
      new THREE.Vector3(0, 1.12, 0.04),
      new THREE.Vector3(-0.32, 1.14, -0.02)
    );

    const vesselCurves = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 0.84, -0.04),
        new THREE.Vector3(-0.01, 0.60, -0.07),
        new THREE.Vector3(0, 0.20, -0.07),
        new THREE.Vector3(0, -0.20, -0.05),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.20, -0.05),
        new THREE.Vector3(0.10, -0.35, -0.02),
        new THREE.Vector3(0.16, -0.80, 0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.20, -0.05),
        new THREE.Vector3(-0.10, -0.35, -0.02),
        new THREE.Vector3(-0.16, -0.80, 0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.02, 0.97, 0.03),
        new THREE.Vector3(0.05, 1.15, 0.04),
        new THREE.Vector3(0.05, 1.38, 0.03),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.02, 0.97, 0.03),
        new THREE.Vector3(-0.05, 1.15, 0.04),
        new THREE.Vector3(-0.05, 1.38, 0.03),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.06, 0.96, 0.02),
        new THREE.Vector3(0.30, 1.05, 0),
        new THREE.Vector3(0.47, 0.95, 0),
        new THREE.Vector3(0.55, 0.20, 0.02),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.06, 0.96, 0.02),
        new THREE.Vector3(-0.30, 1.05, 0),
        new THREE.Vector3(-0.47, 0.95, 0),
        new THREE.Vector3(-0.55, 0.20, 0.02),
      ]),
    ];

    return {
      head: new THREE.SphereGeometry(0.21, 32, 24),
      neck: new THREE.CylinderGeometry(0.075, 0.09, 0.18, 24),
      torso: new THREE.LatheGeometry(torsoPts, 48),
      upperArm: new THREE.CapsuleGeometry(0.065, 0.62, 8, 16),
      forearm: new THREE.CapsuleGeometry(0.055, 0.58, 8, 16),
      hand: new THREE.SphereGeometry(0.07, 32, 24),
      thigh: new THREE.CapsuleGeometry(0.12, 0.72, 8, 16),
      shin: new THREE.CapsuleGeometry(0.085, 0.70, 8, 16),
      foot: new THREE.SphereGeometry(0.08, 32, 24),

      thyroidLobe: new THREE.CapsuleGeometry(0.028, 0.06, 8, 16),
      thyroidIsthmus: new THREE.BoxGeometry(0.04, 0.015, 0.02),
      lung: new THREE.SphereGeometry(0.17, 32, 24),
      heartVentricles: new THREE.LatheGeometry(heartPts, 32),
      aorta: new THREE.TubeGeometry(aortaCurve, 32, 0.022, 10, false),
      liver: new THREE.SphereGeometry(0.2, 32, 24),
      stomach: new THREE.TubeGeometry(stomachCurve, 32, 0.055, 12, false),
      pancreas: new THREE.CapsuleGeometry(0.03, 0.22, 8, 16),
      kidney: new THREE.SphereGeometry(0.07, 32, 24),
      intestines: new THREE.TubeGeometry(intestineCurve, 160, 0.03, 10, false),
      spine: new THREE.TubeGeometry(spineCurve, 64, 0.018, 8, false),
      vertebra: new THREE.SphereGeometry(0.028, 12, 8),
      vertebraePositions,
      clavicleL: new THREE.TubeGeometry(clavicleL, 8, 0.014, 6, false),
      clavicleR: new THREE.TubeGeometry(clavicleR, 8, 0.014, 6, false),
      vessels: vesselCurves.map((c) => new THREE.TubeGeometry(c, 48, 0.008, 6, false)),

      hitThyroid: new THREE.SphereGeometry(0.10, 16, 12),
      hitLung: new THREE.SphereGeometry(0.20, 16, 12),
      hitHeart: new THREE.SphereGeometry(0.14, 16, 12),
      hitLiver: new THREE.SphereGeometry(0.18, 16, 12),
      hitStomach: new THREE.SphereGeometry(0.13, 16, 12),
      hitPancreas: new THREE.SphereGeometry(0.10, 16, 12),
      hitKidney: new THREE.SphereGeometry(0.10, 16, 12),
      hitIntestines: new THREE.SphereGeometry(0.20, 16, 12),
      hitBones: new THREE.CapsuleGeometry(0.06, 1.4, 8, 12),
      hitBlood: new THREE.CapsuleGeometry(0.05, 1.0, 8, 12),
    };
  }, []);

  const hitMat = useMemo(() => new THREE.MeshBasicMaterial({ visible: false }), []);

  const organMats = useMemo(() => {
    const mats = {} as Record<OrganId, THREE.MeshStandardMaterial>;
    for (const id of ORGAN_IDS) {
      mats[id] = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#2A3644'),
        emissive: new THREE.Color('#2A3644'),
        emissiveIntensity: 0,
        transparent: true,
        opacity: 0.35,
        roughness: 0.55,
        metalness: 0,
        toneMapped: false,
      });
    }
    return mats;
  }, []);

  const haloMats = useMemo(() => {
    const mats = {} as Record<OrganId, THREE.SpriteMaterial>;
    for (const id of ORGAN_IDS) {
      mats[id] = new THREE.SpriteMaterial({
        map: haloTex,
        color: new THREE.Color('#2A3644'),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0,
      });
    }
    return mats;
  }, [haloTex]);

  useEffect(() => {
    return () => {
      shellMat.dispose();
      haloTex.dispose();
      hitMat.dispose();
      Object.values(organMats).forEach((m) => m.dispose());
      Object.values(haloMats).forEach((m) => m.dispose());
      Object.values(geos).forEach((g) => {
        if (Array.isArray(g)) {
          g.forEach((item) => {
            if (item instanceof THREE.BufferGeometry) item.dispose();
          });
        } else if (g instanceof THREE.BufferGeometry) {
          g.dispose();
        }
      });
    };
  }, [shellMat, haloTex, hitMat, organMats, haloMats, geos]);

  const organGroupRefs = useRef<Partial<Record<OrganId, THREE.Group | null>>>({});
  const lungLeftRef = useRef<THREE.Mesh | null>(null);
  const lungRightRef = useRef<THREE.Mesh | null>(null);

  const revealStartRef = useRef<number | null>(null);
  const lastRevealKeyRef = useRef<number>(revealKey);
  const colorLerpRef = useRef<Record<OrganId, { color: THREE.Color; E: number; O: number; halo: number }>>(
    ORGAN_IDS.reduce((acc, id) => {
      acc[id] = { color: new THREE.Color('#2A3644'), E: 0, O: 0.35, halo: 0 };
      return acc;
    }, {} as Record<OrganId, { color: THREE.Color; E: number; O: number; halo: number }>)
  );

  useEffect(() => {
    if (revealKey !== lastRevealKeyRef.current) {
      lastRevealKeyRef.current = revealKey;
      if (!reducedMotion && phase === 'results') {
        revealStartRef.current = performance.now();
        for (const id of ORGAN_IDS) {
          colorLerpRef.current[id].color.set('#2A3644');
          colorLerpRef.current[id].E = 0;
          colorLerpRef.current[id].O = 0.35;
          colorLerpRef.current[id].halo = 0;
        }
      } else {
        revealStartRef.current = null;
      }
    }
  }, [revealKey, reducedMotion, phase]);

  useFrame((state, dt) => {
    shellMat.uniforms.uScanY.value = scanYRef.current;
    shellMat.uniforms.uScanOn.value = scanOnRef.current ? 1 : 0;

    const nowMs = performance.now();
    const tSec = state.clock.elapsedTime;
    const heartBeat = reducedMotion
      ? 0
      : Math.pow(Math.max(0, Math.sin((tSec * Math.PI * 2) / 0.833)), 8);

    if (lungLeftRef.current && lungRightRef.current) {
      if (reducedMotion) {
        lungLeftRef.current.scale.set(0.85, 1.55, 0.75);
        lungRightRef.current.scale.set(0.85, 1.55, 0.75);
      } else {
        const bXZ = 1 + 0.04 * Math.sin((tSec * Math.PI * 2) / 4);
        const bY = 1 + 0.02 * Math.sin((tSec * Math.PI * 2) / 4);
        lungLeftRef.current.scale.set(0.85 * bXZ, 1.55 * bY, 0.75 * bXZ);
        lungRightRef.current.scale.set(0.85 * bXZ, 1.55 * bY, 0.75 * bXZ);
      }
    }

    for (const id of ORGAN_IDS) {
      if (id === 'other') continue;
      const st: OrganStatus = phase === 'intake' ? 'none' : statuses[id];
      const target = TARGET_PARAMS[st];
      const cur = colorLerpRef.current[id];

      let revealFactor = 1;
      if (revealStartRef.current !== null && !reducedMotion && phase === 'results') {
        const elapsed = nowMs - revealStartRef.current;
        const isFullBody = id === 'bones' || id === 'blood';
        const delay = isFullBody ? 0 : (900 * (1.85 - ORGAN_CENTERS[id][1])) / 2.6;
        const dur = isFullBody ? 900 : 600;
        if (elapsed <= delay) {
          revealFactor = 0;
        } else if (elapsed < delay + dur) {
          const p = (elapsed - delay) / dur;
          revealFactor = 1 - Math.pow(1 - p, 3);
        } else {
          revealFactor = 1;
        }
      }

      const targetColor = new THREE.Color(target.color);
      const noneColor = new THREE.Color('#2A3644');
      const goalColor = noneColor.clone().lerp(targetColor, revealFactor);
      const goalE = target.E * revealFactor;
      const goalO = 0.35 + (target.O - 0.35) * revealFactor;
      const goalHalo = target.halo * revealFactor;

      if (reducedMotion || revealStartRef.current !== null) {
        cur.color.copy(goalColor);
        cur.E = goalE;
        cur.O = goalO;
        cur.halo = goalHalo;
      } else {
        const alpha = 1 - Math.exp(-dt / 0.14);
        cur.color.lerp(goalColor, alpha);
        cur.E = THREE.MathUtils.lerp(cur.E, goalE, alpha);
        cur.O = THREE.MathUtils.lerp(cur.O, goalO, alpha);
        cur.halo = THREE.MathUtils.lerp(cur.halo, goalHalo, alpha);
      }

      let finalE = cur.E;
      let finalO = cur.O;
      let finalHalo = cur.halo;

      if (id === 'blood' && !reducedMotion) {
        finalE *= 1 + 0.25 * heartBeat;
      }

      if ((st === 'low' || st === 'high' || st === 'critical') && !reducedMotion) {
        finalHalo = Math.max(0, finalHalo + 0.15 * Math.sin((tSec * Math.PI * 2) / 1.6) * revealFactor);
      }

      const isSelected = selected === id;
      const hasSelection = selected !== null;
      if (isSelected) {
        finalE *= 1.25;
      } else if (hasSelection) {
        finalO *= 0.35;
        finalHalo *= 0.3;
      }

      const mat = organMats[id];
      mat.color.copy(cur.color);
      mat.emissive.copy(cur.color);
      mat.emissiveIntensity = finalE;
      mat.opacity = finalO;

      const hMat = haloMats[id];
      hMat.color.copy(cur.color);
      hMat.opacity = finalHalo;

      const grp = organGroupRefs.current[id];
      if (grp) {
        const baseScale = isSelected ? 1.08 : 1;
        const pulseScale = id === 'heart' && !reducedMotion ? 1 + 0.06 * heartBeat : 1;
        const goalS = baseScale * pulseScale;
        if (reducedMotion) {
          grp.scale.setScalar(goalS);
        } else {
          const s = THREE.MathUtils.damp(grp.scale.x, goalS, 8, dt);
          grp.scale.setScalar(s);
        }
      }
    }
  });

  const makeHandlers = (id: OrganId) => ({
    onClick: (e: ThreeEvent<MouseEvent>) => {
      if (phase !== 'results') return;
      e.stopPropagation();
      if (e.delta > 6) return;
      onSelect(id);
    },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      if (phase !== 'results') return;
      e.stopPropagation();
      setHovered(id);
      document.body.style.cursor = 'pointer';
    },
    onPointerOut: () => {
      if (phase !== 'results') return;
      setHovered((prev) => (prev === id ? null : prev));
      document.body.style.cursor = '';
    },
  });

  const showHoverLabel = phase === 'results' && isFinePointer && hovered !== null && hovered !== 'other';
  const hoverCenter = hovered ? ORGAN_CENTERS[hovered] : [0, 0, 0];
  const labelOffset = hovered === 'thyroid' ? 0.10 : 0.18;

  return (
    <group>
      {/* Body Silhouette */}
      <mesh geometry={geos.head} material={shellMat} position={[0, 1.52, 0]} scale={[0.9, 1.08, 0.95]} renderOrder={10} />
      <mesh geometry={geos.neck} material={shellMat} position={[0, 1.27, 0]} renderOrder={10} />
      <mesh geometry={geos.torso} material={shellMat} position={[0, 0, 0]} scale={[1, 1, 0.6]} renderOrder={10} />

      <mesh geometry={geos.upperArm} material={shellMat} position={[0.47, 0.80, 0]} rotation={[0, 0, 0.12]} renderOrder={10} />
      <mesh geometry={geos.upperArm} material={shellMat} position={[-0.47, 0.80, 0]} rotation={[0, 0, -0.12]} renderOrder={10} />

      <mesh geometry={geos.forearm} material={shellMat} position={[0.55, 0.18, 0.02]} rotation={[0, 0, 0.06]} renderOrder={10} />
      <mesh geometry={geos.forearm} material={shellMat} position={[-0.55, 0.18, 0.02]} rotation={[0, 0, -0.06]} renderOrder={10} />

      <mesh geometry={geos.hand} material={shellMat} position={[0.58, -0.18, 0.03]} scale={[0.8, 1.2, 0.5]} renderOrder={10} />
      <mesh geometry={geos.hand} material={shellMat} position={[-0.58, -0.18, 0.03]} scale={[0.8, 1.2, 0.5]} renderOrder={10} />

      <mesh geometry={geos.thigh} material={shellMat} position={[0.16, -0.72, 0]} renderOrder={10} />
      <mesh geometry={geos.thigh} material={shellMat} position={[-0.16, -0.72, 0]} renderOrder={10} />

      <mesh geometry={geos.shin} material={shellMat} position={[0.16, -1.40, 0]} renderOrder={10} />
      <mesh geometry={geos.shin} material={shellMat} position={[-0.16, -1.40, 0]} renderOrder={10} />

      <mesh geometry={geos.foot} material={shellMat} position={[0.16, -1.82, 0.06]} scale={[0.8, 0.45, 1.6]} renderOrder={10} />
      <mesh geometry={geos.foot} material={shellMat} position={[-0.16, -1.82, 0.06]} scale={[0.8, 0.45, 1.6]} renderOrder={10} />

      {/* Thyroid */}
      <group
        position={[0, 1.225, 0.09]}
        ref={(el) => { organGroupRefs.current.thyroid = el; }}
      >
        <mesh geometry={geos.thyroidLobe} material={organMats.thyroid} position={[0.035, 0.005, -0.01]} rotation={[0, 0, -0.35]} renderOrder={0} />
        <mesh geometry={geos.thyroidLobe} material={organMats.thyroid} position={[-0.035, 0.005, -0.01]} rotation={[0, 0, 0.35]} renderOrder={0} />
        <mesh geometry={geos.thyroidIsthmus} material={organMats.thyroid} position={[0, -0.01, 0]} renderOrder={0} />
        <sprite material={haloMats.thyroid} scale={[0.22, 0.22, 0.22]} renderOrder={5} />
        <mesh geometry={geos.hitThyroid} material={hitMat} {...makeHandlers('thyroid')} />
      </group>

      {/* Lungs */}
      <group
        position={[0, 0.80, 0]}
        ref={(el) => { organGroupRefs.current.lungs = el; }}
      >
        <mesh ref={lungLeftRef} geometry={geos.lung} material={organMats.lungs} position={[0.15, 0, 0]} scale={[0.85, 1.55, 0.75]} renderOrder={0} />
        <mesh ref={lungRightRef} geometry={geos.lung} material={organMats.lungs} position={[-0.15, 0, 0]} scale={[0.85, 1.55, 0.75]} renderOrder={0} />
        <sprite material={haloMats.lungs} position={[0.15, 0, 0]} scale={[0.70, 0.70, 0.70]} renderOrder={5} />
        <sprite material={haloMats.lungs} position={[-0.15, 0, 0]} scale={[0.70, 0.70, 0.70]} renderOrder={5} />
        <mesh geometry={geos.hitLung} material={hitMat} position={[0.15, 0, 0]} {...makeHandlers('lungs')} />
        <mesh geometry={geos.hitLung} material={hitMat} position={[-0.15, 0, 0]} {...makeHandlers('lungs')} />
      </group>

      {/* Heart */}
      <group
        position={[0.05, 0.74, 0.08]}
        ref={(el) => { organGroupRefs.current.heart = el; }}
      >
        <mesh geometry={geos.heartVentricles} material={organMats.heart} rotation={[0.15, 0, -0.5]} renderOrder={0} />
        <mesh geometry={geos.aorta} material={organMats.heart} renderOrder={0} />
        <sprite material={haloMats.heart} scale={[0.45, 0.45, 0.45]} renderOrder={5} />
        <mesh geometry={geos.hitHeart} material={hitMat} {...makeHandlers('heart')} />
      </group>

      {/* Liver */}
      <group
        position={[-0.10, 0.42, 0.04]}
        ref={(el) => { organGroupRefs.current.liver = el; }}
      >
        <mesh geometry={geos.liver} material={organMats.liver} rotation={[0, 0, 0.25]} scale={[1.15, 0.55, 0.75]} renderOrder={0} />
        <sprite material={haloMats.liver} scale={[0.60, 0.60, 0.60]} renderOrder={5} />
        <mesh geometry={geos.hitLiver} material={hitMat} {...makeHandlers('liver')} />
      </group>

      {/* Stomach */}
      <group
        ref={(el) => { organGroupRefs.current.stomach = el; }}
      >
        <mesh geometry={geos.stomach} material={organMats.stomach} renderOrder={0} />
        <sprite material={haloMats.stomach} position={[0.14, 0.41, 0.07]} scale={[0.45, 0.45, 0.45]} renderOrder={5} />
        <mesh geometry={geos.hitStomach} material={hitMat} position={[0.14, 0.41, 0.07]} {...makeHandlers('stomach')} />
      </group>

      {/* Pancreas */}
      <group
        position={[0.04, 0.27, 0]}
        ref={(el) => { organGroupRefs.current.pancreas = el; }}
      >
        <mesh geometry={geos.pancreas} material={organMats.pancreas} rotation={[0, 0, 1.45]} renderOrder={0} />
        <sprite material={haloMats.pancreas} scale={[0.35, 0.35, 0.35]} renderOrder={5} />
        <mesh geometry={geos.hitPancreas} material={hitMat} {...makeHandlers('pancreas')} />
      </group>

      {/* Kidneys */}
      <group
        position={[0, 0.22, -0.09]}
        ref={(el) => { organGroupRefs.current.kidneys = el; }}
      >
        <mesh geometry={geos.kidney} material={organMats.kidneys} position={[0.13, 0, 0]} rotation={[0, 0, 0.2]} scale={[0.75, 1.25, 0.6]} renderOrder={0} />
        <mesh geometry={geos.kidney} material={organMats.kidneys} position={[-0.13, 0, 0]} rotation={[0, 0, -0.2]} scale={[0.75, 1.25, 0.6]} renderOrder={0} />
        <sprite material={haloMats.kidneys} position={[0.13, 0, 0]} scale={[0.30, 0.30, 0.30]} renderOrder={5} />
        <sprite material={haloMats.kidneys} position={[-0.13, 0, 0]} scale={[0.30, 0.30, 0.30]} renderOrder={5} />
        <mesh geometry={geos.hitKidney} material={hitMat} position={[0.13, 0, 0]} {...makeHandlers('kidneys')} />
        <mesh geometry={geos.hitKidney} material={hitMat} position={[-0.13, 0, 0]} {...makeHandlers('kidneys')} />
      </group>

      {/* Intestines */}
      <group
        ref={(el) => { organGroupRefs.current.intestines = el; }}
      >
        <mesh geometry={geos.intestines} material={organMats.intestines} renderOrder={0} />
        <sprite material={haloMats.intestines} position={[0, -0.02, 0.04]} scale={[0.65, 0.65, 0.65]} renderOrder={5} />
        <mesh geometry={geos.hitIntestines} material={hitMat} position={[0, -0.02, 0.04]} {...makeHandlers('intestines')} />
      </group>

      {/* Bones */}
      <group
        ref={(el) => { organGroupRefs.current.bones = el; }}
      >
        <mesh geometry={geos.spine} material={organMats.bones} renderOrder={0} />
        {geos.vertebraePositions.map((pos, idx) => (
          <mesh
            key={idx}
            geometry={geos.vertebra}
            material={organMats.bones}
            position={[pos.x, pos.y, pos.z]}
            scale={[1.3, 0.7, 1]}
            renderOrder={0}
          />
        ))}
        <mesh geometry={geos.clavicleL} material={organMats.bones} renderOrder={0} />
        <mesh geometry={geos.clavicleR} material={organMats.bones} renderOrder={0} />
        <mesh geometry={geos.hitBones} material={hitMat} position={[0, 0.48, -0.13]} {...makeHandlers('bones')} />
      </group>

      {/* Blood */}
      <group
        ref={(el) => { organGroupRefs.current.blood = el; }}
      >
        {geos.vessels.map((geo, idx) => (
          <mesh key={idx} geometry={geo} material={organMats.blood} renderOrder={0} />
        ))}
        <mesh geometry={geos.hitBlood} material={hitMat} position={[-0.05, 0.35, -0.04]} {...makeHandlers('blood')} />
      </group>

      {/* Hover label */}
      {showHoverLabel && hovered && (
        <Html
          position={[hoverCenter[0], hoverCenter[1] + labelOffset, hoverCenter[2]]}
          center
          style={{ pointerEvents: 'none' }}
        >
          <div className="hover-tooltip">{ORGANS[hovered].label[lang]}</div>
        </Html>
      )}
    </group>
  );
}
