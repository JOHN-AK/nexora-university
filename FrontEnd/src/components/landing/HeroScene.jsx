import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Large Flowing Energy Ribbon Component
 * Uses TubeGeometry along CatmullRomCurve3 with custom animated material/pulse
 */
function EnergyRibbon({ curvePoints, color, speed, tubeRadius }) {
  const meshRef = useRef();

  const curve = useMemo(() => {
    const pts = curvePoints.map(p => new THREE.Vector3(...p));
    return new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);
  }, [curvePoints]);

  const geometry = useMemo(() => {
    return new THREE.TubeGeometry(curve, 120, tubeRadius, 16, true);
  }, [curve, tubeRadius]);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * speed * 0.1;
      meshRef.current.rotation.x += delta * speed * 0.05;
    }
  });

  return (
    <mesh ref={meshRef} geometry={geometry} castShadow receiveShadow>
      <meshPhysicalMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.6}
        roughness={0.2}
        metalness={0.8}
        clearcoat={1}
        clearcoatRoughness={0.1}
        transparent
        opacity={0.75}
        wireframe={false}
      />
    </mesh>
  );
}

/**
 * Animated Neural Network & Travelling Light Pulses Component
 */
function NeuralNetwork({ reducedMotion }) {
  const pointsRef = useRef();
  const linesRef = useRef();
  const pulsesRef = useRef();
  const groupRef = useRef();

  const nodeCount = 70;
  const pulseCount = 15;

  const { positions, connections, pulseData } = useMemo(() => {
    const pos = [];
    const conn = [];
    const pData = [];
    const rangeX = 12;
    const rangeY = 8;
    const rangeZ = 5;

    for (let i = 0; i < nodeCount; i++) {
      const x = (Math.random() - 0.5) * rangeX;
      const y = (Math.random() - 0.5) * rangeY;
      const z = (Math.random() - 0.5) * rangeZ;
      pos.push(x, y, z);
    }

    const connList = [];
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        const dx = pos[i * 3] - pos[j * 3];
        const dy = pos[i * 3 + 1] - pos[j * 3 + 1];
        const dz = pos[i * 3 + 2] - pos[j * 3 + 2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (dist < 2.8) {
          connList.push({
            p1: new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]),
            p2: new THREE.Vector3(pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2]),
          });
          conn.push(
            pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2],
            pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2]
          );
        }
      }
    }

    for (let k = 0; k < pulseCount; k++) {
      if (connList.length === 0) break;
      const randConn = connList[Math.floor(Math.random() * connList.length)];
      pData.push({
        p1: randConn.p1,
        p2: randConn.p2,
        progress: Math.random(),
        speed: 0.3 + Math.random() * 0.5,
      });
    }

    return {
      positions: new Float32Array(pos),
      connections: new Float32Array(conn),
      pulseData: pData,
    };
  }, []);

  const ribbon1Points = [
    [-6, -3, -2],
    [-2, 3, 1],
    [3, -2, 2],
    [6, 2, -1],
    [2, -4, -3],
    [-6, -3, -2]
  ];

  const ribbon2Points = [
    [5, 4, -3],
    [1, -3, 0],
    [-4, 2, 2],
    [-5, -2, -1],
    [0, 3, 3],
    [5, 4, -3]
  ];

  const ribbon3Points = [
    [0, -5, -2],
    [-4, 0, 1],
    [-1, 4, -2],
    [4, 1, 2],
    [5, -3, 0],
    [0, -5, -2]
  ];

  useFrame((state, delta) => {
    const { pointer, clock } = state;
    const time = clock.getElapsedTime();

    if (groupRef.current) {
      if (!reducedMotion) {
        const targetRotY = pointer.x * 0.3 + time * 0.02;
        const targetRotX = -pointer.y * 0.3 + Math.sin(time * 0.1) * 0.05;
        groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, 0.04);
        groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, 0.04);
      } else {
        groupRef.current.rotation.y = time * 0.02;
      }
    }

    if (pulsesRef.current) {
      const pulsePositions = [];
      pulseData.forEach((pulse) => {
        if (!reducedMotion) {
          pulse.progress += delta * pulse.speed;
          if (pulse.progress > 1) pulse.progress = 0;
        }
        const currentPos = new THREE.Vector3().lerpVectors(pulse.p1, pulse.p2, pulse.progress);
        pulsePositions.push(currentPos.x, currentPos.y, currentPos.z);
      });

      const attr = pulsesRef.current.geometry.attributes.position;
      if (attr) {
        attr.array.set(pulsePositions);
        attr.needsUpdate = true;
      }
    }
  });

  return (
    <group ref={groupRef}>
      <EnergyRibbon curvePoints={ribbon1Points} color="#2563eb" speed={0.8} tubeRadius={0.12} />
      <EnergyRibbon curvePoints={ribbon2Points} color="#06b6d4" speed={1.0} tubeRadius={0.09} />
      <EnergyRibbon curvePoints={ribbon3Points} color="#4338ca" speed={0.6} tubeRadius={0.15} />

      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.08}
          color="#93c5fd"
          transparent
          opacity={0.85}
          sizeAttenuation
        />
      </points>

      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[connections, 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color="#3b82f6"
          transparent
          opacity={0.2}
        />
      </lineSegments>

      <points ref={pulsesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array(pulseData.length * 3), 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.22}
          color="#60a5fa"
          transparent
          opacity={0.95}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

export const HeroScene = ({ reducedMotion }) => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden"
    >
      <Canvas
        camera={{ position: [0, 0, 7.5], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#05060a']} />
        <ambientLight intensity={0.8} />
        <directionalLight position={[8, 12, 8]} intensity={2.2} color="#ffffff" />
        <pointLight position={[-8, -8, -5]} intensity={1.2} color="#2563eb" />
        <Environment preset="city" />
        <NeuralNetwork reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
};
