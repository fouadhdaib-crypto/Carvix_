import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export function createWheel(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
  camera.position.z = 10;
  const room = new RoomEnvironment(),
    pmrem = new T.PMREMGenerator(renderer);
  const env = pmrem.fromScene(room);
  scene.environment = env.texture;
  room.dispose();
  pmrem.dispose();
  const key = new T.DirectionalLight(0xfff4ea, 2.3);
  key.position.set(-4, 5, 2);
  scene.add(key);
  const wheel = new T.Group(),
    disc = new T.Group(),
    brake = new T.Group();
  scene.add(wheel, disc, brake);
  const metal = (color, roughness = 0.28, metalness = 0.88) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const black = metal(0x222328, 0.21),
    silver = metal(0xcacbd0, 0.34),
    rubber = metal(0x121216, 0.72, 0.08),
    orange = metal(0xff5700, 0.23, 0.38),
    dark = metal(0x060608, 0.8, 0.1);
  function mesh(group, geometry, mat, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geometry, mat);
    m.position.set(x, y, z);
    group.add(m);
    return m;
  }
  function ring(group, r, t, z, mat) {
    return mesh(group, new T.TorusGeometry(r, t, 12, 112), mat, 0, 0, z);
  }
  function drum(group, r, d, z, mat, x = 0, y = 0, open = false) {
    return mesh(
      group,
      new T.CylinderGeometry(r, r, d, 80, 1, open).rotateX(Math.PI / 2),
      mat,
      x,
      y,
      z,
    );
  }
  const profile = [
    [0.79, -0.31],
    [0.92, -0.31],
    [0.99, -0.26],
    [1, -0.21],
    [1, 0.21],
    [0.99, 0.26],
    [0.92, 0.31],
    [0.79, 0.31],
    [0.79, -0.31],
  ];
  mesh(
    wheel,
    new T.LatheGeometry(
      profile.map(([x, y]) => new T.Vector2(x, y)),
      128,
    ).rotateX(Math.PI / 2),
    rubber,
  );
  for (let i = -2; i <= 2; i++) ring(wheel, 0.997, 0.007, i * 0.085, dark);
  for (const r of [0.83, 0.86, 0.91]) ring(wheel, r, 0.004, 0.31, rubber);
  drum(wheel, 0.792, 0.6, 0, black, 0, 0, true);
  for (const z of [-0.3, 0.31]) ring(wheel, 0.785, 0.028, z, black);
  ring(wheel, 0.8, 0.005, 0.332, silver);
  drum(wheel, 0.168, 0.09, 0.26, black);
  drum(wheel, 0.079, 0.012, 0.31, silver);
  drum(wheel, 0.069, 0.013, 0.313, black);
  for (let i = 0; i < 5; i++) {
    const fork = new T.Group();
    wheel.add(fork);
    fork.rotation.z = (i * Math.PI * 2) / 5;
    for (const sign of [-1, 1]) {
      const spoke = mesh(
        fork,
        new RoundedBoxGeometry(0.055, 0.71, 0.076, 3, 0.012),
        black,
        sign * 0.126,
        0.435,
        0.296,
      );
      spoke.rotation.z = -sign * 0.315;
      spoke.rotation.x = 0.09;
    }
    drum(fork, 0.022, 0.016, 0.31, silver, 0, -0.12);
  }
  drum(disc, 0.594, 0.084, 0, silver);
  ring(disc, 0.59, 0.009, 0, dark);
  drum(disc, 0.295, 0.13, 0.032, black);
  drum(disc, 0.16, 0.15, 0.04, silver);
  drum(disc, 0.091, 0.16, 0.041, dark);
  for (let i = 0; i < 32; i++) {
    for (let j = 0; j < 4; j++) {
      const a = ((i + j * 0.16) * Math.PI) / 16,
        r = 0.355 + j * 0.065;
      drum(disc, 0.011, 0.004, 0.043, dark, r * Math.sin(a), r * Math.cos(a));
    }
  }
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    drum(
      disc,
      0.027,
      0.014,
      0.102,
      silver,
      0.23 * Math.sin(a),
      0.23 * Math.cos(a),
    );
  }
  for (const z of [-0.12, 0.12]) {
    mesh(
      brake,
      new RoundedBoxGeometry(0.26, 0.69, 0.15, 6, 0.068),
      orange,
      0,
      0,
      z,
    );
    for (let i = -1; i <= 1; i++)
      drum(brake, 0.103, 0.035, z + 0.066, orange, 0, i * 0.2);
  }
  mesh(
    brake,
    new RoundedBoxGeometry(0.096, 0.61, 0.35, 5, 0.04),
    orange,
    0.094,
  );
  for (const y of [-0.24, 0.24]) drum(brake, 0.022, 0.02, 0.207, black, 0, y);
  let width, height;
  return {
    draw(split, spin) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (width !== w || height !== h) {
        width = w;
        height = h;
        renderer.setSize(w, h, false);
      }
      const span = Math.max((3.1 * w) / h, 2.5, split * 7.1);
      camera.left = -span / 2;
      camera.right = span / 2;
      camera.top = (span * h) / w / 2;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      wheel.position.x = -span * 0.3 * split;
      wheel.rotation.set(0.12 * split, -0.55 * split, spin * 0.55);
      disc.rotation.y = -0.43 * split;
      disc.scale.setScalar(1 + split * 0.38);
      brake.position.x = 0.49 * (1 - split) + span * 0.3 * split;
      brake.rotation.set(0.1 * split, -0.56 * split, -0.25 * split);
      brake.scale.setScalar(1 + split * 0.82);
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((m) => {
        if (m.isMesh) {
          m.geometry.dispose();
          m.material.dispose();
        }
      });
      env.dispose();
      renderer.dispose();
    },
  };
}
