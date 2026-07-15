'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const vertexShader =  `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader =  `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uIntensity;
  uniform vec2 uResolution;

  float hash(vec2 p) {
    p = fract(p * vec2(443.897, 441.423));
    p += dot(p, p.yx + 19.19);
    return fract((p.x + p.y) * p.x);
  }

  void main() {
    vec2 coord = gl_FragCoord.xy;
    float n1 = hash(coord + uTime * 53.7);
    float n2 = hash(coord * 1.7 - uTime * 31.3);
    float grain = mix(n1, n2, 0.5);

    vec3 tint = vec3(1.0, 0.86, 0.72);

    vec2 c = vUv - 0.5;
    float vig = smoothstep(0.15, 0.85, dot(c, c) * 2.0);
    float amt = uIntensity * (0.55 + vig * 0.85);

    gl_FragColor = vec4(tint * grain * amt, grain * amt);
  }
`;

function GrainPlane({ reduced }: { reduced: boolean }) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0.075 },
      uResolution: { value: new THREE.Vector2(1, 1) },
    }),
    [],
  );

  useFrame((state) => {
    if (reduced || !materialRef.current) return;
    materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthTest={false}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

export default function GrainOverlay() {
  const reduced = useReducedMotion();

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-grain mix-blend-screen"
    >
      <Canvas
        gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
        dpr={[1, 1.5]}
        frameloop={reduced ? 'demand' : 'always'}
        orthographic
        camera={{ position: [0, 0, 1] }}
      >
        <GrainPlane reduced={reduced} />
      </Canvas>
    </div>
  );
}
