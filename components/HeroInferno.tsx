'use client';

import { Component, type ReactNode, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { HERO } from '@/lib/content';

export interface TorchState {
  x: number;
  y: number;
  vel: number;
  flash: number;
  dim: number;
  radius: number;
  waveX: number;
  waveY: number;
  waveT: number;
  burstId: number;
  burstX: number;
  burstY: number;
}

export function createTorchState(): TorchState {
  return {
    x: 0.5,
    y: 0.55,
    vel: 0,
    flash: 0,
    dim: 0,
    radius: 0.46,
    waveX: 0.5,
    waveY: 0.5,
    waveT: 1,
    burstId: 0,
    burstX: 0.5,
    burstY: 0.5,
  };
}

const FIRE_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FIRE_FRAGMENT = `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uTex;
  uniform float uHasTex;
  uniform float uTexAspect;
  uniform float uViewAspect;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uVel;
  uniform float uFlash;
  uniform float uDim;
  uniform float uRadius;
  uniform vec2 uWave;
  uniform float uWaveT;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 3; i++) {
      v += amp * noise(p);
      p *= 2.03;
      amp *= 0.5;
    }
    return v;
  }

  vec2 coverUv(vec2 uv) {
    float r = uViewAspect / uTexAspect;
    vec2 c = uv - 0.5;
    if (r > 1.0) c.y /= r;
    else c.x *= r;
    return c + 0.5;
  }

  void main() {
    vec2 uv = vUv;
    vec2 auv = vec2(uv.x * uViewAspect, uv.y);
    vec2 am = vec2(uMouse.x * uViewAspect, uMouse.y);
    vec2 aw = vec2(uWave.x * uViewAspect, uWave.y);

    float md = distance(auv, am);
    float ang = atan(auv.y - am.y, auv.x - am.x);
    float tongue = fbm(vec2(ang * 1.7 + uTime * 0.55, md * 3.4 - uTime * 0.85));
    float mdw = md + (tongue - 0.5) * uRadius * (0.5 + uVel * 0.35);
    float torch = smoothstep(uRadius * 1.15, uRadius * 0.16, mdw);
    torch *= 0.9 + 0.1 * fbm(vec2(uTime * 1.4, ang + 3.3));

    float waveR = uWaveT * 1.5;
    float band = distance(auv, aw) - waveR;
    float ring = exp(-band * band * 240.0) * (1.0 - uWaveT);

    float n1 = fbm(vec2(uv.x * 3.1, uv.y * 2.3 - uTime * 0.22));
    float n2 = fbm(vec2(uv.x * 6.7 + 17.3, uv.y * 4.9 - uTime * 0.55));

    float amp = 0.006 + uVel * 0.024 + torch * 0.009 + uFlash * 0.012 + ring * 0.05;
    vec2 duv = uv + vec2(n1 - 0.5, n2 - 0.5) * amp;
    vec2 toWave = auv - aw;
    float wl = max(length(toWave), 0.0001);
    duv += (toWave / wl) * ring * 0.028;

    vec3 tex;
    if (uHasTex > 0.5) {
      tex = texture2D(uTex, coverUv(duv)).rgb;
    } else {
      float g = n1 * 0.6 + n2 * 0.4;
      tex = mix(vec3(0.10, 0.045, 0.02), vec3(0.91, 0.365, 0.016), pow(g, 2.6)) * 0.55;
    }

    float breath = 0.09 + 0.028 * fbm(vec2(uTime * 0.32, 7.7));
    float vis = clamp(breath + torch * (1.0 - breath) + uFlash * 1.1, 0.0, 1.0);
    vis *= 1.0 - uDim * 0.92;

    vec3 dark = vec3(0.040, 0.031, 0.027) + vec3(0.13, 0.045, 0.012) * n1 * 0.4 * (1.0 - uDim * 0.7);
    vec3 col = mix(dark, tex, vis);

    float edgeGlow = torch * (1.0 - torch);
    col += vec3(0.95, 0.42, 0.06) * edgeGlow * (0.5 + uVel * 0.9) * (1.0 - uDim);
    col += vec3(1.0, 0.66, 0.30) * ring * 0.5;
    col *= 1.0 + torch * uVel * 0.32;

    vec2 vc = uv - 0.5;
    col *= 1.0 - smoothstep(0.42, 0.98, dot(vc, vc)) * 0.42;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function FirePlane({ torch }: { torch: TorchState }) {
  const { viewport, size } = useThree();

  const uniforms = useMemo(
    () => ({
      uTex: { value: null as THREE.Texture | null },
      uHasTex: { value: 0 },
      uTexAspect: { value: 16 / 9 },
      uViewAspect: { value: 1 },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.45) },
      uVel: { value: 0 },
      uFlash: { value: 0 },
      uDim: { value: 0 },
      uRadius: { value: 0.46 },
      uWave: { value: new THREE.Vector2(0.5, 0.5) },
      uWaveT: { value: 1 },
    }),
    [],
  );

  useEffect(() => {
    let disposed = false;
    let videoTexture: THREE.VideoTexture | null = null;
    let imageTexture: THREE.Texture | null = null;

    const apply = (texture: THREE.Texture, aspect: number) => {
      if (disposed) return;
      texture.colorSpace = THREE.SRGBColorSpace;
      uniforms.uTex.value = texture;
      uniforms.uTexAspect.value = aspect;
      uniforms.uHasTex.value = 1;
    };

    new THREE.TextureLoader().load(HERO.image.src, (texture) => {
      if (disposed) {
        texture.dispose();
        return;
      }
      imageTexture = texture;
      const img = texture.image as { width: number; height: number };
      if (!videoTexture) apply(texture, img.width / img.height);
    });

    const video = document.createElement('video');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = HERO.video.src;

    const onPlaying = () => {
      if (disposed || !video.videoWidth) return;
      videoTexture = new THREE.VideoTexture(video);
      apply(videoTexture, video.videoWidth / video.videoHeight);
    };

    video.addEventListener('playing', onPlaying);
    void video.play().catch(() => {});

    return () => {
      disposed = true;
      video.removeEventListener('playing', onPlaying);
      video.pause();
      video.removeAttribute('src');
      video.load();
      if (videoTexture) videoTexture.dispose();
      if (imageTexture) imageTexture.dispose();
    };
  }, [uniforms]);

  useFrame((_, delta) => {
    uniforms.uTime.value += Math.min(delta, 0.05);
    uniforms.uMouse.value.set(torch.x, 1 - torch.y);
    uniforms.uVel.value = torch.vel;
    uniforms.uFlash.value = torch.flash;
    uniforms.uDim.value = torch.dim;
    uniforms.uRadius.value = torch.radius;
    uniforms.uWave.value.set(torch.waveX, 1 - torch.waveY);
    uniforms.uWaveT.value = torch.waveT;
    uniforms.uViewAspect.value = size.width / size.height;
  });

  return (
    <mesh scale={[viewport.width, viewport.height, 1]} renderOrder={0}>
      <planeGeometry />
      <shaderMaterial
        vertexShader={FIRE_VERTEX}
        fragmentShader={FIRE_FRAGMENT}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

function useEmberSprite() {
  return useMemo(() => {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255,232,194,1)');
    g.addColorStop(0.35, 'rgba(232,93,4,0.85)');
    g.addColorStop(1, 'rgba(232,93,4,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);
}

function Embers({ torch, count }: { torch: TorchState; count: number }) {
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.PointsMaterial>(null);
  const sprite = useEmberSprite();
  const { viewport } = useThree();
  const burstSeen = useRef(0);
  const writeHead = useRef(0);

  const { positions, speeds, phases, vels } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    const vels = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = -6 + Math.pow(Math.random(), 2) * 13;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
      speeds[i] = 0.55 + Math.random() * 1.5;
      phases[i] = Math.random() * Math.PI * 2;
    }
    return { positions, speeds, phases, vels };
  }, [count]);

  useFrame((state, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const arr = pts.geometry.attributes.position.array as Float32Array;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const vw = viewport.width;
    const vh = viewport.height;
    const px = (torch.x - 0.5) * vw;
    const py = (0.5 - torch.y) * vh;
    const stoke = 1 + torch.vel * 2.4;
    const radius = 3.4;

    if (torch.burstId !== burstSeen.current) {
      burstSeen.current = torch.burstId;
      const bx = (torch.burstX - 0.5) * vw;
      const by = (0.5 - torch.burstY) * vh;
      const n = Math.min(90, count);
      for (let k = 0; k < n; k++) {
        const i = writeHead.current;
        writeHead.current = (writeHead.current + 1) % count;
        const a = Math.random() * Math.PI * 2;
        const s = 1.6 + Math.random() * 4.6;
        arr[i * 3] = bx + (Math.random() - 0.5) * 0.4;
        arr[i * 3 + 1] = by + (Math.random() - 0.5) * 0.4;
        arr[i * 3 + 2] = (Math.random() - 0.5) * 2;
        vels[i * 2] = Math.cos(a) * s;
        vels[i * 2 + 1] = Math.sin(a) * s + 1.4;
      }
    }

    for (let i = 0; i < count; i++) {
      let vx = vels[i * 2];
      let vy = vels[i * 2 + 1];
      const x = arr[i * 3];
      const y = arr[i * 3 + 1];
      const dx = x - px;
      const dy = y - py;
      const d2 = dx * dx + dy * dy;
      if (d2 < radius * radius) {
        const d = Math.sqrt(d2) + 0.001;
        const f = (1 - d / radius) * (2.2 + torch.vel * 30);
        vx += (dx / d) * f * dt;
        vy += ((dy / d) * f + (1 - d / radius) * 3.6) * dt;
      }
      vx *= 1 - 1.7 * dt;
      vy *= 1 - 1.7 * dt;
      arr[i * 3] = x + (vx + Math.sin(t * 0.6 + phases[i]) * 0.26) * dt;
      arr[i * 3 + 1] = y + (vy + speeds[i] * stoke) * dt;
      vels[i * 2] = vx;
      vels[i * 2 + 1] = vy;
      if (arr[i * 3 + 1] > vh * 0.65 || Math.abs(arr[i * 3]) > vw * 0.65) {
        arr[i * 3] = (Math.random() - 0.5) * vw * 1.15;
        arr[i * 3 + 1] = -vh * 0.62;
        vels[i * 2] = 0;
        vels[i * 2 + 1] = 0;
      }
    }
    pts.geometry.attributes.position.needsUpdate = true;

    if (materialRef.current) {
      materialRef.current.opacity = Math.min(1, 0.78 + torch.flash * 0.25 + torch.vel * 0.1) * (1 - torch.dim * 0.7);
    }
  });

  return (
    <points ref={pointsRef} renderOrder={1}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={materialRef}
        map={sprite}
        size={0.21}
        sizeAttenuation
        transparent
        depthWrite={false}
        depthTest={false}
        blending={THREE.AdditiveBlending}
        opacity={0.78}
      />
    </points>
  );
}

class InfernoBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface HeroInfernoProps {
  torch: TorchState;
  mobile: boolean;
  paused: boolean;
}

export default function HeroInferno({ torch, mobile, paused }: HeroInfernoProps) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-base">
      <InfernoBoundary>
        <Canvas
          gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
          dpr={[1, mobile ? 1.5 : 1.75]}
          camera={{ position: [0, 0, 12], fov: 50 }}
          frameloop={paused ? 'never' : 'always'}
          onCreated={({ gl }) => gl.setClearColor('#0A0807')}
        >
          <FirePlane torch={torch} />
          <Embers torch={torch} count={mobile ? 120 : 240} />
        </Canvas>
      </InfernoBoundary>
    </div>
  );
}
