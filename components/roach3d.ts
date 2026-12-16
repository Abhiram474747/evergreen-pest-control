import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Procedural 3D American cockroach (side-view reference: chestnut wing covers,
 * tan pronotum, orange spiny legs). Six IK legs walk a real tripod gait,
 * antennae whip, and the bug darts in bursts. Units: body length = 1.
 */

export type RoachInput = {
  t: number;
  dt: number;
  vitality: number; // 1 lively → 0 spent
  intensity: number; // 0..1 spray on the bug right now
  engaged: boolean; // spraying has started
  entrance: number; // 0..1 run-in progress
  ko: number; // 0..1 flipping onto its back
  dead: number; // 0..1 fully out cold
};

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth01 = (t: number) => t * t * (3 - 2 * t);
const wrapPi = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

const Y = new THREE.Vector3(0, 1, 0);
const _d = new THREE.Vector3();
const _p = new THREE.Vector3();
const _k = new THREE.Vector3();
const _f = new THREE.Vector3();

function segGeo(len: number, r0: number, r1: number, spines: number, spineLen: number, knee: boolean) {
  const parts: THREE.BufferGeometry[] = [];
  const cyl = new THREE.CylinderGeometry(r1, r0, len, 8, 1);
  cyl.translate(0, len / 2, 0);
  parts.push(cyl);
  if (knee) {
    const s = new THREE.SphereGeometry(r1 * 1.35, 8, 6);
    s.translate(0, len, 0);
    parts.push(s);
  }
  for (let i = 0; i < spines; i++) {
    const f = (i + 0.7) / (spines + 0.4);
    const r = lerp(r0, r1, f);
    for (const side of [1, -1]) {
      const c = new THREE.ConeGeometry(r * 0.5, spineLen, 5);
      c.translate(0, spineLen / 2, 0);
      c.rotateZ(-side * 1.15);
      c.translate(side * r * 0.7, len * f, 0);
      parts.push(c);
    }
  }
  return mergeGeometries(parts)!;
}

function ellipsoid(sx: number, sy: number, sz: number, mat: THREE.Material, w = 24, h = 16) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, w, h), mat);
  m.scale.set(sx, sy, sz);
  return m;
}

type Leg = {
  hip: THREE.Vector3;
  side: number;
  pair: number;
  phase: number;
  home: THREE.Vector3;
  l1: number;
  l2: number;
  femur: THREE.Group;
  tibia: THREE.Group;
  tarsus: THREE.Group;
  seed: number;
};

type Antenna = { segs: THREE.Group[]; side: number; seed: number };

export class Roach3D {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 10, 8000);
  tilt = new THREE.Group(); // fixed 3/4 view tilt
  root = new THREE.Group(); // yaw + position
  private roll = new THREE.Group(); // flip onto back
  private content = new THREE.Group(); // everything that moves with the body
  private center = new THREE.Object3D();
  private legs: Leg[] = [];
  private antennae: Antenna[] = [];
  private wings: THREE.Mesh[] = [];
  private abdomen = new THREE.Group();
  private bodyG = new THREE.Group();
  private shadow: THREE.Mesh;
  private W = 1;
  private H = 1;
  private S = 300;
  private homeX = 0;
  private homeY = 0;

  // behaviour state
  private px = -9999;
  private py = 0;
  private yaw = 0;
  private spd = 0; // body lengths / second
  private freq = 0;
  private gait = 0;
  private panic = 0.1;
  private wx = 0;
  private wy = 0;
  private wait = 0;
  private pause = 0;
  private started = false;
  private arrived = false;
  private sx = 0;
  private sy = 0;
  readonly screen = { x: 0, y: 0 };

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    this.renderer.setClearAlpha(0);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    const pm = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.7;
    pm.dispose();

    this.scene.add(new THREE.HemisphereLight(0xcfffe6, 0x0b2a16, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 2.6);
    key.position.set(300, 600, 700);
    const rim = new THREE.DirectionalLight(0x5dffa0, 2.2);
    rim.position.set(-500, 250, -300);
    this.scene.add(key, rim);

    this.build();

    this.tilt.rotation.x = 0.17;
    this.scene.add(this.tilt);
    this.tilt.add(this.root);
    this.root.add(this.roll);
    this.roll.add(this.content);

    // contact shadow
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(0,0,0,0.65)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    this.shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 0.8),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
    );
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = 0.002;
    this.root.add(this.shadow);
  }

  // ───────────────────────── model ─────────────────────────
  private build() {
    const wingMat = new THREE.MeshPhysicalMaterial({ color: 0x5a2210, roughness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.22 });
    const wingMat2 = new THREE.MeshPhysicalMaterial({ color: 0x7a3414, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.3 });
    const shield = new THREE.MeshPhysicalMaterial({ color: 0xc98233, roughness: 0.4, clearcoat: 0.7 });
    const dark = new THREE.MeshPhysicalMaterial({ color: 0x2a1008, roughness: 0.3, clearcoat: 0.8 });
    const belly = new THREE.MeshStandardMaterial({ color: 0xc4651f, roughness: 0.55 });
    const ridge = new THREE.MeshStandardMaterial({ color: 0x7c3510, roughness: 0.6 });
    const legMat = new THREE.MeshStandardMaterial({ color: 0xa84a1c, roughness: 0.45 });
    const legDark = new THREE.MeshStandardMaterial({ color: 0x86360f, roughness: 0.5 });
    const antMat = new THREE.MeshStandardMaterial({ color: 0x5c2b14, roughness: 0.5 });

    const c = this.content;
    c.position.y = -0.2;
    this.center.position.set(0, 0.35, 0);
    c.add(this.center);
    const B = this.bodyG;
    B.position.y = 0.13;
    c.add(B);

    // abdomen block (rotates for the waddle) – belly + ridges + wing covers + cerci
    B.add(this.abdomen);
    const ab = this.abdomen;
    ab.position.set(-0.1, 0, 0);
    const bellyM = ellipsoid(0.56, 0.075, 0.25, belly);
    bellyM.position.set(0, 0.15, 0);
    ab.add(bellyM);
    for (let i = 0; i < 7; i++) {
      const r = ellipsoid(0.035, 0.085, 0.255 - Math.abs(i - 3) * 0.012, ridge, 10, 8);
      r.position.set(-0.42 + i * 0.14, 0.15, 0);
      ab.add(r);
    }
    for (const s of [1, -1]) {
      const w = ellipsoid(0.6, 0.15, 0.2, s > 0 ? wingMat : wingMat2, 28, 16);
      w.position.set(-0.02, 0.255, s * 0.1);
      w.rotation.x = s * -0.06;
      this.wings.push(w);
      ab.add(w);
      const cer = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.13, 6), antMat);
      cer.rotation.z = Math.PI / 2 + 0.2;
      cer.position.set(-0.66, 0.17, s * 0.05);
      ab.add(cer);
    }

    // thorax: pronotum shield + two dark patches
    const pron = ellipsoid(0.23, 0.11, 0.28, shield, 24, 14);
    pron.position.set(0.31, 0.27, 0);
    pron.rotation.z = -0.08;
    B.add(pron);
    for (const s of [1, -1]) {
      const patch = ellipsoid(0.07, 0.025, 0.085, dark, 14, 8);
      patch.position.set(0.32, 0.372, s * 0.1);
      B.add(patch);
    }
    const thorax = ellipsoid(0.2, 0.12, 0.22, wingMat2);
    thorax.position.set(0.22, 0.17, 0);
    B.add(thorax);

    // head, eyes, mouth
    const head = ellipsoid(0.1, 0.085, 0.1, dark);
    head.position.set(0.53, 0.16, 0);
    B.add(head);
    for (const s of [1, -1]) {
      const eye = ellipsoid(0.03, 0.04, 0.03, new THREE.MeshPhysicalMaterial({ color: 0x050302, roughness: 0.1, clearcoat: 1 }), 10, 8);
      eye.position.set(0.56, 0.2, s * 0.075);
      B.add(eye);
    }
    const mouth = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 6), legDark);
    mouth.rotation.z = -Math.PI / 2 - 0.6;
    mouth.position.set(0.62, 0.11, 0);
    B.add(mouth);

    // antennae: nested segments so bends accumulate into smooth whips
    const SEG = 14;
    const segLen = 0.095;
    const antGeo = new THREE.CylinderGeometry(0.0035, 0.0065, segLen, 5);
    antGeo.translate(0, segLen / 2, 0);
    for (const side of [1, -1]) {
      const baseG = new THREE.Group();
      baseG.position.set(0.58, 0.2, side * 0.04);
      baseG.rotation.set(0, side * 0.55, -Math.PI / 2 + 0.7);
      B.add(baseG);
      const segs: THREE.Group[] = [];
      let parent: THREE.Object3D = baseG;
      for (let i = 0; i < SEG; i++) {
        const g = new THREE.Group();
        if (i > 0) g.position.y = segLen;
        const m = new THREE.Mesh(antGeo, antMat);
        g.add(m);
        parent.add(g);
        segs.push(g);
        parent = g;
      }
      this.antennae.push({ segs, side, seed: Math.random() * 10 });
    }

    // legs
    const hipX = [0.32, 0.06, -0.2];
    const reach = [1.0, 1.0, 1.1];
    for (let pair = 0; pair < 3; pair++) {
      const k = [1.0, 1.08, 1.3][pair];
      const l1 = 0.25 * k;
      const l2 = 0.31 * k;
      const l3 = 0.115;
      const gF = segGeo(l1, 0.042, 0.032, 2, 0.03, true);
      const gT = segGeo(l2, 0.026, 0.015, 4, 0.04, true);
      const gA = segGeo(l3, 0.011, 0.005, 0, 0, false);
      for (const side of [1, -1]) {
        const mk = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
          const g = new THREE.Group();
          g.add(new THREE.Mesh(geo, mat));
          c.add(g);
          return g;
        };
        this.legs.push({
          hip: new THREE.Vector3(hipX[pair], 0.31, side * 0.12),
          side,
          pair,
          phase: (pair + (side > 0 ? 0 : 1)) % 2 === 0 ? 0 : 0.5,
          home: new THREE.Vector3(hipX[pair] + [0.3, 0.0, -0.36][pair], 0.105, side * (0.3 + pair * 0.04) * reach[pair]),
          l1,
          l2,
          femur: mk(gF, legDark),
          tibia: mk(gT, legMat),
          tarsus: mk(gA, legDark),
          seed: Math.random() * 10,
        });
      }
    }
    this.legs.forEach((l) => (l.hip = l.hip.clone()));
  }

  // ───────────────────────── layout ─────────────────────────
  resize(W: number, H: number, dpr: number) {
    this.W = W;
    this.H = H;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(W, H, false);
    this.camera.aspect = W / H;
    this.camera.position.z = H / 2 / Math.tan((this.camera.fov * Math.PI) / 360);
    this.camera.far = this.camera.position.z + 4000;
    this.camera.updateProjectionMatrix();
  }

  setHome(cx: number, cy: number, len: number) {
    this.homeX = cx;
    this.homeY = cy + len * 0.02;
    this.S = len;
    if (!this.started) {
      this.px = -len;
      this.py = this.homeY;
      this.wx = this.homeX;
      this.wy = this.homeY;
      this.started = true;
    }
  }

  // ───────────────────────── IK + gait ─────────────────────────
  private place(g: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) {
    g.position.copy(a);
    _d.subVectors(b, a).normalize();
    g.quaternion.setFromUnitVectors(Y, _d);
  }

  private solveLeg(leg: Leg, foot: THREE.Vector3, poleY: number, poleZ: number) {
    const H = leg.hip;
    _f.copy(foot);
    _d.subVectors(_f, H);
    let dist = _d.length();
    const max = leg.l1 + leg.l2 - 0.002;
    const min = Math.abs(leg.l1 - leg.l2) + 0.01;
    dist = clamp(dist, min, max);
    _d.normalize();
    _f.copy(H).addScaledVector(_d, dist);
    const a = Math.acos(clamp((leg.l1 * leg.l1 + dist * dist - leg.l2 * leg.l2) / (2 * leg.l1 * dist), -1, 1));
    _p.set(0, poleY, leg.side * poleZ);
    _p.addScaledVector(_d, -_p.dot(_d)).normalize();
    _k.copy(H).addScaledVector(_d, Math.cos(a) * leg.l1).addScaledVector(_p, Math.sin(a) * leg.l1);
    this.place(leg.femur, H, _k);
    this.place(leg.tibia, _k, _f);
    // tarsus hangs down from the ankle
    const tip = _d.set(0.1, -1, leg.side * 0.28).normalize().multiplyScalar(0.115).add(_f);
    this.place(leg.tarsus, _f, tip);
  }

  // ───────────────────────── per-frame ─────────────────────────
  update(i: RoachInput) {
    const { dt, t } = i;
    const S = this.S;
    const vit = clamp(i.vitality);
    const alive = 1 - smooth01(clamp(i.ko * 1.4));

    this.panic = Math.max(this.panic - dt * 0.4, i.intensity, i.engaged ? 0.5 : 0.12);

    // ---- locomotion ----------------------------------------------------
    if (i.entrance >= 1 && !this.arrived) {
      this.arrived = true;
      if (Math.abs(this.px - this.homeX) > S * 1.2) {
        this.px = this.homeX;
        this.py = this.homeY;
      }
    }
    if (i.entrance < 1) this.arrived = false;
    let wantSpd = 0;
    const prevX = this.px;
    if (i.entrance < 1) {
      const tx = this.homeX - (1 - i.entrance) * this.W * 0.85;
      this.px = tx;
      this.py = this.homeY;
      this.yaw += wrapPi(0 - this.yaw) * Math.min(1, dt * 10);
      const inst = Math.abs(this.px - prevX) / Math.max(dt, 1e-3) / S;
      this.spd += (clamp(inst, 0, 4.2) - this.spd) * (1 - Math.exp(-dt * 12));
      this.wx = this.px;
      this.wy = this.py;
    } else if (i.ko < 0.02) {
      this.pause -= dt;
      this.wait -= dt;
      const dx = this.wx - this.px;
      const dy = this.wy - this.py;
      const dist = Math.hypot(dx, dy);
      if (this.pause > 0) {
        wantSpd = 0;
      } else if (dist < S * 0.04 || this.wait <= 0) {
        this.pause = (rnd(0.05, 0.3) + lerp(0.05, 1.0, 1 - vit)) * (1.15 - this.panic * 0.75);
        const dir = Math.random() < 0.72 ? (this.px > this.homeX ? -1 : 1) : Math.random() < 0.5 ? -1 : 1;
        this.wx = this.homeX + dir * rnd(0.12, 0.5) * S;
        this.wy = this.homeY + rnd(-0.09, 0.09) * S;
        this.wait = rnd(0.5, 1.1);
      } else {
        const vf = lerp(0.12, 1, Math.pow(vit, 0.7));
        const stagger = vit < 0.3 ? 0.55 + 0.45 * Math.sin(t * 7.3) * Math.sin(t * 3.1) : 1;
        wantSpd = (0.45 + 3.3 * this.panic) * vf * Math.max(0.2, stagger);
        const ux = dx / dist;
        const uy = dy / dist;
        this.spd += (wantSpd - this.spd) * (1 - Math.exp(-dt * 9));
        this.px += ux * this.spd * S * dt;
        this.py += uy * this.spd * S * dt * 0.55;
        if (Math.abs(dx) > S * 0.03) {
          const face = dx < 0 ? Math.PI : 0;
          const slant = clamp(dy / (Math.abs(dx) + 20), -1, 1) * 0.4 * (dx < 0 ? 1 : -1);
          this.yaw += wrapPi(face + slant - this.yaw) * Math.min(1, dt * 11);
        }
      }
      if (this.pause > 0 || wantSpd === 0) this.spd += (0 - this.spd) * (1 - Math.exp(-dt * 14));
    } else {
      this.spd += (0 - this.spd) * (1 - Math.exp(-dt * 6));
    }

    // gait clock
    const moving = this.spd > 0.06;
    const f = moving ? clamp(1.1 + this.spd * 2.5, 0, 9.5) : 0;
    this.freq += (f - this.freq) * (1 - Math.exp(-dt * 12));
    this.gait = (this.gait + this.freq * dt) % 1;
    const ampK = clamp(this.spd / 0.7);
    const A = (0.05 + 0.062 * Math.min(this.spd, 2.4)) * ampK;
    const flail = i.intensity * alive;

    // ---- body ------------------------------------------------------------
    const bob = Math.sin(this.gait * Math.PI * 4) * 0.012 * ampK;
    const shake = Math.sin(t * 61) * 0.008 * flail;
    const waddle = Math.sin(this.gait * Math.PI * 2) * 0.05 * ampK;
    const wobble = vit < 0.3 ? Math.sin(t * 9) * 0.05 * (1 - vit / 0.3) * alive : 0;
    this.content.position.set(shake, -0.2 + bob, 0);
    this.abdomen.rotation.y = waddle;
    this.abdomen.rotation.z = wobble;
    const lean = clamp((this.spd - 1.5) * 0.04, 0, 0.1);
    this.content.rotation.z = -lean * alive;
    this.wings.forEach((w, n) => {
      const up = (flail * 0.25 + clamp(this.spd - 2, 0, 1) * 0.15) * alive;
      w.rotation.z = (n === 0 ? 1 : -1) * 0 + up * 0.0;
      w.position.y = 0.255 + up * 0.03;
      w.rotation.x = (n === 0 ? -0.06 : 0.06) + (n === 0 ? -1 : 1) * up * 0.5;
    });

    // ---- legs ------------------------------------------------------------
    const ko2 = smooth01(clamp((i.ko - 0.15) / 0.8));
    const twitchAmp = (1 - i.dead * 0.9) * ko2;
    for (let n = 0; n < this.legs.length; n++) {
      const leg = this.legs[n];
      const weak = vit < 0.35 ? 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 5 + leg.seed)) : 1;
      const ph = (this.gait + leg.phase + (vit < 0.3 ? Math.sin(t * 3 + leg.seed) * 0.06 : 0)) % 1;
      const duty = 0.6;
      let fx: number;
      let lift = 0;
      if (ph < duty) {
        fx = lerp(A, -A, ph / duty);
      } else {
        const k = (ph - duty) / (1 - duty);
        fx = lerp(-A, A, smooth01(k));
        lift = Math.sin(k * Math.PI);
      }
      const aw = weak * (1 + flail * 0.3);
      _f.set(leg.home.x + fx * aw, leg.home.y + lift * (0.05 + 0.14 * ampK) * aw, leg.home.z + leg.side * lift * 0.035);
      // idle fidget when standing still
      if (!moving) _f.x += Math.sin(t * 2.2 + leg.seed) * 0.004 + (leg.pair === 0 ? Math.sin(t * 9 + leg.seed) * 0.012 * this.panic : 0);

      if (ko2 > 0) {
        const tw = Math.sin(t * 15 + leg.seed * 3) * 0.07 * twitchAmp + Math.sin(t * 6 + leg.seed) * 0.05 * twitchAmp;
        const cx = leg.hip.x + [0.1, 0.02, -0.08][leg.pair] + tw * 0.5;
        const cy = 0.0 + 0.07 + tw * 0.6;
        const cz = leg.side * (0.2 + Math.abs(tw) * 0.8);
        _f.x = lerp(_f.x, cx, ko2);
        _f.y = lerp(_f.y, cy, ko2);
        _f.z = lerp(_f.z, cz, ko2);
      }
      this.solveLeg(leg, _f, lerp(1, -0.35, ko2), lerp(0.5, 1, ko2));
    }

    // ---- antennae ----------------------------------------------------------
    const excite = clamp(0.25 + this.panic * 0.9 + this.spd * 0.12) * alive + 0.05;
    const af = lerp(2.2, 11, clamp(this.panic * alive));
    for (const a of this.antennae) {
      const ph0 = a.seed + (a.side > 0 ? 0 : 1.7);
      a.segs.forEach((g, k) => {
        const kk = k / a.segs.length;
        const sweep = Math.sin(t * af + ph0 + k * 0.38) * 0.2 * excite * (0.3 + kk * 1.3);
        const bend = Math.cos(t * af * 0.8 + ph0 * 1.3 + k * 0.3) * 0.1 * excite * (0.3 + kk);
        const droop = -0.045 - kk * 0.03 - (1 - alive) * 0.09 * kk * 1.5;
        g.rotation.set(sweep, 0, droop + bend);
      });
    }

    // ---- root transform ------------------------------------------------------
    this.sx = this.px;
    this.sy = this.py;
    const hop = Math.sin(clamp(i.ko) * Math.PI) * 0.3;
    this.roll.position.y = 0.2 + hop - clamp(i.ko) * 0.06;
    this.roll.rotation.x = smooth01(clamp(i.ko)) * Math.PI + (i.dead > 0 ? Math.sin(t * 2.2) * 0.02 * (1 - i.dead) : 0);
    this.root.rotation.y = this.yaw;
    this.root.scale.setScalar(S);
    this.root.position.set(this.sx - this.W / 2, this.H / 2 - this.sy, 0);
    this.shadow.visible = true;
    const sh = this.shadow.material as THREE.MeshBasicMaterial;
    sh.opacity = 1 - hop * 1.4;
  }

  render() {
    this.renderer.render(this.scene, this.camera);
    // screen-space position of the body centre (for aiming the spray)
    this.scene.updateMatrixWorld();
    const v = new THREE.Vector3();
    this.center.getWorldPosition(v);
    v.project(this.camera);
    this.screen.x = ((v.x + 1) / 2) * this.W;
    this.screen.y = ((1 - v.y) / 2) * this.H;
  }

  dispose() {
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose();
    });
    this.renderer.dispose();
  }
}
