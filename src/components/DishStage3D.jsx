import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function DishStage3D({ activeDish }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 260;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#f6f2ea");

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 2.2, 4.6);
    camera.lookAt(0, 0.2, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.1);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfff4e0, 1.5);
    dirLight.position.set(3, 5, 4);
    scene.add(dirLight);

    const dishGroup = new THREE.Group();

    const plateGeo = new THREE.CylinderGeometry(1.55, 1.15, 0.18, 36);
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.05,
    });
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.position.y = -0.15;
    dishGroup.add(plate);

    const foodGeo = new THREE.SphereGeometry(
      1.05,
      32,
      20,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.52
    );
    const foodMat = new THREE.MeshStandardMaterial({
      color: 0xd96b27,
      roughness: 0.45,
      metalness: 0.05,
    });
    const foodDome = new THREE.Mesh(foodGeo, foodMat);
    foodDome.scale.set(1, 0.55, 1);
    foodDome.position.y = -0.05;
    dishGroup.add(foodDome);

    const garnishGeo = new THREE.TorusGeometry(0.45, 0.07, 12, 28);
    garnishGeo.rotateX(Math.PI / 2);
    const garnishMat = new THREE.MeshStandardMaterial({
      color: 0x3f6b3a,
      roughness: 0.4,
    });
    const garnish = new THREE.Mesh(garnishGeo, garnishMat);
    garnish.position.y = 0.42;
    dishGroup.add(garnish);

    scene.add(dishGroup);

    function handleResize() {
      if (!container) return;
      const nextW = container.clientWidth || 320;
      const nextH = container.clientHeight || 260;
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    }

    window.addEventListener("resize", handleResize);

    let frameId = 0;
    function animate() {
      frameId = requestAnimationFrame(animate);
      dishGroup.rotation.y += 0.01;
      garnish.rotation.y -= 0.015;
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      plateGeo.dispose();
      plateMat.dispose();
      foodGeo.dispose();
      foodMat.dispose();
      garnishGeo.dispose();
      garnishMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="dish-stage-wrapper">
      <div ref={mountRef} className="dish-stage-canvas" />
      <div className="dish-stage-caption">
        <span>3D Dish Preview</span>
        <strong>{activeDish?.strMeal || "Featured Dish"}</strong>
      </div>
    </div>
  );
}
