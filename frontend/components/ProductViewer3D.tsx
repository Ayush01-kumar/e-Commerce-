"use client";
import { Canvas } from "@react-three/fiber";
import {
  Stage,
  OrbitControls,
  Environment,
  ContactShadows,
  useGLTF,
  RoundedBox,
  Lightformer,
  Center,
} from "@react-three/drei";
import { Component, ReactNode, useMemo, useState, useEffect } from "react";
import { Mesh, MeshStandardMaterial } from "three";
import { Photo, Product } from "./store";
type Props = { p: Product; color: string };
function Loaded({ path, color }: { path: string; color: string }) {
  const { scene } = useGLTF(path);
  const clone = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((o) => {
      if (o instanceof Mesh && o.material instanceof MeshStandardMaterial) {
        o.material = o.material.clone();
        o.material.color.set(color);
      }
    });
    return copy;
  }, [scene, color]);
  return <primitive object={clone} />;
}
function Model({ p, color }: Props) {
  const type = p.model3dType;
  function block(
    w: number,
    h: number,
    d: number,
    x = 0,
    y = 0,
    z = 0,
    tint = color,
  ) {
    return (
      <RoundedBox
        args={[w, h, d]}
        radius={Math.min(0.085, w / 3, h / 3, d / 3)}
        position={[x, y, z]}
      >
        <meshStandardMaterial color={tint} roughness={0.42} />
      </RoundedBox>
    );
  }
  const sides = [-1, 1];
  if (type.endsWith(".glb")) return <Loaded path={type} color={color} />;
  if (type === "chair")
    return (
      <>
        {block(2, 0.42, 1.8)}
        {block(2, 1.6, 0.36, 0, 0.9, -0.74)}
        {sides.map((i) => (
          <group key={i}>
            {block(0.25, 0.6, 1.65, i * 0.9, 0.4)}
            {sides.map((j) => (
              <group key={j}>
                {block(0.14, 1, 0.14, i * 0.78, -0.65, j * 0.72, "#875d43")}
              </group>
            ))}
          </group>
        ))}
      </>
    );
  if (type === "phone")
    return (
      <>
        {block(1.42, 2.76, 0.17)}
        {block(1.34, 2.68, 0.04, 0, 0, -0.09, "#101622")}
        {block(0.56, 0.99, 0.09, -0.35, 0.74, 0.1)}
        {[0.54, 0.95].map((y) => (
          <mesh
            key={y}
            rotation={[Math.PI / 2, 0, 0]}
            position={[-0.35, y, 0.16]}
          >
            <cylinderGeometry args={[0.18, 0.18, 0.07, 48]} />
            <meshStandardMaterial color="#121826" metalness={0.7} />
          </mesh>
        ))}
      </>
    );
  if (type === "glasses")
    return (
      <>
        {block(0.34, 0.08, 0.1)}
        {sides.map((i) => (
          <group key={i} position={[i * 0.73, 0, 0]}>
            <mesh>
              <torusGeometry args={[0.6, 0.055, 16, 64]} />
              <meshStandardMaterial color={color} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.58, 0.58, 0.025, 64]} />
              <meshStandardMaterial color="#152337" transparent opacity={0.7} />
            </mesh>
            {block(0.08, 0.1, 1.8, i * 0.6, 0, -0.87)}
          </group>
        ))}
      </>
    );
  if (type === "bottle")
    return (
      <>
        <mesh>
          <cylinderGeometry args={[0.62, 0.62, 2, 64]} />
          <meshStandardMaterial color={color} />
        </mesh>
        {block(0.55, 0.4, 0.55, 0, 1.18, 0, "#ddd")}
      </>
    );
  if (type === "book")
    return (
      <>
        {block(1.55, 2.3, 0.32, 0, 0, 0, "ivory")}
        {block(0.14, 2.4, 0.42, -0.78)}
        {sides.map((i) => (
          <group key={i}>{block(1.65, 2.4, 0.055, 0, 0, i * 0.18)}</group>
        ))}
      </>
    );
  return (
    <>
      {block(2, 1.5, 2)}
      {block(2.1, 0.28, 2.1, 0, 0.78, 0)}
    </>
  );
}
class Boundary extends Component<{ children: ReactNode; fallback: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
export default function ProductViewer3D({ p, color }: Props) {
  const [web, set] = useState(false),
    [spin, rotate] = useState(false),
    [zoom, magnify] = useState(1),
    [key, reset] = useState(0),
    [photo, toggle] = useState(false);
  useEffect(() => {
    try {
      set(!!document.createElement("canvas").getContext("webgl2"));
    } catch {}
  }, []);
  const fallback = (
    <div
      className="tilt"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.transform =
          "rotateY(" +
          ((e.clientX - r.left) / r.width - 0.5) * 32 +
          "deg) rotateX(" +
          (0.5 - (e.clientY - r.top) / r.height) * 24 +
          "deg)";
      }}
      onPointerLeave={(e) => (e.currentTarget.style.transform = "")}
    >
      <Photo src={p.imageUrl} alt={p.title} />
    </div>
  );
  const model = web && p.model3dType !== "photo";
  return (
    <div className="viewer">
      {!model || photo ? (
        fallback
      ) : (
        <Boundary fallback={fallback}>
          <Canvas
            key={key}
            dpr={[1, 2]}
            camera={{ position: [2, 1.5, 6], fov: 38 }}
          >
            <Environment resolution={64}>
              <Lightformer position={[0, 4, 3]} scale={8} intensity={3} />
            </Environment>
            <Stage
              environment={null}
              adjustCamera={false}
              shadows={false}
              intensity={0.6}
            >
              <Center>
                <group scale={zoom}>
                  <Model p={p} color={color} />
                </group>
              </Center>
            </Stage>
            <ContactShadows
              position={[0, -1.65, 0]}
              opacity={0.32}
              scale={9}
              blur={2}
            />
            <OrbitControls
              makeDefault
              enablePan={false}
              minDistance={3}
              maxDistance={10}
              autoRotate={spin}
            />
          </Canvas>
        </Boundary>
      )}
      <div className="tools">
        {model ? (
          <>
            <button onClick={() => toggle(!photo)}>
              {photo ? "360° View" : "Photo"}
            </button>
            {!photo && (
              <>
                <button onClick={() => rotate(!spin)}>
                  {spin ? "Pause" : "Rotate"}
                </button>
                <button onClick={() => magnify(zoom === 1 ? 1.25 : 1)}>
                  Zoom
                </button>
                <button
                  onClick={() => {
                    reset(key + 1);
                    rotate(false);
                    magnify(1);
                  }}
                >
                  Reset Camera
                </button>
              </>
            )}
          </>
        ) : (
          <span>Tilt view</span>
        )}
      </div>
    </div>
  );
}
