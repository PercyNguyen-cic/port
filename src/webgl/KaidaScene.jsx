import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import layout from '../data/kaida.json';
import { motion } from '../lib/motionStore';

/*
  Kaida, alive. The painting is split into layers (one per figure, plus the bead string,
  a hair curl and the dress), each drawn on a finely divided plane. The vertex shader bends
  every plane in "image space" (pixels of the 4700 x 2000 painting, y pointing down), so
  layers that belong to the same figure share one rig and stay glued together.

  Per layer rig:
    anchor     where the figure is planted (feet / neck); sway grows with height above it
    sway       how far the top drifts side to side (px), like grass
    breath     how far the top rises and falls (px)
    rope       a travelling wave from ropeAnchor (bead string, hair curl), in px per 1000px
    hem        flutter below hemStart (dress hem)
    pulse      heartbeat scale around the anchor (the red circle)
    depth      how much it follows the cursor and drifts on scroll (0 = far, 1 = near)
*/
const RIGHT = { anchor: [3700, 2000], sway: 13, freq: 0.42, phase: 1.3, breath: 10, depth: 0.6, lean: 26 };
const LEFT = { anchor: [560, 1960], sway: 16, freq: 0.55, phase: 2.4, breath: 9, depth: 0.95, lean: 34 };
const MID = { anchor: [1500, 2000], sway: 10, freq: 0.36, phase: 0.2, breath: 8, depth: 0.35, lean: 18 };

const RIGS = {
  circle: { anchor: [1700, 1000], pulse: 0.018, depth: 0.12 },
  mid: MID,
  lock: { ...MID, ropeAnchor: [2420, 680], rope: 22, ropeK: 4.2 },
  rightBack: { ...RIGHT, depth: 0.45 },
  right: RIGHT,
  beads: { ...MID, depth: 0.5, ropeAnchor: [2750, 160], rope: 34, ropeK: 2.6 },
  rightTop: RIGHT,
  left: LEFT,
  dress: { ...LEFT, hem: 12, hemStart: 1450 },
};

const vertex = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uDrift;
  uniform vec2 uAnchor;
  uniform float uSway, uFreq, uPhase, uBreath, uLean;
  uniform vec2 uRopeAnchor;
  uniform float uRope, uRopeK;
  uniform float uHem, uHemStart;
  uniform float uPulse;
  uniform float uDepth;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vec2 p = vec2(w.x, -w.y);            // painting pixels, y down
    vec2 rel = p - uAnchor;
    float above = max(0.0, -rel.y) / 2000.0;
    float t = uTime;
    vec2 d = vec2(0.0);

    // Sway and lean toward the cursor: bends more the higher up you go.
    float bend = pow(above, 1.6);
    d.x += (uSway * sin(t * uFreq + uPhase) + uLean * uMouse.x) * bend;
    // Breathing: the top lifts and settles.
    d.y -= uBreath * (0.5 + 0.5 * sin(t * 1.15 + uPhase)) * above;

    // Rope: a wave travelling away from its anchor.
    if (uRope > 0.0) {
      vec2 r = p - uRopeAnchor;
      float dist = length(r) / 1000.0;
      float ph = t * 0.85 - dist * uRopeK + uPhase;
      d.x += uRope * dist * sin(ph);
      d.y += uRope * 0.45 * dist * cos(ph * 1.3);
    }

    // Hem flutter.
    if (uHem > 0.0) {
      float below = clamp((p.y - uHemStart) / 420.0, 0.0, 1.0);
      d.x += uHem * below * sin(t * 1.6 + p.y * 0.012 + p.x * 0.004);
    }

    // Heartbeat pulse.
    if (uPulse > 0.0) {
      float beat = pow(abs(sin(t * 1.25)), 14.0) + 0.5 * pow(abs(sin(t * 1.25 + 0.5)), 20.0);
      d += rel * uPulse * beat;
    }

    // Depth: cursor parallax and scroll drift (near layers move more).
    d.x += uMouse.x * uDepth * 70.0;
    d.y += uMouse.y * uDepth * 36.0;
    d.y -= uDrift * uDepth * 420.0;

    w.x += d.x;
    w.y -= d.y;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    gl_FragColor = vec4(c.rgb, c.a * uOpacity);
  }
`;

function Layer({ meta, texture, order, shared }) {
  const rig = RIGS[meta.name] || {};
  const material = useMemo(() => {
    // Pass the painting's colours straight through: this shader writes no colour-space conversion.
    texture.colorSpace = THREE.NoColorSpace;
    texture.anisotropy = 4;
    return new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uMap: { value: texture },
        uOpacity: shared.uOpacity,
        uTime: shared.uTime,
        uMouse: shared.uMouse,
        uDrift: shared.uDrift,
        uAnchor: { value: new THREE.Vector2(...(rig.anchor || [0, 0])) },
        uSway: { value: rig.sway || 0 },
        uFreq: { value: rig.freq || 0.5 },
        uPhase: { value: rig.phase || 0 },
        uBreath: { value: rig.breath || 0 },
        uLean: { value: rig.lean || 0 },
        uRopeAnchor: { value: new THREE.Vector2(...(rig.ropeAnchor || [0, 0])) },
        uRope: { value: rig.rope || 0 },
        uRopeK: { value: rig.ropeK || 3 },
        uHem: { value: rig.hem || 0 },
        uHemStart: { value: rig.hemStart || 99999 },
        uPulse: { value: rig.pulse || 0 },
        uDepth: { value: rig.depth || 0 },
      },
    });
  }, [texture, rig, shared]);

  // Dense enough that bends look smooth: roughly one vertex every 25 painting pixels.
  const segX = Math.max(8, Math.round(meta.w / 25));
  const segY = Math.max(8, Math.round(meta.h / 25));

  return (
    <mesh position={[meta.x + meta.w / 2, -(meta.y + meta.h / 2), 0]} renderOrder={order} frustumCulled={false} material={material}>
      <planeGeometry args={[meta.w, meta.h, segX, segY]} />
    </mesh>
  );
}

function Rig({ onReady }) {
  const urls = layout.layers.map((l) => `/media/kaida/${l.name}.webp`);
  const textures = useLoader(THREE.TextureLoader, urls);
  const { camera, size, gl } = useThree();
  const shared = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2() },
      uDrift: { value: 0 },
      uOpacity: { value: 0 },
    }),
    []
  );
  const mouse = useRef({ x: 0, y: 0 });
  const ready = useRef(false);

  useFrame((state, delta) => {
    const W = layout.width;
    const H = layout.height;
    // The frame has the painting's own shape, so show all of it (contain, never crop).
    const aspect = size.width / size.height;
    let viewW = W;
    let viewH = W / aspect;
    if (viewH < H) {
      viewH = H;
      viewW = H * aspect;
    }
    // Orthographic frustum edges are relative to the camera, so move the camera, then size the frame.
    camera.manual = true;
    camera.zoom = 1;
    camera.position.set(W / 2, -H / 2, 10);
    camera.rotation.set(0, 0, 0); // R3F aims new cameras at the origin; keep this one looking straight ahead
    camera.left = -viewW / 2;
    camera.right = viewW / 2;
    camera.top = viewH / 2;
    camera.bottom = -viewH / 2;
    camera.updateProjectionMatrix();

    const k = 1 - Math.exp(-delta * 2.5);
    mouse.current.x += ((motion.mouse.x - 0.5) * 2 - mouse.current.x) * k;
    mouse.current.y += (-(motion.mouse.y - 0.5) * 2 - mouse.current.y) * k;
    shared.uTime.value += delta;
    shared.uMouse.value.set(mouse.current.x, mouse.current.y);
    // Scroll drift, relative to where the piece sits on screen: near layers slide a little past far ones.
    const vh = window.innerHeight || 1;
    const r = gl.domElement.getBoundingClientRect();
    const off = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
    shared.uDrift.value += (-off * 0.05 - shared.uDrift.value) * k;
    shared.uOpacity.value = Math.min(1, shared.uOpacity.value + delta * 1.5);
    if (!ready.current && shared.uOpacity.value >= 1) {
      ready.current = true;
      onReady?.();
    }
  });

  return layout.layers.map((meta, i) => <Layer key={meta.name} meta={meta} texture={textures[i]} order={i} shared={shared} />);
}

/** Kaida's three figures, cut out and moving in her gallery frame. Renders only while on screen. */
export default function KaidaScene() {
  const [live, setLive] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const box = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(box.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box} className={`kaida-canvas${live ? ' is-live' : ''}`} aria-hidden="true">
      <Canvas
        frameloop={onScreen ? 'always' : 'never'}
        orthographic
        camera={{ position: [layout.width / 2, -layout.height / 2, 10], near: 0.1, far: 100, zoom: 1 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, premultipliedAlpha: false, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <Rig onReady={() => setLive(true)} />
        </Suspense>
      </Canvas>
    </div>
  );
}
