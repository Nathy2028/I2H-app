import { Canvas, useFrame } from '@react-three/fiber/native';
import { useRef } from 'react';
import type { Mesh } from 'three';
import { colores } from '../tema';

// Prueba técnica de la spec 04 (tarea 1 del plan): un cubo que gira. Se reemplaza por el plano en la tarea 5.
function Cubo() {
  const cubo = useRef<Mesh>(null);
  useFrame((_, delta) => {
    if (cubo.current) cubo.current.rotation.y += delta;
  });
  return (
    <mesh ref={cubo} rotation={[0.5, 0, 0]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshLambertMaterial color={colores.primario} />
    </mesh>
  );
}

export function Mapa3D() {
  return (
    <Canvas style={{ height: 300 }} camera={{ position: [0, 0, 3] }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[2, 3, 4]} intensity={2} />
      <Cubo />
    </Canvas>
  );
}
