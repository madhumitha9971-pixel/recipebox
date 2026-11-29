import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export default function DishStage3D({ imageUrl, title, ingredientCount = 5 }) {
  const containerRef = useRef(null);
  const [spinning, setSpinning] = useState(true);
  const spinningRef = useRef(true);

  useEffect(() => {
    spinningRef.current = spinning;
  }, [spinning]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const width = el.clientWidth || 320;
    const height = 270;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#f4f0e6");

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 3.0, 4.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfff6e5, 1.3);
    dirLight.position.set(4, 7, 4);
    scene.add(dirLight);

    const plateGroup = new THREE.Group();
    scene.add(plateGroup);

    const baseGeo = new THREE.CylinderGeometry(1.8, 1.4, 0.18, 48);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    plateGroup.add(baseMesh);

    const trimGeo = new THREE.TorusGeometry(1.78, 0.04, 16, 64);
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x2d4a3e, roughness: 0.35 });
    const trimMesh = new THREE.Mesh(trimGeo, trimMat);
    trimMesh.rotation.x = Math.PI / 2;
    trimMesh.position.y = 0.08;
    plateGroup.add(trimMesh);

    const dishGeo = new THREE.CylinderGeometry(1.45, 1.45, 0.05, 48);
    const dishMat = new THREE.MeshStandardMaterial({ color: 0xc85a32, roughness: 0.5 });
    const dishMesh = new THREE.Mesh(dishGeo, dishMat);
    dishMesh.position.y = 0.11;
    plateGroup.add(dishMesh);

    if (imageUrl) {
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin("anonymous");
      loader.load(imageUrl, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        dishMesh.material = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 });
        dishMesh.material.needsUpdate = true;
      });
    }

    const orbitGroup = new THREE.Group();
    const totalOrbs = Math.min(Math.max(ingredientCount, 3), 10);
    const orbGeo = new THREE.SphereGeometry(0.08, 16, 16);
    for (let i = 0; i < totalOrbs; i++) {
      const angle = (i / totalOrbs) * Math.PI * 2;
      const orbMat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0x2d4a3e : 0xc85a32,
        roughness: 0.35,
      });
      const orb = new THREE.Mesh(orbGeo, orbMat);
      orb.position.set(Math.cos(angle) * 2.2, 0.3, Math.sin(angle) * 2.2);
      orbitGroup.add(orb);
    }
    scene.add(orbitGroup);

    let dragging = false;
    let lastX = 0;

    const getX = (e) => e.clientX ?? e.touches?.[0]?.clientX ?? 0;

    const onDown = (e) => {
      dragging = true;
      lastX = getX(e);
    };
    const onMove = (e) => {
      if (!dragging) return;
      const x = getX(e);
      const dx = (x - lastX) * 0.012;
      plateGroup.rotation.y += dx;
      orbitGroup.rotation.y -= dx * 0.6;
      lastX = x;
    };
    const onUp = () => {
      dragging = false;
    };

    const canvas = renderer.domElement;
    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    let animId;
    const tick = () => {
      animId = requestAnimationFrame(tick);
      if (spinningRef.current && !dragging) {
        plateGroup.rotation.y += 0.006;
        orbitGroup.rotation.y -= 0.009;
      }
      renderer.render(scene, camera);
    };
    tick();

    const onResize = () => {
      if (!el) return;
      const w = el.clientWidth || 320;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [imageUrl, ingredientCount]);

  return (
    <div className="stage-box">
      <div className="stage-bar">
        <span>3D Dish View · Drag left/right</span>
        <button type="button" onClick={() => setSpinning((prev) => !prev)}>
          {spinning ? "Pause" : "Spin"}
        </button>
      </div>
      <div ref={containerRef} className="stage-canvas" aria-label={`3D view of ${title}`} />
    </div>
  );
}
