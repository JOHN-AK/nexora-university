import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Procedural Wireframe Magenta & Red Waves Background Component
 * Built with React Three Fiber & Three.js
 */
function WireframeWaves({ reducedMotion }) {
  const groupRef = useRef();

  // Create multiple flowing wave surfaces with different geometries & curves
  const waveCount = 4;
  const curves = useMemo(() => {
    const list = [];
    for (let i = 0; i < waveCount; i++) {
      const points = [];
      const width = 12;
      const segments = 35;
      const zOffset = (i - waveCount / 2) * 1.8 - 2.0;

      for (let j = 0; j <= segments; j++) {
        const x = (j / segments - 0.5) * width;
        const y = Math.sin(j * 0.4 + i) * 1.2;
        const z = zOffset + Math.cos(j * 0.3 + i * 2) * 0.8;
        points.push(new THREE.Vector3(x, y, z));
      }

      const curve = new THREE.CatmullRomCurve3(points);
      list.push({ curve, index: i });
    }
    return list;
  }, []);

  // Additional particle field for atmospheric depth
  const particlesRef = useRef();
  const particleCount = 120;
  const particlePositions = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      pos[i] = (Math.random() - 0.5) * 16;
      pos[i + 1] = (Math.random() - 0.5) * 10;
      pos[i + 2] = (Math.random() - 0.5) * 8 - 2;
    }
    return pos;
  }, []);

  useFrame((state) => {
    const { pointer, clock } = state;
    const time = clock.getElapsedTime();

    if (groupRef.current) {
      if (!reducedMotion) {
        // Mouse parallax influence on group rotation
        const targetRotY = pointer.x * 0.25;
        const targetRotX = -pointer.y * 0.25;
        groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, 0.04);
        groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, 0.04);
      } else {
        groupRef.current.rotation.y = time * 0.02;
      }
    }

    if (particlesRef.current && !reducedMotion) {
      particlesRef.current.rotation.y = time * 0.03;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.5, 1]}>
      {curves.map(({ curve, index }) => {
        const tubeRadius = 0.03 + index * 0.01;
        const color = index % 2 === 0 ? '#ec4899' : '#f43f5e'; // magenta and crimson red
        const emissive = index % 2 === 0 ? '#be185d' : '#9f1239';

        return (
          <mesh key={index} position={[0, (index - 1.5) * 0.8, index * -0.5]}>
            <tubeGeometry args={[curve, 80, tubeRadius, 8, false]} />
            <meshStandardMaterial
              color={color}
              emissive={emissive}
              emissiveIntensity={0.8}
              wireframe={true}
              transparent={true}
              opacity={0.65}
            />
          </mesh>
        );
      })}

      {/* Atmospheric glowing particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.06}
          color="#f472b6"
          transparent
          opacity={0.7}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

export function LoginScene3D() {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none z-0">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: false }}
      >
        <color attach="background" args={['#000000']} />
        <ambientLight intensity={0.6} />
        <pointLight position={[5, 5, 5]} intensity={1.5} color="#ec4899" />
        <pointLight position={[-5, -5, 2]} intensity={1.2} color="#8b5cf6" />
        <WireframeWaves />
      </Canvas>
    </div>
  );
};
