import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function DishStage3D({ activeDish, theme = "dark" }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 340;
    const height = container.clientHeight || 250;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(theme === "dark" ? "#141210" : "#f6f2ea");

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 2.2, 4.7);
    camera.lookAt(0, 0.15, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 1.15);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.6);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf07b3f, 0.9);
    rimLight.position.set(-3, 2, -3);
    scene.add(rimLight);

    const dishGroup = new THREE.Group();

    const plateGeo = new THREE.CylinderGeometry(1.55, 1.2, 0.16, 40);
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0xf7f3eb,
      roughness: 0.25,
      metalness: 0.05,
    });
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.position.y = -0.18;
    dishGroup.add(plate);

    const rimGeo = new THREE.TorusGeometry(1.32, 0.045, 14, 40);
    rimGeo.rotateX(Math.PI / 2);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xd8a25e,
      roughness: 0.35,
    });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.position.y = -0.09;
    dishGroup.add(rim);

    const dishGeo = new THREE.SphereGeometry(
      1.05,
      32,
      20,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.52
    );
    const dishMat = new THREE.MeshStandardMaterial({
      color: 0xd96b27,
      roughness: 0.42,
      metalness: 0.05,
    });
    const dishDome = new THREE.Mesh(dishGeo, dishMat);
    dishDome.scale.set(1.05, 0.56, 1.05);
    dishDome.position.y = -0.06;
    dishGroup.add(dishDome);

    const herbGeo = new THREE.TorusGeometry(0.42, 0.065, 12, 28);
    herbGeo.rotateX(Math.PI / 2);
    const herbMat = new THREE.MeshStandardMaterial({
      color: 0x3f7d44,
      roughness: 0.4,
    });
    const herbRing = new THREE.Mesh(herbGeo, herbMat);
    herbRing.position.y = 0.42;
    dishGroup.add(herbRing);

    const orbGeo = new THREE.SphereGeometry(0.14, 18, 18);
    const orb1 = new THREE.Mesh(
      orbGeo,
      new THREE.MeshStandardMaterial({ color: 0xe04836, roughness: 0.35 })
    );
    orb1.position.set(1.75, 0.25, 0.4);
    dishGroup.add(orb1);

    const orb2 = new THREE.Mesh(
      orbGeo,
      new THREE.MeshStandardMaterial({ color: 0x38a169, roughness: 0.35 })
    );
    orb2.position.set(-1.65, 0.45, -0.5);
    dishGroup.add(orb2);

    const orb3 = new THREE.Mesh(
      orbGeo,
      new THREE.MeshStandardMaterial({ color: 0xf6ad55, roughness: 0.35 })
    );
    orb3.position.set(0.2, 0.85, -1.55);
    dishGroup.add(orb3);

    scene.add(dishGroup);

    function handleResize() {
      if (!container) return;
      const w = container.clientWidth || 340;
      const h = container.clientHeight || 250;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    window.addEventListener("resize", handleResize);

    let frameId = 0;
    let t = 0;
    function animate() {
      frameId = requestAnimationFrame(animate);
      t += 0.015;
      dishGroup.rotation.y += 0.009;
      herbRing.rotation.y -= 0.014;
      orb1.position.y = 0.25 + Math.sin(t) * 0.14;
      orb2.position.y = 0.45 + Math.cos(t * 1.1) * 0.14;
      orb3.position.y = 0.85 + Math.sin(t * 0.9) * 0.14;
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      plateGeo.dispose();
      plateMat.dispose();
      rimGeo.dispose();
      rimMat.dispose();
      dishGeo.dispose();
      dishMat.dispose();
      herbGeo.dispose();
      herbMat.dispose();
      orbGeo.dispose();
      renderer.dispose();
    };
  }, [theme]);

  return (
    <div className="stage-card">
      <div ref={mountRef} className="stage-canvas" />
      <div className="stage-footer">
        <div>
          <strong className="stage-dish-title">
            {activeDish?.strMeal || "Crispy Masala Dosa & Chutney"}
          </strong>
          <p className="stage-dish-sub">
            {activeDish?.strArea || "South Indian"} •{" "}
            {activeDish?.strCategory || "Classic"}
          </p>
        </div>
        {activeDish?.strMealThumb && (
          <img
            src={activeDish.strMealThumb}
            alt={activeDish.strMeal}
            className="stage-thumb"
          />
        )}
      </div>
    </div>
  );
}
