import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function DishStage3D({ activeDish, theme = "dark" }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 240;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(
      theme === "dark" ? "#161311" : "#f6f2ea"
    );

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 2.2, 4.6);
    camera.lookAt(0, 0.15, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.15));

    const dirLight = new THREE.DirectionalLight(0xfff1d6, 1.6);
    dirLight.position.set(3, 5, 4);
    scene.add(dirLight);

    const dishGroup = new THREE.Group();

    const plateGeo = new THREE.CylinderGeometry(1.5, 1.15, 0.16, 36);
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0xf7f3eb,
      roughness: 0.25,
    });
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.position.y = -0.18;
    dishGroup.add(plate);

    const foodGeo = new THREE.SphereGeometry(
      1.02,
      28,
      18,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.52
    );
    const foodMat = new THREE.MeshStandardMaterial({
      color: 0xd96b27,
      roughness: 0.42,
    });
    const foodDome = new THREE.Mesh(foodGeo, foodMat);
    foodDome.scale.set(1.05, 0.55, 1.05);
    foodDome.position.y = -0.06;
    dishGroup.add(foodDome);

    const herbGeo = new THREE.TorusGeometry(0.42, 0.065, 12, 24);
    herbGeo.rotateX(Math.PI / 2);
    const herbMat = new THREE.MeshStandardMaterial({
      color: 0x3f7d44,
      roughness: 0.4,
    });
    const herbRing = new THREE.Mesh(herbGeo, herbMat);
    herbRing.position.y = 0.4;
    dishGroup.add(herbRing);

    const accentGeo = new THREE.SphereGeometry(0.14, 16, 16);
    const accent1 = new THREE.Mesh(
      accentGeo,
      new THREE.MeshStandardMaterial({ color: 0xe04836 })
    );
    accent1.position.set(1.7, 0.25, 0.35);
    dishGroup.add(accent1);

    const accent2 = new THREE.Mesh(
      accentGeo,
      new THREE.MeshStandardMaterial({ color: 0x38a169 })
    );
    accent2.position.set(-1.6, 0.42, -0.45);
    dishGroup.add(accent2);

    scene.add(dishGroup);

    function onResize() {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 240;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    window.addEventListener("resize", onResize);

    let frameId = 0;
    function animate() {
      frameId = requestAnimationFrame(animate);
      dishGroup.rotation.y += 0.01;
      herbRing.rotation.y -= 0.015;
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      plateGeo.dispose();
      plateMat.dispose();
      foodGeo.dispose();
      foodMat.dispose();
      herbGeo.dispose();
      herbMat.dispose();
      accentGeo.dispose();
      renderer.dispose();
    };
  }, [theme]);

  return (
    <div className="stage-box">
      <div ref={mountRef} className="stage-canvas" />
      <div className="stage-caption">
        <span>3D Dish Showcase</span>
        <strong>{activeDish?.strMeal || "Crispy Masala Dosa & Chutney"}</strong>
      </div>
    </div>
  );
}
