"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { CharacterModel } from "@/components/character/CharacterModel";
import type { CharacterViewProps } from "@/components/character/characterTypes";

function CameraRig({ variant }: { variant: "hero" | "companion" }) {
  const { camera } = useThree();
  const hero = variant === "hero";

  useFrame(() => {
    camera.position.set(hero ? 0.02 : 0.06, hero ? 1.02 : 0.96, hero ? 3.55 : 3.2);
    camera.lookAt(0, hero ? 0.88 : 0.88, 0);
  });

  return null;
}

export default function CharacterCanvas({
  pose = "stand",
  walking = false,
  showChair = false,
  cue = "welcome",
  variant = "hero",
  stride = 0,
  reducedMotion = false,
}: CharacterViewProps) {
  const hero = variant === "hero";

  return (
    <Canvas
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{
        position: hero ? [0.02, 1.02, 3.55] : [0.06, 0.96, 3.2],
        fov: hero ? 34 : 32,
      }}
      shadows
      frameloop="always"
      style={{ width: "100%", height: "100%" }}
    >
      <CameraRig variant={variant} />
      <hemisphereLight args={["#FFF7F0", "#E7D2C4", 0.9]} />
      <ambientLight intensity={0.48} />
      <directionalLight
        position={[2.2, 4.1, 3.4]}
        intensity={1.45}
        color="#FFF4EA"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-2.4, 1.7, 1.8]} intensity={0.34} color="#F3C7A8" />
      <directionalLight position={[1.1, 1.5, -2.1]} intensity={0.22} color="#F8E7D8" />
      <CharacterModel
        pose={pose}
        walking={walking}
        showChair={showChair}
        cue={cue}
        variant={variant}
        stride={stride}
        reducedMotion={reducedMotion}
      />
      <ContactShadows
        position={[0, 0.01, 0]}
        opacity={0.34}
        scale={hero ? 8 : 3.2}
        blur={2.4}
        far={2.4}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[hero ? 3.4 : 1.1, 32]} />
        <shadowMaterial transparent opacity={0.12} />
      </mesh>
    </Canvas>
  );
}
