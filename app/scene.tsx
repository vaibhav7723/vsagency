"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
function Stars() {
  const g = useRef<Group>(null!);
  useFrame(({ clock, pointer }) => {
    g.current.rotation.z = clock.elapsedTime * 0.014;
    g.current.rotation.y = pointer.x * 0.15;
  });
  return (
    <group ref={g}>
      {Array.from({ length: 90 }, (_, i) => (
        <mesh
          key={i}
          position={[
            Math.sin(i * 384) * 4,
            Math.sin(i * 53) * 4,
            Math.sin(i) * 2,
          ]}
        >
          <sphereGeometry args={[0.004 + (i % 5) * 0.002, 5, 5]} />
          <meshBasicMaterial color="#418aff" />
        </mesh>
      ))}
    </group>
  );
}
export default function Scene() {
  return (
    <Canvas dpr={1}>
      <Stars />
    </Canvas>
  );
}
