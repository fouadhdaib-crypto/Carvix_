import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
const v = (...a) => new T.Vector3(...a);
function lights(renderer) {
  const studio = new T.Scene();
  studio.background = new T.Color(0x515156);
  function softbox(x, y, z, w, h, power, tint = 0xffffff) {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        color: new T.Color(tint).multiplyScalar(power),
        side: T.DoubleSide,
      }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    studio.add(m);
  }
  softbox(0, 14, -2, 16, 5, 2);
  softbox(0, 12, 10, 26, 1.2, 2.3);
  softbox(13, 7, 0, 28, 1.4, 2.4);
  softbox(-11, 5, -5, 21, 2, 6);
  softbox(-2, 2, -13, 3, 6, 3.8, 0xff6509);
  softbox(11, 3, -16, 0.55, 11, 1.7, 0xff6200);
  softbox(15, 1, -1, 20, 1.35, 2.2);
  softbox(0, 0, 16, 12, 3, 0.3);
  softbox(-13, 0, 10, 4, 12, 2);
  softbox(13, 3, -11, 9, 3.5, 1.42);
  softbox(9, 2, -14, 1.4, 8, 4.2, 0xff7200);
  softbox(0, 6, 16, 16, 1, 1.6);
  softbox(14, 5, 9, 17, 0.38, 3.5);
  softbox(12, -4, 3, 20, 3, 0.6);
  softbox(-7, 8, 12, 2, 9, 1.3);
  softbox(7, 10, 10, 1.3, 15, 1.3);
  softbox(14, 2, 4, 20, 0.32, 3);
  return new T.PMREMGenerator(renderer).fromScene(studio, 0.015, 0.1, 100, {
    size: 512,
  }).texture;
}
// The source groups the hood and body by material. Weld coincident positions
// to recover the disconnected hood shell before rotating around its hinge.
function components(geometry, groupFor) {
  const pos = geometry.attributes.position,
    ids = geometry.index.array;
  const parent = Array.from({ length: pos.count }, (_, i) => i);
  const seen = new Map();
  function root(i) {
    while (parent[i] !== i) i = parent[i];
    return i;
  }
  for (let i = 0; i < pos.count; i++) {
    const point = v().fromBufferAttribute(pos, i);
    const key = point
      .toArray()
      .map((x) => Math.round(x * 1000))
      .join(",");
    if (seen.has(key)) parent[i] = seen.get(key);
    else seen.set(key, i);
  }
  for (let i = 0; i < ids.length; i += 3) {
    for (const j of [1, 2]) parent[root(ids[i + j])] = root(ids[i]);
  }
  const boxes = new Map();
  parent.forEach((_, i) => {
    const id = root(i);
    if (!boxes.has(id)) boxes.set(id, new T.Box3());
    boxes.get(id).expandByPoint(v().fromBufferAttribute(pos, i));
  });
  const partitions = new Map();
  for (const id of ids) {
    const key = groupFor(boxes.get(root(id)));
    if (!partitions.has(key)) partitions.set(key, []);
    partitions.get(key).push(id);
  }
  return Object.fromEntries(
    [...partitions].map(([key, indices]) => {
      const part = geometry.clone();
      part.setIndex(indices);
      return [key, part];
    }),
  );
}
// World-space fittings on the S58 cover, located from the source mesh.
function detailEngine(car) {
  const alloy = new T.MeshStandardMaterial({
    color: 0xb6bcc2,
    metalness: 0.82,
    roughness: 0.29,
  });
  const graphite = new T.MeshStandardMaterial({
    color: 0x26272b,
    metalness: 0.52,
    roughness: 0.32,
  });
  function fit(geometry, material, x, y, z) {
    const piece = new T.Mesh(geometry, material);
    piece.position.set(x, y, z);
    car.add(piece);
    return piece;
  }
  const plate = document.createElement("canvas");
  plate.width = 1024;
  plate.height = 256;
  const pen = plate.getContext("2d");
  pen.fillStyle = "#191a1d";
  pen.fillRect(0, 0, 1024, 256);
  for (let j = 0; j < 256; j += 6)
    for (let i = 0; i < 1024; i += 6) {
      pen.fillStyle = (i + j) % 24 < 12 ? "#232427" : "#1c1d20";
      pen.fillRect(i, j, 6, 6);
    }
  pen.fillStyle = "#f4f5fa";
  pen.font = "900 143px Arial";
  pen.fillText("M Power", 295, 181, 680);
  pen.transform(1, 0, -0.34, 1, 0, 0);
  ["#54b8ff", "#2258c3", "#ef2437"].forEach((col, i) => {
    pen.fillStyle = col;
    pen.fillRect(110 + i * 61, 74, 58, 108);
  });
  const map = new T.CanvasTexture(plate);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const badge = fit(
    new T.BoxGeometry(0.315, 0.042, 1.21),
    graphite,
    0,
    3.724,
    6.29,
  );
  badge.rotation.x = 0.187;
  const face = new T.Mesh(
    new T.PlaneGeometry(1.19, 0.298),
    new T.MeshStandardMaterial({ map, roughness: 0.42, metalness: 0.22 }),
  );
  face.rotation.order = "YXZ";
  face.rotation.set(-Math.PI / 2, Math.PI / 2, 0);
  face.position.y = 0.022;
  badge.add(face);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const rib = fit(
        new T.BoxGeometry(0.014, 0.025, 1.19),
        i === 0 ? alloy : graphite,
        side * (0.175 + i * 0.031),
        3.711 - i * 0.014,
        6.29,
      );
      rib.rotation.x = 0.187;
    }
    for (const [x, y, z] of [
      [1.98, 3.67, 5.41],
      [2.21, 3.58, 5.68],
      [0.0, 3.34, 7.31],
    ]) {
      if (!x && side < 0) continue;
      fit(
        new T.CylinderGeometry(0.089, 0.096, 0.033, 32),
        graphite,
        x * side,
        y,
        z,
      );
      fit(
        new T.CylinderGeometry(0.061, 0.061, 0.055, 6),
        alloy,
        x * side,
        y + 0.03,
        z,
      );
      fit(
        new T.CylinderGeometry(0.029, 0.029, 0.006, 6),
        graphite,
        x * side,
        y + 0.058,
        z,
      );
    }
    for (let i = 0; i < 4; i++) {
      const band = fit(
        new T.TorusGeometry(0.076, 0.009, 10, 40),
        alloy,
        side * (1.78 + 0.037 * i),
        3.616,
        5.416,
      );
      band.rotation.y = Math.PI / 2;
    }
  }
}
export async function setup(width, preview = false) {
  const scene = new T.Scene(),
    car = new T.Group(),
    renderer = new T.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
    });
  renderer.setSize(width, (width * 9) / 16);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const camera = new T.PerspectiveCamera(21, 16 / 9, 0.1, 180);
  scene.background = new T.Color(0x0c0c0e);
  scene.environment = lights(renderer);
  const key = new T.DirectionalLight(0xf7faff, 1.0);
  key.position.set(-3, 10, 5);
  scene.add(key);
  const { scene: root } = await new GLTFLoader().loadAsync(
    "/scripts/tour/bmw-m4.glb",
  );
  root.position.x = 0.675;
  root.updateMatrixWorld();
  const amber = new T.PointLight(0xff6814, 68, 31);
  amber.position.set(6, 6, -12);
  scene.add(amber);
  const hoodLight = new T.PointLight(0xf1f6ff, 0, 10);
  hoodLight.position.set(-2, 8, 6);
  scene.add(hoodLight);
  const hinge = new T.Group();
  hinge.position.set(0, 4.11, 2.85);
  scene.add(car);
  car.add(hinge);
  const exploded = new T.Scene();
  exploded.environment = scene.environment;
  exploded.add(key.clone());
  const fill = new T.DirectionalLight(0xfff9ee, 0);
  fill.position.set(5, 3, 2);
  exploded.add(fill);
  const wheelCenter = v(3.26, 1.57, 5.69);
  const items = Array.from({ length: 4 }, () => new T.Group());
  exploded.add(...items);
  const [tyre, rim, disc, caliper] = items;
  const centers = [
    wheelCenter,
    v(3.4, 1.57, 5.69),
    wheelCenter,
    v(3.21, 1.51, 4.98),
  ];
  function rotor(radius, length, x, color, metalness = 0.65) {
    const d = new T.Mesh(
      new T.CylinderGeometry(radius, radius, length, 100).rotateZ(Math.PI / 2),
      new T.MeshStandardMaterial({ color, metalness, roughness: 0.4 }),
    );
    d.position.x = x;
    disc.add(d);
    return d;
  }
  rotor(0.884, 0.128, 0, 0x999a9e);
  rotor(0.876, 0.024, 0.07, 0x999ba1, 0.42);
  rotor(0.421, 0.21, 0.042, 0x45454b);
  rotor(0.195, 0.23, 0.05, 0x19191c);
  for (let i = 0; i < 32; i++)
    for (let j = 0; j < 4; j++) {
      const a = ((i + j * 0.14) * Math.PI) / 16,
        r = 0.501 + j * 0.1;
      const hole = rotor(0.017, 0.005, 0.082, 0x090909, 0.15);
      hole.position.y = r * Math.cos(a);
      hole.position.z = r * Math.sin(a);
    }
  for (let i = 0; i < 5; i++) {
    const bolt = rotor(0.053, 0.005, 0.147, 0x101010);
    bolt.position.y = 0.31 * Math.cos((i * 2 * Math.PI) / 5);
    bolt.position.z = 0.31 * Math.sin((i * 2 * Math.PI) / 5);
  }
  // Turned edges and concentric machining marks on the friction face.
  for (let i = 0; i < 32; i++) {
    const groove = new T.Mesh(
      new T.TorusGeometry(0.442 + 0.0136 * i, 0.0017, 5, 112),
      new T.MeshStandardMaterial({
        color: 0x63666a,
        metalness: 0.82,
        roughness: 0.27,
      }),
    );
    groove.rotation.y = Math.PI / 2;
    groove.position.x = 0.082;
    disc.add(groove);
  }
  for (let i = 0; i < 12; i++) {
    const stud = rotor(0.028, 0.016, 0.149, 0xababaf);
    stud.position.y = 0.38 * Math.sin((i * Math.PI) / 6);
    stud.position.z = 0.38 * Math.cos((i * Math.PI) / 6);
  }
  let index = 0;
  root.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const i = index++;
    let g = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
    let m = mesh.material.clone();
    if (m.map) m.map.anisotropy = 8;
    if ([2, 3, 24].includes(i)) {
      m = new T.MeshPhysicalMaterial({
        color: 0x555962,
        metalness: 0.72,
        roughness: 0.275,
        clearcoat: 0.82,
        clearcoatRoughness: 0.095,
        side: m.side,
      });
    }
    if (i === 1 || i === 26) {
      m.color.set(0x19191b);
      m.envMapIntensity = 0.14;
      m.metalness = 0.99;
      m.roughness = 0.52;
    }
    if (i === 2) {
      const { shell, body } = components(g, ({ min, max }) =>
        min.z > 2.6 && min.y > 2.95 && max.z > 8.5 && max.x - min.x > 6
          ? "shell"
          : "body",
      );
      g = body;
      const hood = new T.Mesh(shell, m);
      hood.position.copy(hinge.position).negate();
      hinge.add(hood);
    }
    if (i === 21) {
      m.transparent = true;
      m.opacity = 0.46;
      m.map = null;
      m.color.set(0x323942);
      m.envMapIntensity = 0.44;
      m.roughness = 0.1;
      m.metalness = 0.34;
    }
    if (i === 9) m.opacity = 0.105;
    if (i === 4 || i === 5) {
      m.color.set(0x222226);
      m.roughness = 0.65;
    }
    if (i === 27) {
      m.color.set(0xff7a00);
      m.roughness = 0.255;
      m.metalness = 0.35;
    }
    if ([6, 11, 14, 15].includes(i)) {
      m.color.set(0x929399);
      m.envMapIntensity = 2;
    }
    if (i === 23) {
      m.emissive.set(0xf3faff);
      m.emissiveIntensity = 2;
      m.emissiveMap = null;
      m.emissive.set(0xc9eaff);
      m.emissiveIntensity = 4;
      const { running, rest } = components(g, ({ min, max }) =>
        max.x - min.x > 0.45 && max.y - min.y > 0.23 && min.z > 7.3
          ? "running"
          : "rest",
      );
      if (running)
        car.add(
          new T.Mesh(
            running,
            new T.MeshBasicMaterial({
              color: 0xffffff,
              toneMapped: false,
              side: T.DoubleSide,
            }),
          ),
        );
      if (!rest) return;
      g = rest;
    }
    if (i === 28) {
      m.metalness = 0.78;
      m.roughness = 0.24;
    }
    if (i === 29) {
      m.roughness = 0.63;
      m.color.setScalar(1.35);
    }
    if (i === 17) {
      m.metalness = 0.32;
      m.roughness = 0.38;
      m.color.set(0xffffff);
    }
    if (i === 19 || i === 3) {
      const { skirt, rest } = components(g, ({ min, max }) =>
        min.y < 1 &&
        max.y < 1.7 &&
        min.z < -3 &&
        max.z > 3 &&
        (min.x > 3 || max.x < -3)
          ? "skirt"
          : "rest",
      );
      if (skirt)
        car.add(
          new T.Mesh(
            skirt,
            new T.MeshPhysicalMaterial({
              color: 0xff6300,
              emissive: 0x982800,
              emissiveIntensity: 0.65,
              roughness: 0.33,
              metalness: 0.22,
              clearcoat: 0.5,
              side: T.DoubleSide,
            }),
          ),
        );
      if (!rest) return;
      g = rest;
    }
    if ([19, 20, 7, 2].includes(i))
      m.onBeforeCompile = (shader) => {
        shader.vertexShader =
          "varying vec3 trimPoint;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\ntrimPoint=position;",
          );
        shader.fragmentShader =
          "varying vec3 trimPoint;\n" +
          shader.fragmentShader.replace(
            "#include <opaque_fragment>",
            [
              "float z=trimPoint.z;float y=trimPoint.y;float x=abs(trimPoint.x);",
              "if(" +
                {
                  19: "z>7.3 && y<0.765",
                  20: "z< -9.1 && y<0.90",
                  7: "x>4.04 && abs(y-4.14)<0.03",
                  2: "x>4.04 && abs(y-4.14)<0.03",
                }[i] +
                ") outgoingLight=vec3(1.0,0.10,0.001)+outgoingLight*0.12;",
              "#include <opaque_fragment>",
            ].join("\n"),
          );
      };
    if (i >= 27) {
      const split = components(g, ({ min, max }) => {
        if (min.x < 0 || min.z < 0) return "rest";
        if (i === 27) return "caliper";
        if (i === 29) return "tyre";
        if (max.x < 3.45 && min.x > 3 && max.y - min.y > 1.5) return "rotor";
        return "rim";
      });
      const group = i === 29 ? tyre : i === 28 ? rim : caliper;
      const part = new T.Mesh(
        split[i === 29 ? "tyre" : i === 28 ? "rim" : "caliper"],
        m,
      );
      part.position.copy(centers[items.indexOf(group)]).negate();
      group.add(part);
      g = split.rest;
    }
    car.add(new T.Mesh(g, m));
  });
  detailEngine(car);
  // Matte studio floor with a blurred reflection of the actual car.
  const mirror = new T.WebGLRenderTarget(
    width / 2,
    Math.round((width * 9) / 32),
  );
  const wall = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        reflection: { value: mirror.texture },
        orbit: { value: 0 },
        apart: { value: 0 },
      },
      vertexShader: `varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader: `varying vec2 st;uniform sampler2D reflection;uniform float orbit,apart;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){
    vec2 uv=st;
    float noise=hash(floor(uv*vec2(640.,1650.)))-.5;
    float rad=length((uv-vec2(.5,.45))*vec2(1.,1.17));
    vec3 col=mix(vec3(.155,.15,.145),vec3(.019),smoothstep(.01,.65,rad));
    float d=abs((uv.x-.886+.1*orbit)*1.77-(uv.y-.68)*.84);
    vec3 glow=vec3(1.,.34,.04);
    col+=(.18*exp(-4.*d)+.55*exp(-38.*d))*glow;
    col+=vec3(1.,.57,.14)*(1.-smoothstep(.008,.011,d));
    vec3 floorColor=vec3(.17,.17,.18)*(.46+.7*exp(-4.*rad))+.026*noise;
    floorColor+=.76*glow*exp(-18.*abs(uv.x-.74+.14*orbit+noise*.03))*(uv.y+.3);
    vec3 reflected=vec3(0.);
    for(int j=-4;j<=4;j++){
       reflected+=texture2D(reflection,uv+vec2(noise*.004,float(j)*.004+noise*.013)).rgb/9.;
    }
    floorColor+=.41*pow(reflected,vec3(.48));
    col=mix(col,floorColor,1.-smoothstep(.18,.37,uv.y));
    col=mix(col,vec3(.025)+vec3(.16,.155,.15)*exp(-7.*rad*rad),apart);
    gl_FragColor=vec4(col,1.);
  }`,
    }),
  );
  wall.renderOrder = -100;
  wall.frustumCulled = false;
  scene.add(wall);
  const shadow = document.createElement("canvas");
  shadow.width = shadow.height = 256;
  const ctx = shadow.getContext("2d");
  ctx.filter = "blur(10px)";
  ctx.fillRect(32, 32, 192, 192);
  ctx.filter = "blur(3px)";
  for (let x of [49, 207])
    for (let y of [72, 190]) ctx.fillRect(x - 18, y - 9, 36, 18);
  const dimmer = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      transparent: true,
      uniforms: { fade: { value: 0 } },
      vertexShader: wall.material.vertexShader,
      fragmentShader: `varying vec2 st;uniform float fade;
void main(){vec2 delta=(st-.5)*vec2(.8,1.);
vec3 col=vec3(.026)+vec3(.19,.18,.175)*exp(-11.*dot(delta,delta));
col+=vec3(.21,.063,.005)*exp(-6.*length(st-vec2(.92,.52)));gl_FragColor=vec4(col,fade);}`,
    }),
  );
  dimmer.frustumCulled = false;
  dimmer.renderOrder = 999;
  scene.add(dimmer);
  const shade = new T.Mesh(
    new T.PlaneGeometry(11, 26),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(shadow),
      transparent: true,
    }),
  );
  shade.rotation.x = -Math.PI / 2;
  shade.position.set(0, 0.005, -0.5);
  scene.add(shade);
  // Supersample both output sizes from the same camera pose.
  const scaled = document.createElement("canvas");
  return (frame, detail = false) => {
    const product = frame > 300;
    const step = (a, b) => T.MathUtils.smoothstep(frame, a, b);
    const lift = step(0, 48),
      peek = step(41, 105),
      spin = step(105, 165),
      zoom = step(158, 210);
    hinge.rotation.x = -1.46 * (frame <= 105 ? lift : 0);
    hoodLight.intensity = frame <= 105 ? lift * 28 + peek * 19 : 0;
    const center = v(0, 2.75, -0.45)
      .lerp(v(0, 4.65, 1.8), lift)
      .lerp(v(0, 3.4, 5.85), peek);
    const eye = v(22, 6, 26)
      .lerp(v(22, 10, 32), lift)
      .lerp(v(0, 16.1, 14.8), peek);
    if (frame > 105) {
      center
        .set(0, 2.75, -0.45)
        .lerp(v(0, 2.8, -0.65), spin)
        .lerp(v(3.75, 1.56, 5.69), zoom);
      const a =
        Math.atan2(22, 26.45) + spin * (Math.PI / 2 - Math.atan2(22, 26.45));
      eye
        .copy(center)
        .add(
          v(
            Math.hypot(22, 26.45) * Math.sin(a),
            3.25 * (1 - spin) + 0.3 * spin,
            Math.hypot(22, 26.45) * Math.cos(a),
          ),
        )
        .lerp(v(15.8, 1.56, 5.69), zoom);
    }
    const lead = 1 - step(-24, 0);
    eye.lerp(v(17.6, 5.25, 31.6), lead);
    camera.fov = 21 - 3.6 * lead;
    camera.setViewOffset(16, 9, -2.31 * lead, -0.08 * lead, 16, 9);
    camera.position.copy(eye);
    camera.lookAt(center);
    fill.intensity = step(210, 245) * 1.4;
    const isolate = step(210, 237),
      split = step(230, 300);
    const travel = [-2.82, -0.94, 0.94, 2.82];
    const scales = [0.49, 0.63, 0.8, 0.8];
    items.forEach((group, i) => {
      group.position
        .copy(centers[i])
        .lerp(v(3.75, 1.56, 5.69 - travel[i]), split);
      // Pull out along the axle before spreading across the frame.
      const extension = step(211, 244) * (1 - step(266, 300));
      group.position.x += [1.96, 0.48, -0.55, -0.55][i] * extension;
      group.scale.setScalar(1 + (scales[i] - 1) * split);
      group.visible = !product || i === frame - 301;
      if (product) {
        group.position.set(3.75, 1.56, 5.69);
        group.scale.setScalar([0.98, 1.32, 1.68, 1.8][i]);
      }
      group.rotation.y = [-0.63, -0.36, -0.39, 0.5][i] * split;
      group.rotation.z = [0.07, 0.06, 0.05, -0.08][i] * split;
      group.rotation.x =
        i === 3 ? -0.19 * split : i === 0 ? -0.25 * split : 0.36 * split;
    });
    wall.material.uniforms.orbit.value = spin;
    key.intensity = frame > 105 ? 1.0 : 1.0 + peek * 0.92;
    dimmer.material.uniforms.fade.value = isolate;
    wall.visible = false;
    shade.visible = false;
    car.scale.y = -1;
    exploded.scale.y = -1;
    renderer.setRenderTarget(mirror);
    renderer.render(scene, camera);
    renderer.autoClear = false;
    renderer.render(exploded, camera);
    renderer.autoClear = true;
    renderer.setRenderTarget(null);
    exploded.scale.y = 1;
    car.scale.y = 1;
    wall.visible = shade.visible = true;
    renderer.render(scene, camera);
    renderer.autoClear = false;
    if (product) {
      renderer.setClearColor(0x060606);
      renderer.clear();
    }
    if (frame > 210) renderer.clearDepth();
    renderer.render(exploded, camera);
    renderer.autoClear = true;
    let output = renderer.domElement;
    if (product) {
      const square = document.createElement("canvas");
      square.width = square.height = output.height;
      square
        .getContext("2d")
        .drawImage(output, (output.height - output.width) / 2, 0);
      output = square;
    }
    // Project each projector lens through the moving camera. Fade at grazing angles.
    if (!product && frame < 158) {
      const film = document.createElement("canvas");
      film.width = width;
      film.height = output.height;
      const ctx = film.getContext("2d");
      ctx.drawImage(output, 0, 0);
      ctx.globalCompositeOperation = "screen";
      for (const side of [1, -1]) {
        for (const [x, y, z] of [
          [2.365, 2.81, 8.16],
          [3.025, 2.87, 7.71],
        ]) {
          const lens = v(x * side, y, z);
          const direction = eye.clone().sub(lens).normalize();
          const visibility = T.MathUtils.smoothstep(
            direction.z,
            side > 0 ? 0.16 : 0.68,
            side > 0 ? 0.62 : 0.84,
          );
          const radius =
            (0.34 * output.height * camera.projectionMatrix.elements[5]) /
            (2 * lens.distanceTo(eye));
          lens.project(camera);
          const px = ((lens.x + 1) * width) / 2,
            py = ((1 - lens.y) * film.height) / 2;
          ctx.globalAlpha = visibility * (side > 0 ? 1 : 0.63);
          const glow = ctx.createRadialGradient(px, py, 0, px, py, radius);
          glow.addColorStop(0, "#ffffff");
          glow.addColorStop(0.21, "#b5dbffce");
          glow.addColorStop(0.55, "#88beff50");
          glow.addColorStop(1, "#8ec5ff00");
          ctx.fillStyle = glow;
          ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2);
        }
      }
      output = film;
    }
    if (preview) return output.toDataURL("image/jpeg", 0.96);
    function encode(w, quality) {
      scaled.width = product ? (w * 9) / 16 : w;
      scaled.height = (w * 9) / 16;
      const ctx = scaled.getContext("2d", { alpha: false });
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(output, 0, 0, scaled.width, scaled.height);
      return scaled.toDataURL("image/webp", quality);
    }
    return [
      encode(1920, 0.91),
      product ? null : encode(1152, 0.88),
      detail ? output.toDataURL("image/webp", 0.94) : null,
    ];
  };
}
