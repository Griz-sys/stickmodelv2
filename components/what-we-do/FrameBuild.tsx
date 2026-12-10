"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";

// Scroll-driven steel frame. `progress` (0..1) is split into 6 equal steps:
// 0 drawing sheet, 1 grids + levels, 2 columns, 3 beams, 4 bracing + roof, 5 QA scan.
const STEPS = 6;
const XS = [-6, -3, 0, 3, 6];
const ZS = [-3.75, -1.25, 1.25, 3.75];
const LEVELS = [0, 2.2, 4.4, 6.6];
const RIDGE = 8.4;
const TOP = RIDGE + 0.3;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const stepWindow = (p: number, step: number) => clamp01(p * STEPS - step);

type Member = {
  a: THREE.Vector3;
  len: number;
  q: THREE.Quaternion;
  w: number;
  color: string;
  start: number; // progress at which it starts growing
  end: number; // progress at which it is fully grown
  midY: number;
};

function buildMembers(): Member[] {
  const out: Member[] = [];
  const up = new THREE.Vector3(0, 1, 0);

  // Lays a batch of members out across one step, each growing over ~30% of it, staggered.
  const batch = (
    segs: [THREE.Vector3, THREE.Vector3][],
    step: number,
    w: number,
    color: string,
    from = 0,
    to = 1,
  ) => {
    segs.forEach(([a, b], k) => {
      const dir = b.clone().sub(a);
      const s = (step + from + (to - from) * 0.7 * (k / Math.max(1, segs.length))) / STEPS;
      out.push({
        a,
        len: dir.length(),
        q: new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize()),
        w,
        color,
        start: s,
        end: s + ((to - from) * 0.3) / STEPS,
        midY: (a.y + b.y) / 2,
      });
    });
  };
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // Step 1: grid lines (on the ground, extended past the frame)
  batch(
    [
      ...XS.map((x) => [v(x, 0, -5.5), v(x, 0, 5.5)] as [THREE.Vector3, THREE.Vector3]),
      ...ZS.map((z) => [v(-8, 0, z), v(8, 0, z)] as [THREE.Vector3, THREE.Vector3]),
    ],
    1,
    0.03,
    "#78716c",
    0,
    0.6,
  );

  // Step 2: columns
  const cols: [THREE.Vector3, THREE.Vector3][] = [];
  ZS.forEach((z) => XS.forEach((x) => cols.push([v(x, 0, z), v(x, LEVELS[3], z)])));
  batch(cols, 2, 0.16, "#E67E00");

  // Step 3: beams, one floor after another
  LEVELS.slice(1).forEach((y, li) => {
    const segs: [THREE.Vector3, THREE.Vector3][] = [];
    ZS.forEach((z) => XS.slice(1).forEach((x, i) => segs.push([v(XS[i], y, z), v(x, y, z)])));
    XS.forEach((x) => ZS.slice(1).forEach((z, i) => segs.push([v(x, y, ZS[i]), v(x, y, z)])));
    batch(segs, 3, 0.11, "#a8a29e", li / 3, (li + 1) / 3);
  });

  // Step 4: X-bracing in the end bays of the long walls, then the gable roof
  const braces: [THREE.Vector3, THREE.Vector3][] = [];
  [ZS[0], ZS[3]].forEach((z) =>
    [0, 3].forEach((bay) =>
      LEVELS.slice(0, 3).forEach((y, li) => {
        const x0 = XS[bay], x1 = XS[bay + 1], y1 = LEVELS[li + 1];
        braces.push([v(x0, y, z), v(x1, y1, z)], [v(x1, y, z), v(x0, y1, z)]);
      }),
    ),
  );
  batch(braces, 4, 0.06, "#fbbf24", 0, 0.5);
  const roof: [THREE.Vector3, THREE.Vector3][] = [];
  XS.forEach((x) => roof.push([v(x, LEVELS[3], ZS[0]), v(x, RIDGE, 0)], [v(x, LEVELS[3], ZS[3]), v(x, RIDGE, 0)]));
  roof.push([v(XS[0], RIDGE, 0), v(XS[4], RIDGE, 0)]);
  batch(roof, 4, 0.1, "#ea580c", 0.45, 1);

  return out;
}

// Plan drawing shown on the "sheet" in step 0: grid, beam lines, column squares.
function planGeometry() {
  const pts: number[] = [];
  const line = (x1: number, z1: number, x2: number, z2: number) => pts.push(x1, 0, z1, x2, 0, z2);
  XS.forEach((x) => line(x, -5, x, 5));
  ZS.forEach((z) => line(-7.5, z, 7.5, z));
  XS.forEach((x) =>
    ZS.forEach((z) => {
      const s = 0.25;
      line(x - s, z - s, x + s, z - s);
      line(x + s, z - s, x + s, z + s);
      line(x + s, z + s, x - s, z + s);
      line(x - s, z + s, x - s, z - s);
      line(x - s, z - s, x + s, z + s);
    }),
  );
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return g;
}

function levelGeometry() {
  const pts: number[] = [];
  LEVELS.slice(1).forEach((y) => {
    const [x0, x1, z0, z1] = [-7, 7, -4.75, 4.75];
    pts.push(x0, y, z0, x1, y, z0, x1, y, z0, x1, y, z1, x1, y, z1, x0, y, z1, x0, y, z1, x0, y, z0);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return g;
}

function Frame({ progress }: { progress: MotionValue<number> }) {
  const members = useMemo(() => buildMembers(), []);
  const materials = useMemo(
    () =>
      members.map(
        (m) =>
          new THREE.MeshStandardMaterial({
            color: m.color,
            emissive: m.color,
            emissiveIntensity: 0.15,
            roughness: 0.45,
            metalness: 0.3,
          }),
      ),
    [members],
  );
  const geometries = useMemo(() => {
    const map = new Map<number, THREE.BoxGeometry>();
    members.forEach((m) => {
      if (!map.has(m.w)) map.set(m.w, new THREE.BoxGeometry(m.w, 1, m.w).translate(0, 0.5, 0));
    });
    return map;
  }, [members]);
  const plan = useMemo(() => planGeometry(), []);
  const levels = useMemo(() => levelGeometry(), []);

  const refs = useRef<(THREE.Group | null)[]>([]);
  const sheetMat = useRef<THREE.MeshBasicMaterial>(null);
  const planMat = useRef<THREE.LineBasicMaterial>(null);
  const levelMat = useRef<THREE.LineBasicMaterial>(null);
  const scan = useRef<THREE.Mesh>(null);
  const scanMat = useRef<THREE.MeshBasicMaterial>(null);
  const smooth = useRef(0);
  const { camera, pointer } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    // Ease toward the scroll position so wheel jumps still animate smoothly.
    smooth.current = THREE.MathUtils.damp(smooth.current, progress.get(), 10, dt);
    const p = smooth.current;

    members.forEach((m, i) => {
      const g = refs.current[i];
      if (!g) return;
      const t = easeOut(clamp01((p - m.start) / (m.end - m.start)));
      g.visible = t > 0.001;
      g.scale.set(1, Math.max(0.0001, m.len * t), 1);
    });

    // Step 0: the drawing sheet is shown, then hands over to the grid in step 1.
    const sheetIn = clamp01(state.clock.elapsedTime / 1.2); // page opens on this step, so fade in on load
    const sheetOut = 1 - clamp01((p * STEPS - 1) * 1.5);
    if (sheetMat.current) sheetMat.current.opacity = 0.85 * sheetIn * sheetOut;
    if (planMat.current) planMat.current.opacity = sheetIn * sheetOut;

    // Level outlines: appear in step 1, fade to a faint guide once columns are up.
    const lv = stepWindow(p, 1) * (1 - 0.75 * stepWindow(p, 2.5));
    if (levelMat.current) levelMat.current.opacity = 0.6 * lv;

    // Step 5: a scan plane sweeps up the frame; members flash as it passes.
    const qa = stepWindow(p, 5);
    const scanY = -0.3 + qa * (TOP + 0.6);
    if (scan.current) scan.current.position.y = scanY;
    if (scanMat.current) scanMat.current.opacity = qa > 0 && qa < 1 ? 0.12 : 0;
    materials.forEach((mat, i) => {
      const flash = qa > 0 && qa < 1 ? Math.max(0, 1 - Math.abs(scanY - members[i].midY) / 0.8) : 0;
      mat.emissiveIntensity = 0.15 + flash * 1.6 + (qa >= 1 ? 0.1 : 0);
    });

    // Camera: top-down over the drawing, swinging to an orbiting 3/4 view as the frame builds.
    const lift = easeOut(clamp01(p * STEPS / 2.2));
    const elev = THREE.MathUtils.lerp(1.0, 0.4, lift);
    const az = 0.7 + p * 1.9 + pointer.x * 0.15 + state.clock.elapsedTime * 0.02;
    const r = THREE.MathUtils.lerp(30, 36, lift);
    const ly = THREE.MathUtils.lerp(0, 3.6, lift);
    camera.position.set(
      Math.cos(elev) * Math.sin(az) * r,
      ly + Math.sin(elev) * r + pointer.y * 0.8,
      Math.cos(elev) * Math.cos(az) * r,
    );
    camera.lookAt(look.set(0, ly + 0.6, 0));
  });

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.02}>
        <planeGeometry args={[17, 12]} />
        <meshBasicMaterial ref={sheetMat} color="#f5f0e8" transparent opacity={0} depthWrite={false} />
      </mesh>
      <lineSegments geometry={plan} position-y={0.01}>
        <lineBasicMaterial ref={planMat} color="#904D00" transparent opacity={0} />
      </lineSegments>
      <lineSegments geometry={levels}>
        <lineBasicMaterial ref={levelMat} color="#a8a29e" transparent opacity={0} />
      </lineSegments>

      {members.map((m, i) => (
        <group
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={m.a}
          quaternion={m.q}
          visible={false}
        >
          <mesh geometry={geometries.get(m.w)} material={materials[i]} />
        </group>
      ))}

      <mesh ref={scan} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[18, 13]} />
        <meshBasicMaterial
          ref={scanMat}
          color="#fbbf24"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export default function FrameBuild({ progress }: { progress: MotionValue<number> }) {
  return (
    <Canvas camera={{ fov: 35, position: [10, 14, 10] }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[8, 14, 6]} intensity={1.4} />
      <directionalLight position={[-10, 6, -8]} intensity={0.4} color="#fde68a" />
      <Frame progress={progress} />
    </Canvas>
  );
}
