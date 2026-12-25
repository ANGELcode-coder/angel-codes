"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { Object3D, type Group, type InstancedMesh } from "three";
import type { CharacterPose, StageCue } from "@/components/character/characterTypes";

const SKIN = "#A06745";
const SKIN_DEEP = "#7A4A32";
const SKIN_BLUSH = "#B56A52";
const HAIR = "#2C1A12";
const HAIR_SOFT = "#3E2618";
const HOODIE = "#6B3A28";
const HOODIE_DEEP = "#542C1E";
const HOODIE_RIB = "#5A3122";
const JEANS = "#1C2430";
const JEANS_DEEP = "#121820";
const SNEAKER = "#F7F4EE";
const SOLE = "#D9D4CB";
const HEADPHONE = "#F4F1EB";
const HEADPHONE_PAD = "#E6E0D6";
const STUD = "#E8C872";
const CHAIR = "#4F46E5";
const CHAIR_BACK = "#C2410C";
const CHAIR_LEG = "#312E81";
const LIP = "#8A4638";

interface CharacterModelProps {
  pose: CharacterPose;
  walking: boolean;
  showChair: boolean;
  cue: StageCue;
  variant: "hero" | "companion";
  stride: number;
  reducedMotion: boolean;
}

function lerp(current: number, target: number, alpha: number) {
  return current + (target - current) * alpha;
}

function AfroCurls() {
  const mesh = useRef<InstancedMesh>(null);
  const curls = useMemo(() => {
    const items: Array<{ position: [number, number, number]; scale: number }> = [];
    const count = 280;
    for (let i = 0; i < count; i += 1) {
      const t = i / (count - 1);
      const yUnit = 1 - t * 1.72;
      const radius = Math.sqrt(Math.max(0, 1 - yUnit * yUnit));
      const theta = i * 2.399963;
      const x = Math.cos(theta) * radius * 0.36;
      const y = yUnit * 0.3 + 0.1;
      const z = Math.sin(theta) * radius * 0.33;
      const faceWindow = z > 0.06 && y < 0.2 && y > -0.12 && Math.abs(x) < 0.17;
      const neckWindow = y < -0.14 && z > -0.02;
      if (faceWindow || neckWindow) continue;
      items.push({
        position: [x, y, z - 0.01],
        scale: 0.82 + (i % 6) * 0.07,
      });
    }
    for (let i = 0; i < 90; i += 1) {
      const t = i / 89;
      const yUnit = 0.85 - t * 1.35;
      const radius = Math.sqrt(Math.max(0.08, 1 - yUnit * yUnit));
      const theta = i * 2.399963 + 0.7;
      const x = Math.cos(theta) * radius * 0.28;
      const y = yUnit * 0.26 + 0.1;
      const z = Math.sin(theta) * radius * 0.26;
      if (z > 0.04 && y < 0.18 && Math.abs(x) < 0.15) continue;
      items.push({
        position: [x, y, z],
        scale: 0.7 + (i % 4) * 0.06,
      });
    }
    return items;
  }, []);

  useLayoutEffect(() => {
    const instanced = mesh.current;
    if (!instanced) return;
    const dummy = new Object3D();
    curls.forEach((curl, index) => {
      dummy.position.set(...curl.position);
      dummy.scale.setScalar(curl.scale);
      dummy.updateMatrix();
      instanced.setMatrixAt(index, dummy.matrix);
    });
    instanced.instanceMatrix.needsUpdate = true;
  }, [curls]);

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, curls.length]} castShadow>
      <sphereGeometry args={[0.052, 8, 6]} />
      <meshStandardMaterial color={HAIR} roughness={0.92} />
    </instancedMesh>
  );
}

function FrontBraid({ side }: { side: -1 | 1 }) {
  const beads = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  return (
    <group position={[side * 0.028, 0.175, 0.188]}>
      {beads.map((index) => (
        <mesh
          key={index}
          position={[
            side * (0.018 + index * 0.01),
            -index * 0.038,
            0.01 - index * 0.002,
          ]}
          rotation={[0.12, 0, side * 0.12]}
          castShadow
        >
          <capsuleGeometry args={[0.018, 0.028, 5, 8]} />
          <meshStandardMaterial
            color={index % 2 === 0 ? "#4A2C1C" : "#5A3824"}
            roughness={0.72}
          />
        </mesh>
      ))}
    </group>
  );
}

function OpenHand({ side }: { side: -1 | 1 }) {
  return (
    <group>
      <mesh castShadow scale={[1.15, 0.78, 0.9]}>
        <sphereGeometry args={[0.055, 14, 12]} />
        <meshStandardMaterial color={SKIN} roughness={0.48} />
      </mesh>
      {[-0.028, -0.01, 0.01, 0.028].map((offset) => (
        <mesh
          key={offset}
          position={[side * 0.01, -0.01, 0.04 + Math.abs(offset) * 0.15]}
          rotation={[1.15, 0, side * offset * 8]}
          castShadow
        >
          <capsuleGeometry args={[0.009, 0.038, 4, 8]} />
          <meshStandardMaterial color={SKIN} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[side * 0.034, 0.004, 0.01]} rotation={[0.2, 0, side * 0.9]}>
        <capsuleGeometry args={[0.01, 0.028, 4, 8]} />
        <meshStandardMaterial color={SKIN_DEEP} roughness={0.5} />
      </mesh>
    </group>
  );
}

export function CharacterModel({
  pose,
  walking,
  showChair,
  cue,
  variant,
  stride,
  reducedMotion,
}: CharacterModelProps) {
  const root = useRef<Group>(null);
  const hips = useRef<Group>(null);
  const torso = useRef<Group>(null);
  const head = useRef<Group>(null);
  const leftArm = useRef<Group>(null);
  const rightArm = useRef<Group>(null);
  const leftForearm = useRef<Group>(null);
  const rightForearm = useRef<Group>(null);
  const leftHand = useRef<Group>(null);
  const rightHand = useRef<Group>(null);
  const leftLeg = useRef<Group>(null);
  const rightLeg = useRef<Group>(null);
  const leftShin = useRef<Group>(null);
  const rightShin = useRef<Group>(null);
  const chair = useRef<Group>(null);

  useFrame((state, delta) => {
    const alpha = 1 - Math.exp(-delta * 8);
    const t = state.clock.elapsedTime;
    const sitting = pose === "sit" || pose === "welcome";
    const welcoming = pose === "welcome";
    const isWalking = walking || pose === "walk";

    let targetX = 0;
    let targetFacing = 0.12;
    if (variant === "hero") {
      if (cue === "enter" || cue === "greet") {
        targetX = 1.15;
        targetFacing = cue === "enter" ? 0.62 : 0.08;
      } else {
        targetX = 0.04;
        targetFacing = cue === "toChair" ? -0.55 : 0.04;
      }
    }

    if (root.current) {
      const travelAlpha =
        cue === "enter" || cue === "toChair" ? 1 - Math.exp(-delta * 1.15) : alpha;
      root.current.position.x = lerp(
        root.current.position.x,
        variant === "hero" ? targetX : 0,
        reducedMotion ? 1 : travelAlpha
      );
      root.current.rotation.y = lerp(
        root.current.rotation.y,
        targetFacing,
        reducedMotion ? 1 : alpha
      );
    }

    const walkPhase = reducedMotion ? 0 : Math.sin(t * 7.4 + stride);
    const swing = isWalking && !reducedMotion ? walkPhase : 0;
    const bob = isWalking && !reducedMotion ? Math.abs(Math.sin(t * 7.4)) * 0.03 : 0;

    if (hips.current) {
      hips.current.position.y = lerp(hips.current.position.y, sitting ? 0.5 : 0.82 + bob, alpha);
    }
    if (torso.current) {
      torso.current.rotation.x = lerp(torso.current.rotation.x, sitting ? 0.06 : 0.02, alpha);
      torso.current.position.y = lerp(
        torso.current.position.y,
        reducedMotion ? 0 : Math.sin(t * 1.6) * 0.006,
        alpha
      );
    }
    if (head.current) {
      head.current.rotation.y = lerp(
        head.current.rotation.y,
        welcoming ? 0 : Math.sin(t * 0.7) * 0.035,
        alpha
      );
      head.current.rotation.x = lerp(head.current.rotation.x, welcoming ? -0.03 : 0.015, alpha);
    }

    const leftLegTarget = sitting ? -1.38 : swing * 0.58;
    const rightLegTarget = sitting ? -1.38 : -swing * 0.58;
    if (leftLeg.current) leftLeg.current.rotation.x = lerp(leftLeg.current.rotation.x, leftLegTarget, alpha);
    if (rightLeg.current) rightLeg.current.rotation.x = lerp(rightLeg.current.rotation.x, rightLegTarget, alpha);
    if (leftShin.current) {
      leftShin.current.rotation.x = lerp(
        leftShin.current.rotation.x,
        sitting ? 1.42 : Math.max(0, -swing) * 0.42,
        alpha
      );
    }
    if (rightShin.current) {
      rightShin.current.rotation.x = lerp(
        rightShin.current.rotation.x,
        sitting ? 1.42 : Math.max(0, swing) * 0.42,
        alpha
      );
    }

    const armSwing = isWalking && !reducedMotion ? swing * 0.42 : 0;
    if (leftArm.current) {
      leftArm.current.rotation.x = lerp(
        leftArm.current.rotation.x,
        welcoming ? -0.72 : sitting ? -0.28 : -armSwing,
        alpha
      );
      leftArm.current.rotation.z = lerp(leftArm.current.rotation.z, welcoming ? -0.95 : 0.14, alpha);
    }
    if (rightArm.current) {
      rightArm.current.rotation.x = lerp(
        rightArm.current.rotation.x,
        welcoming ? -0.72 : sitting ? -0.28 : armSwing,
        alpha
      );
      rightArm.current.rotation.z = lerp(rightArm.current.rotation.z, welcoming ? 0.95 : -0.14, alpha);
    }
    if (leftForearm.current) {
      leftForearm.current.rotation.x = lerp(
        leftForearm.current.rotation.x,
        welcoming ? -0.18 : sitting ? -0.42 : -0.16,
        alpha
      );
      leftForearm.current.rotation.y = lerp(leftForearm.current.rotation.y, welcoming ? -0.2 : 0, alpha);
    }
    if (rightForearm.current) {
      rightForearm.current.rotation.x = lerp(
        rightForearm.current.rotation.x,
        welcoming ? -0.18 : sitting ? -0.42 : -0.16,
        alpha
      );
      rightForearm.current.rotation.y = lerp(rightForearm.current.rotation.y, welcoming ? 0.2 : 0, alpha);
    }
    if (leftHand.current) {
      leftHand.current.rotation.x = lerp(leftHand.current.rotation.x, welcoming ? -1.05 : 0.05, alpha);
      leftHand.current.rotation.z = lerp(leftHand.current.rotation.z, welcoming ? -0.25 : 0.06, alpha);
    }
    if (rightHand.current) {
      rightHand.current.rotation.x = lerp(rightHand.current.rotation.x, welcoming ? -1.05 : 0.05, alpha);
      rightHand.current.rotation.z = lerp(rightHand.current.rotation.z, welcoming ? 0.25 : -0.06, alpha);
    }
    if (chair.current) {
      const visible = showChair ? 1 : 0.001;
      chair.current.scale.setScalar(lerp(chair.current.scale.x, visible, alpha));
      chair.current.visible = showChair || chair.current.scale.x > 0.05;
    }
  });

  return (
    <group ref={root} position={variant === "hero" ? [-1.55, 0, 0] : [0, 0, 0]}>
      <group ref={chair} position={[0.02, 0, -0.18]} scale={showChair ? 1 : 0.001}>
        <RoundedBox args={[0.7, 0.08, 0.54]} radius={0.03} position={[0, 0.5, 0]} castShadow>
          <meshStandardMaterial color={CHAIR} roughness={0.42} />
        </RoundedBox>
        <RoundedBox args={[0.7, 0.58, 0.08]} radius={0.03} position={[0, 0.84, -0.24]} castShadow>
          <meshStandardMaterial color={CHAIR_BACK} roughness={0.4} />
        </RoundedBox>
        {[
          [-0.26, 0.24, 0.18],
          [0.26, 0.24, 0.18],
          [-0.26, 0.24, -0.18],
          [0.26, 0.24, -0.18],
        ].map((position) => (
          <mesh key={position.join("-")} position={position as [number, number, number]} castShadow>
            <cylinderGeometry args={[0.028, 0.028, 0.48, 12]} />
            <meshStandardMaterial color={CHAIR_LEG} roughness={0.45} />
          </mesh>
        ))}
      </group>

      <group ref={hips} position={[0, 0.82, 0]}>
        <mesh castShadow scale={[1.15, 0.85, 0.95]}>
          <sphereGeometry args={[0.16, 20, 16]} />
          <meshStandardMaterial color={JEANS} roughness={0.62} />
        </mesh>

        <group ref={leftLeg} position={[-0.1, -0.04, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.062, 0.3, 6, 12]} />
            <meshStandardMaterial color={JEANS} roughness={0.64} />
          </mesh>
          <group ref={leftShin} position={[0, -0.44, 0]}>
            <mesh position={[0, -0.2, 0]} castShadow>
              <capsuleGeometry args={[0.054, 0.26, 6, 12]} />
              <meshStandardMaterial color={JEANS_DEEP} roughness={0.64} />
            </mesh>
            <mesh position={[0.01, -0.38, 0.06]} castShadow>
              <capsuleGeometry args={[0.05, 0.12, 6, 10]} />
              <meshStandardMaterial color={SNEAKER} roughness={0.36} />
            </mesh>
            <mesh position={[0.01, -0.425, 0.06]}>
              <capsuleGeometry args={[0.052, 0.12, 6, 10]} />
              <meshStandardMaterial color={SOLE} roughness={0.5} />
            </mesh>
          </group>
        </group>

        <group ref={rightLeg} position={[0.1, -0.04, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.062, 0.3, 6, 12]} />
            <meshStandardMaterial color={JEANS} roughness={0.64} />
          </mesh>
          <group ref={rightShin} position={[0, -0.44, 0]}>
            <mesh position={[0, -0.2, 0]} castShadow>
              <capsuleGeometry args={[0.054, 0.26, 6, 12]} />
              <meshStandardMaterial color={JEANS_DEEP} roughness={0.64} />
            </mesh>
            <mesh position={[-0.01, -0.38, 0.06]} castShadow>
              <capsuleGeometry args={[0.05, 0.12, 6, 10]} />
              <meshStandardMaterial color={SNEAKER} roughness={0.36} />
            </mesh>
            <mesh position={[-0.01, -0.425, 0.06]}>
              <capsuleGeometry args={[0.052, 0.12, 6, 10]} />
              <meshStandardMaterial color={SOLE} roughness={0.5} />
            </mesh>
          </group>
        </group>

        <group ref={torso} position={[0, 0.3, 0]}>
          <mesh castShadow scale={[1.08, 1, 0.92]}>
            <capsuleGeometry args={[0.21, 0.32, 8, 16]} />
            <meshStandardMaterial color={HOODIE} roughness={0.74} />
          </mesh>
          <mesh position={[0, -0.18, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.225, 0.08, 20]} />
            <meshStandardMaterial color={HOODIE_RIB} roughness={0.8} />
          </mesh>
          <RoundedBox args={[0.22, 0.12, 0.04]} radius={0.02} position={[0, -0.06, 0.19]} castShadow>
            <meshStandardMaterial color={HOODIE_DEEP} roughness={0.76} />
          </RoundedBox>
          <mesh position={[0, 0.22, -0.1]} scale={[1.25, 0.85, 0.8]} castShadow>
            <sphereGeometry args={[0.18, 18, 14]} />
            <meshStandardMaterial color={HOODIE_DEEP} roughness={0.76} />
          </mesh>
          <mesh position={[-0.05, 0.1, 0.19]} rotation={[0.18, 0, 0.08]}>
            <capsuleGeometry args={[0.01, 0.18, 4, 8]} />
            <meshStandardMaterial color={HOODIE_DEEP} roughness={0.7} />
          </mesh>
          <mesh position={[0.05, 0.1, 0.19]} rotation={[0.18, 0, -0.08]}>
            <capsuleGeometry args={[0.01, 0.18, 4, 8]} />
            <meshStandardMaterial color={HOODIE_DEEP} roughness={0.7} />
          </mesh>
          <mesh position={[-0.05, -0.01, 0.2]}>
            <sphereGeometry args={[0.014, 10, 8]} />
            <meshStandardMaterial color={HOODIE_RIB} roughness={0.65} />
          </mesh>
          <mesh position={[0.05, -0.01, 0.2]}>
            <sphereGeometry args={[0.014, 10, 8]} />
            <meshStandardMaterial color={HOODIE_RIB} roughness={0.65} />
          </mesh>

          <mesh position={[0, 0.3, 0.06]} rotation={[Math.PI / 2.4, 0, 0]}>
            <torusGeometry args={[0.115, 0.02, 12, 28, Math.PI]} />
            <meshStandardMaterial color={HEADPHONE} roughness={0.36} />
          </mesh>
          <mesh position={[-0.155, 0.22, 0.16]} rotation={[0.2, 0.15, 1.15]} castShadow>
            <cylinderGeometry args={[0.078, 0.078, 0.046, 22]} />
            <meshStandardMaterial color={HEADPHONE} roughness={0.32} />
          </mesh>
          <mesh position={[-0.155, 0.22, 0.182]} rotation={[0.2, 0.15, 1.15]}>
            <cylinderGeometry args={[0.052, 0.052, 0.018, 18]} />
            <meshStandardMaterial color={HEADPHONE_PAD} roughness={0.55} />
          </mesh>
          <mesh position={[0.155, 0.22, 0.16]} rotation={[0.2, -0.15, -1.15]} castShadow>
            <cylinderGeometry args={[0.078, 0.078, 0.046, 22]} />
            <meshStandardMaterial color={HEADPHONE} roughness={0.32} />
          </mesh>
          <mesh position={[0.155, 0.22, 0.182]} rotation={[0.2, -0.15, -1.15]}>
            <cylinderGeometry args={[0.052, 0.052, 0.018, 18]} />
            <meshStandardMaterial color={HEADPHONE_PAD} roughness={0.55} />
          </mesh>

          <group ref={leftArm} position={[-0.26, 0.12, 0]}>
            <mesh position={[0, -0.15, 0]} castShadow>
              <capsuleGeometry args={[0.062, 0.2, 6, 12]} />
              <meshStandardMaterial color={HOODIE} roughness={0.74} />
            </mesh>
            <group ref={leftForearm} position={[0, -0.32, 0]}>
              <mesh position={[0, -0.13, 0]} castShadow>
                <capsuleGeometry args={[0.056, 0.18, 6, 12]} />
                <meshStandardMaterial color={HOODIE_DEEP} roughness={0.74} />
              </mesh>
              <mesh position={[0, -0.24, 0]}>
                <cylinderGeometry args={[0.058, 0.058, 0.045, 12]} />
                <meshStandardMaterial color={HOODIE_RIB} roughness={0.82} />
              </mesh>
              <group ref={leftHand} position={[0, -0.29, 0.015]}>
                <OpenHand side={-1} />
              </group>
            </group>
          </group>

          <group ref={rightArm} position={[0.26, 0.12, 0]}>
            <mesh position={[0, -0.15, 0]} castShadow>
              <capsuleGeometry args={[0.062, 0.2, 6, 12]} />
              <meshStandardMaterial color={HOODIE} roughness={0.74} />
            </mesh>
            <group ref={rightForearm} position={[0, -0.32, 0]}>
              <mesh position={[0, -0.13, 0]} castShadow>
                <capsuleGeometry args={[0.056, 0.18, 6, 12]} />
                <meshStandardMaterial color={HOODIE_DEEP} roughness={0.74} />
              </mesh>
              <mesh position={[0, -0.24, 0]}>
                <cylinderGeometry args={[0.058, 0.058, 0.045, 12]} />
                <meshStandardMaterial color={HOODIE_RIB} roughness={0.82} />
              </mesh>
              <group ref={rightHand} position={[0, -0.29, 0.015]}>
                <OpenHand side={1} />
              </group>
            </group>
          </group>

          <mesh position={[0, 0.3, 0.01]} castShadow>
            <cylinderGeometry args={[0.058, 0.064, 0.09, 16]} />
            <meshStandardMaterial color={SKIN} roughness={0.48} />
          </mesh>

          <group ref={head} position={[0, 0.54, 0.01]}>
            <mesh castShadow scale={[0.96, 1.05, 0.94]}>
              <sphereGeometry args={[0.205, 32, 24]} />
              <meshStandardMaterial color={SKIN} roughness={0.46} />
            </mesh>
            <mesh position={[0, 0.12, -0.1]} scale={[1.2, 1.08, 1.05]}>
              <sphereGeometry args={[0.22, 20, 16]} />
              <meshStandardMaterial color={HAIR} roughness={0.9} />
            </mesh>
            <mesh position={[-0.22, 0.06, -0.08]} scale={[1.05, 1.12, 1]}>
              <sphereGeometry args={[0.16, 16, 12]} />
              <meshStandardMaterial color={HAIR_SOFT} roughness={0.9} />
            </mesh>
            <mesh position={[0.22, 0.06, -0.08]} scale={[1.05, 1.12, 1]}>
              <sphereGeometry args={[0.16, 16, 12]} />
              <meshStandardMaterial color={HAIR_SOFT} roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.04, -0.24]}>
              <sphereGeometry args={[0.18, 16, 12]} />
              <meshStandardMaterial color={HAIR} roughness={0.9} />
            </mesh>
            <mesh position={[-0.16, 0.16, 0.02]}>
              <sphereGeometry args={[0.1, 12, 10]} />
              <meshStandardMaterial color={HAIR} roughness={0.9} />
            </mesh>
            <mesh position={[0.16, 0.16, 0.02]}>
              <sphereGeometry args={[0.1, 12, 10]} />
              <meshStandardMaterial color={HAIR} roughness={0.9} />
            </mesh>
            <AfroCurls />
            <FrontBraid side={-1} />
            <FrontBraid side={1} />
            <mesh position={[0, 0.195, 0.168]} rotation={[0.45, 0, 0]}>
              <boxGeometry args={[0.012, 0.1, 0.012]} />
              <meshStandardMaterial color={SKIN} roughness={0.5} />
            </mesh>

            <mesh position={[-0.205, -0.01, 0.02]} castShadow>
              <sphereGeometry args={[0.038, 12, 10]} />
              <meshStandardMaterial color={SKIN} roughness={0.5} />
            </mesh>
            <mesh position={[0.205, -0.01, 0.02]} castShadow>
              <sphereGeometry args={[0.038, 12, 10]} />
              <meshStandardMaterial color={SKIN} roughness={0.5} />
            </mesh>

            <mesh position={[-0.07, 0.038, 0.178]} scale={[1.15, 0.82, 0.7]}>
              <sphereGeometry args={[0.036, 16, 12]} />
              <meshStandardMaterial color="#F7F1EA" roughness={0.22} />
            </mesh>
            <mesh position={[0.07, 0.038, 0.178]} scale={[1.15, 0.82, 0.7]}>
              <sphereGeometry args={[0.036, 16, 12]} />
              <meshStandardMaterial color="#F7F1EA" roughness={0.22} />
            </mesh>
            <mesh position={[-0.068, 0.034, 0.202]}>
              <sphereGeometry args={[0.026, 14, 12]} />
              <meshStandardMaterial color="#241610" roughness={0.25} />
            </mesh>
            <mesh position={[0.068, 0.034, 0.202]}>
              <sphereGeometry args={[0.026, 14, 12]} />
              <meshStandardMaterial color="#241610" roughness={0.25} />
            </mesh>
            <mesh position={[-0.062, 0.04, 0.214]}>
              <sphereGeometry args={[0.007, 8, 8]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.12} />
            </mesh>
            <mesh position={[0.078, 0.04, 0.214]}>
              <sphereGeometry args={[0.007, 8, 8]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.12} />
            </mesh>
            <mesh position={[-0.074, 0.078, 0.168]} rotation={[0.1, 0, 0.18]}>
              <capsuleGeometry args={[0.007, 0.046, 4, 8]} />
              <meshStandardMaterial color={HAIR} roughness={0.7} />
            </mesh>
            <mesh position={[0.074, 0.078, 0.168]} rotation={[0.1, 0, -0.18]}>
              <capsuleGeometry args={[0.007, 0.046, 4, 8]} />
              <meshStandardMaterial color={HAIR} roughness={0.7} />
            </mesh>
            <mesh position={[0, -0.01, 0.195]} rotation={[0.15, 0, 0]} scale={[0.85, 1, 0.8]}>
              <sphereGeometry args={[0.028, 12, 10]} />
              <meshStandardMaterial color={SKIN_DEEP} roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.068, 0.182]} rotation={[0.2, 0, Math.PI]}>
              <torusGeometry args={[0.058, 0.012, 8, 22, Math.PI]} />
              <meshStandardMaterial color={LIP} roughness={0.38} />
            </mesh>
            <mesh position={[-0.1, -0.02, 0.15]}>
              <sphereGeometry args={[0.032, 10, 8]} />
              <meshStandardMaterial color={SKIN_BLUSH} roughness={0.55} transparent opacity={0.38} />
            </mesh>
            <mesh position={[0.1, -0.02, 0.15]}>
              <sphereGeometry args={[0.032, 10, 8]} />
              <meshStandardMaterial color={SKIN_BLUSH} roughness={0.55} transparent opacity={0.38} />
            </mesh>
            <mesh position={[-0.2, -0.03, 0.08]}>
              <sphereGeometry args={[0.016, 10, 8]} />
              <meshStandardMaterial color={STUD} roughness={0.22} metalness={0.45} />
            </mesh>
            <mesh position={[0.2, -0.03, 0.08]}>
              <sphereGeometry args={[0.016, 10, 8]} />
              <meshStandardMaterial color={STUD} roughness={0.22} metalness={0.45} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
