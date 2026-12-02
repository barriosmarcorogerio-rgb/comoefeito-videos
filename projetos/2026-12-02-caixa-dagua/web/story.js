// "Caixa d'água" (~39 s): casa em corte. Caixa transbordando (gancho) → água direto da rua falta → caixa no chão só pinga →
// sobe a caixa (pressão) → 1.000 L = 1 tonelada → laje enverga → base em cima da parede → enche e transborda → boia → boia trava → ladrão.
const WORDS = await (await fetch('words.json')).json();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const cue = (w, n = 1, end = false) => { let k = 0; for (const x of WORDS) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s; throw new Error('cue não achada: ' + w); };
const DUR = WORDS[WORDS.length - 1].e + 1.5;

const C = {};
const H = 2.5, TOP = H + 0.12, PZ = -0.9, TZ = -0.4, BASEH = 0.14;   // pé-direito, topo da laje, linha dos canos (z), centro da caixa (z)
const FAU = [0.3, 1.15];                                             // torneira (x, y)
const GROUND = [3.0, 0], MID = [0, TOP], WALLP = [-1.4, TOP + BASEH]; // posições da caixa (x, y do fundo)
const TH = 0.8, RB = 0.55, RT = 0.68;                                // caixa: altura, raio do fundo, raio da boca
const sagAt = (x, s) => (Math.abs(x) < 1.4 ? s * (1 - (x / 1.4) ** 2) : 0);

export default {
  fps: 30, total: Math.ceil(DUR * 30),
  build(K, S) {
    const c = (k, w, n = 1) => (C[k] = cue(w, n));
    c('alto', 'alto?'); c('enchente', 'enchente'); c('se', 'se'); c('rua', 'rua,'); c('falta', 'falta'); c('guarda', 'guarda'); c('caixa2', 'caixa', 2); c('chao', 'chão,'); c('pinga', 'pinga.');
    c('sobe', 'sobe'); c('peso', 'peso'); c('canos', 'canos.'); c('mil', 'mil'); c('tonelada', 'tonelada'); c('meio', 'meio'); c('enverga', 'enverga'); c('solucao', 'solução?');
    c('base', 'base'); c('parede', 'parede'); c('ai', 'aí'); c('enche', 'enche', 1); c('transborda', 'transborda'); c('boia', 'boia', 1); c('flutuador', 'flutuador');
    c('trava', 'trava'); c('esse', 'esse'); c('ladrao', 'ladrão'); c('grosso', 'grosso'); c('excesso', 'excesso'); c('sai', 'sai'); c('nao', 'não'); c('casa2', 'casa', 2);
    const T = K.THREE, sc = S.scene;
    K.neighborhood(sc, { roadZ: 13, site: { x0: -3.6, x1: 4.6, z0: -2.2, z1: 2.6 } });
    const g = K.group(sc);
    // casa em corte: 3 paredes, piso, laje com beiral (segmentada para envergar)
    const wallM = K.mat('#f1ece0'), wallE = K.mat('#e9b98f');
    K.box(g, [0.16, H, 2.4], wallE, [-1.4, H / 2, 0]); K.box(g, [0.16, H, 2.4], wallE, [1.4, H / 2, 0]); K.box(g, [2.64, H, 0.16], wallM, [0, H / 2, -1.2]);
    K.box(g, [0.01, H - 0.1, 2.3], wallM, [-1.315, H / 2, 0], { cast: false }); K.box(g, [0.01, H - 0.1, 2.3], wallM, [1.315, H / 2, 0], { cast: false });
    K.concreteBox(g, [2.64, 0.06, 2.4], [0, 0.03, 0]);
    // janela na parede do fundo (para ler como casa)
    const win = K.group(g, [-0.65, 1.55, -1.11]); for (const [w, h, x, y] of [[0.8, 0.05, 0, 0.32], [0.8, 0.05, 0, -0.32], [0.05, 0.69, -0.4, 0], [0.05, 0.69, 0.4, 0], [0.03, 0.6, 0, 0]]) K.box(win, [w, h, 0.05], K.M.white, [x, y, 0]);
    K.box(win, [0.76, 0.6, 0.01], K.mat('#9fd3f0', { roughness: 0.1, emissive: '#bfe6ff', emissiveIntensity: 0.25 }), [0, 0, -0.01], { cast: false });
    const slab = K.concreteBox(g, [4.4, 0.12, 2.6], [0, H + 0.06, 0]);
    { const geo = new T.BoxGeometry(4.4, 0.12, 2.6, 60, 1, 1), uv = geo.attributes.uv, n = geo.attributes.normal;
      for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); const [a, b] = ax > 0.5 ? [2.6, 0.12] : ay > 0.5 ? [4.4, 2.6] : [4.4, 0.12]; uv.setXY(i, uv.getX(i) * a / 0.5, uv.getY(i) * b / 0.5); }
      slab.geometry.dispose(); slab.geometry = geo; slab.userData.base = Float32Array.from(geo.attributes.position.array); }
    const cracks = K.group(g); const crk = [-0.25, 0.05, 0.3].map((x, i) => K.crack(cracks, K.crackPath([x, H + 0.0, 1.305], [x + (i - 1) * 0.06, H + 0.11, 1.305], 4, 0.02, 3 + i), { r: 0.014 }));
    // pia + gabinete + torneira cromada
    K.box(g, [0.6, 0.74, 0.42], K.M.wood, [FAU[0], 0.37 + 0.06, -0.9]); K.box(g, [0.64, 0.12, 0.46], K.mat('#f7f7f4', { roughness: 0.3 }), [FAU[0], 0.86, -0.9]);
    K.box(g, [0.46, 0.02, 0.3], K.mat('#9aa3ad', { metalness: 0.6, roughness: 0.3 }), [FAU[0], 0.925, -0.88], { cast: false });
    const chrome = K.mat('#e6ebef', { metalness: 0.5, roughness: 0.3 });
    K.cyl(g, 0.035, 0.22, chrome, [FAU[0], FAU[1], PZ + 0.09], { rot: [Math.PI / 2, 0, 0] }); K.cyl(g, 0.03, 0.12, chrome, [FAU[0], FAU[1] - 0.05, PZ + 0.2]);
    K.cyl(g, 0.05, 0.03, K.mat('#d94040'), [FAU[0], FAU[1] + 0.06, PZ + 0.09]);
    // canos (marrom PVC) recalculados a cada quadro
    const pvc = K.mat('#c4874a', { roughness: 0.55 }), pvcL = K.mat('#c4874a', { roughness: 0.55 });
    const unit = new T.CylinderGeometry(1, 1, 1, 16), ball = new T.SphereGeometry(1, 14, 10);
    const mkPipe = (n, r, m) => { const segs = [], joints = []; for (let i = 0; i < n; i++) { const s = K.add(g, unit, m); s.scale.set(r, 1, r); segs.push(s); } for (let i = 0; i < n + 1; i++) { const j = K.add(g, ball, m); j.scale.setScalar(r * 1.25); joints.push(j); }
      return { set(pts) { segs.forEach((s, i) => { const A = pts[i], B = pts[i + 1]; if (!A || !B) { s.visible = false; return; } const a = new T.Vector3(...A), b = new T.Vector3(...B), d = b.clone().sub(a), L = d.length(); s.visible = L > 1e-3; if (!s.visible) return; s.position.copy(a).add(b).multiplyScalar(0.5); s.scale.y = L; s.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); });
        joints.forEach((j, i) => { const p = pts[i]; j.visible = !!p; if (p) j.position.set(...p); }); }, hide() { segs.concat(joints).forEach((m) => (m.visible = false)); }, segs }; };
    const down = mkPipe(3, 0.03, pvc), supply = mkPipe(4, 0.03, pvc), street = mkPipe(3, 0.03, pvc), ladrao = mkPipe(2, 0.055, pvcL);
    // hidrômetro na rua (caixinha com relógio)
    const meter = K.group(g, [4.4, 0, PZ]); K.box(meter, [0.3, 0.45, 0.2], K.mat('#e8e4da'), [0, 0.22, 0]); K.cyl(meter, 0.08, 0.03, K.mat('#2f80ed'), [0, 0.3, 0.11], { rot: [Math.PI / 2, 0, 0] });
    // caixa d'água azul (inteira, com tampa) e versão em corte (sem o quarto da frente) com a água dentro
    const tank = K.group(g); const blue = new T.MeshPhysicalMaterial({ color: '#2f6fd6', roughness: 0.38, clearcoat: 0.6 }), blueIn = new T.MeshPhysicalMaterial({ color: '#4d8be8', roughness: 0.5, side: T.DoubleSide });
    const full = K.group(tank), cut = K.group(tank);
    K.add(full, new T.CylinderGeometry(RT, RB, TH, 48), blue, [0, TH / 2, 0]);
    for (const y of [0.18, 0.42, 0.66]) K.add(full, new T.TorusGeometry(RB + (RT - RB) * y / TH + 0.008, 0.018, 8, 48), blue, [0, y, 0], { rot: [Math.PI / 2, 0, 0] });
    const lid = K.group(tank); K.add(lid, new T.CylinderGeometry(RT + 0.05, RT + 0.05, 0.06, 48), blue, [0, TH + 0.03, 0]); K.add(lid, new T.CylinderGeometry(0.12, RT + 0.02, 0.14, 48), blue, [0, TH + 0.13, 0]);
    K.add(cut, new T.CylinderGeometry(RT, RB, TH, 48, 1, true, Math.PI / 4, Math.PI * 1.5), blueIn, [0, TH / 2, 0]); K.add(cut, new T.CircleGeometry(RB, 48), blueIn, [0, 0.01, 0], { rot: [-Math.PI / 2, 0, 0] });
    const waterM = K.mat('#5ec8ff', { roughness: 0.1, transparent: true, opacity: 0.85, emissive: '#2a9fe0', emissiveIntensity: 0.2 });
    const water = K.add(cut, new T.CylinderGeometry(1, 1, 1, 48, 1, false, Math.PI / 4, Math.PI * 1.5), waterM, [0, 0, 0], { cast: false });
    // boia: haste + bola no nível da água, presa na entrada
    const boia = K.group(cut, [0.3, 0, -0.05]); const arm = K.add(boia, new T.CylinderGeometry(0.012, 0.012, 0.42, 8), chrome, [0, 0, 0]); const bob = K.add(boia, new T.SphereGeometry(0.1, 20, 14), K.mat('#f6f2ea', { roughness: 0.4 }), [0, 0, 0]);
    // base de concreto sobre a parede
    const pad = K.concreteBox(g, [1.5, BASEH, 1.5], [WALLP[0], TOP + BASEH / 2, TZ]);
    // partículas: gotas da torneira, transbordo, entrada, ladrão, água da rua
    const P = (n, col = '#3fa2ff', s = 0.035) => { const p = K.particles(g, n, col, s); p.im.frustumCulled = false; return p; };
    const tap = P(40), over = P(140), inflow = P(40), jet = P(90, '#3fa2ff', 0.04), streetW = P(30), puddle = P(1, '#3fa2ff', 1);
    const greens = K.group(g); [0, 1].forEach((i) => K.arrow(greens, [0, 0.45 - i * 0.55, 0], [0, -0.05 - i * 0.55, 0], '#2fb36a', 0.03));
    const reds = K.group(g); [-0.4, 0, 0.4].forEach((x) => K.arrow(reds, [x, 0.55, 0], [x, -0.02, 0], '#e23b3b', 0.04));
    const guy = K.mascot(sc, [0.95, 0.06, 0.35], 0.95); guy.root.rotation.y = -0.45;
    return { slab, cracks, crk, down, supply, street, ladrao, meter, tank, full, cut, lid, water, boia, arm, bob, pad, tap, over, inflow, jet, streetW, greens, reds, guy };
  },
  // estado da caixa: posição do fundo (x, y), envergada, nível da água (1 = boca)
  state(t) {
    const e = (a, d) => 0;
    let x = WALLP[0], y = WALLP[1], present = true, sag = 0;
    if (t >= C.se - 0.05 && t < C.caixa2 - 0.35) present = false;
    if (t >= C.caixa2 - 0.35 && t < C.sobe) { x = GROUND[0]; y = GROUND[1] + Math.max(0, 1 - (t - (C.caixa2 - 0.35)) / 0.35) * 3; }
    if (t >= C.sobe && t < C.solucao + 0.1) { const k = Math.min(1, (t - C.sobe) / 0.7), kk = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; x = GROUND[0] + (MID[0] - GROUND[0]) * kk; y = Math.max(GROUND[1] + (MID[1] - GROUND[1]) * kk + Math.sin(kk * Math.PI) * 0.6, 0);
      const s = Math.min(1, Math.max(0, (t - C.meio + 0.1) / 1.2)); sag = 0.3 * (s * s * (3 - 2 * s)); y += -sag * (k >= 1 ? 1 : 0); }
    if (t >= C.solucao + 0.1 && t < C.base + 0.2) { const k = Math.min(1, (t - C.solucao - 0.1) / 0.6), kk = k * k * (3 - 2 * k); const s0 = 0.3 * (1 - kk); sag = s0; x = MID[0] + (WALLP[0] - MID[0]) * kk; y = TOP - s0 + (WALLP[1] - TOP) * kk + Math.sin(kk * Math.PI) * 0.25; }
    return { x, y, present, sag };
  },
  camera(t, O, Kit) {
    const k = (t, pos, look, fov = 48) => ({ t, pos, look, fov });
    const keys = [
      k(0, [-0.4, 2.3, 3.6], [-1.2, 3.0, -0.3], 52), k(C.se - 0.12, [-0.2, 2.1, 4.4], [-0.9, 2.6, -0.3], 52),                       // caixa transbordando
      k(C.se - 0.09, [4.6, 0.9, 2.6], [3.2, 0.4, PZ], 50), k(C.guarda - 0.35, [3.6, 1.0, 2.5], [2.0, 0.6, PZ], 50),                // rua → casa
      k(C.guarda - 0.32, [2.3, 1.6, 6.4], [1.6, 0.9, -0.3], 52), k(C.chao - 0.1, [2.1, 1.5, 5.8], [1.5, 0.9, -0.3], 52),
      k(C.chao - 0.07, [0.9, 1.15, 1.3], [0.3, 1.0, PZ], 50), k(C.sobe - 0.25, [0.8, 1.15, 1.0], [0.3, 1.0, PZ], 50),             // torneira pinga
      k(C.sobe - 0.22, [1.2, 2.2, 6.6], [0.6, 1.9, -0.3], 52), k(C.peso + 0.3, [0.9, 2.1, 6.2], [0.4, 1.8, -0.3], 52),
      k(C.peso + 0.33, [0.7, 1.5, 2.0], [0.2, 1.6, PZ], 50), k(C.mil - 0.25, [0.6, 1.45, 1.8], [0.2, 1.55, PZ], 50),            // jato forte
      k(C.mil - 0.22, [0.4, 3.6, 3.4], [0, 2.8, -0.4], 50), k(C.meio - 0.2, [0.3, 3.5, 3.1], [0, 2.75, -0.4], 50),             // 1 tonelada
      k(C.meio - 0.17, [0.45, 1.4, 4.9], [0.3, 2.0, 0], 50), k(C.solucao - 0.1, [0.4, 1.35, 4.5], [0.3, 2.0, 0], 50),               // laje enverga (de dentro)
      k(C.solucao - 0.07, [-0.4, 2.9, 5.8], [-1.0, 2.55, -0.3], 52), k(C.ai - 0.2, [-0.6, 2.8, 5.4], [-1.1, 2.55, -0.3], 52),
      k(C.ai - 0.17, [-1.1, 3.85, 2.9], [-1.35, 3.0, TZ], 50), k(C.trava + 0.6, [-1.2, 3.8, 2.7], [-1.38, 3.05, TZ], 50),       // dentro da caixa
      k(C.esse - 0.25, [-1.5, 3.3, 4.2], [-2.0, 2.8, TZ], 52), k(C.sai - 0.3, [-1.7, 3.1, 4.6], [-2.1, 2.6, TZ], 52),        // ladrão
      k(C.sai - 0.27, [-1.5, 2.0, 6.6], [-1.8, 1.7, 0], 52), k(DUR, [-1.2, 2.1, 7.1], [-1.6, 1.75, 0], 52),
    ];
    return Kit.camAt(keys, t);
  },
  frame(t, O, K) {
    const { slab, cracks, crk, down, supply, street, ladrao, tank, full, cut, lid, water, boia, arm, bob, pad, tap, over, inflow, jet, streetW, greens, reds, guy } = O;
    const st = this.state(t); const tx = st.x, ty = st.y, sag = st.sag;
    // laje envergando
    { const pos = slab.geometry.attributes.position, b = slab.userData.base; for (let i = 0; i < pos.count; i++) pos.setY(i, b[i * 3 + 1] - sagAt(b[i * 3], sag)); pos.needsUpdate = true; slab.geometry.computeVertexNormals(); }
    cracks.position.y = -sag; crk.forEach((c, i) => c.set(K.clamp((sag - 0.05 - i * 0.02) / 0.06)));
    // caixa
    tank.visible = st.present; tank.position.set(tx, ty, TZ);
    const inside = t >= C.ai - 0.2 && t < C.esse - 0.25; full.visible = !inside; cut.visible = inside; lid.visible = !inside;
    pad.visible = t < C.se - 0.05 || t >= C.base - 0.25; pad.position.z = TZ + (1 - K.easeOut(K.prog(t, C.base - 0.25, 0.4))) * (t >= C.base - 0.25 ? 2.2 : 0);
    // nível da água (1 = boca da caixa) e fluxo de entrada
    const lv = (() => { if (t < C.boia) return 0.7 + 0.32 * K.ease(K.prog(t, C.ai, C.transborda + 0.3 - C.ai)); if (t < C.trava - 0.3) return 1.02 - 0.12 * K.ease(K.prog(t, C.boia, 0.8));
      if (t < C.ladrao) return 0.9 + 0.12 * K.ease(K.prog(t, C.trava - 0.3, 0.8)); return 1.02 - 0.08 * K.ease(K.prog(t, C.ladrao, 0.8)); })();
    const lvl = Math.min(lv, 1) * TH * 0.98; const rAt = (h) => RB + (RT - RB) * h / TH - 0.02;
    water.scale.set(rAt(lvl / 2), lvl, rAt(lvl / 2)); water.position.y = lvl / 2 + 0.01;
    const bobY = Math.min(lv, 0.97) * TH; boia.position.y = 0; bob.position.set(0, bobY + 0.02, 0.2); arm.position.set(0, (bobY + TH * 0.88) / 2, 0.1); arm.rotation.x = Math.atan2(0.2, TH * 0.88 - bobY) * 0;
    const boiaOn = t >= C.boia - 0.2; boia.visible = boiaOn; boia.scale.setScalar(Math.max(1e-3, K.backOut(K.prog(t, C.boia - 0.2, 0.4))));
    K.highlight(bob, Math.max(0.6 * K.glow(t, C.boia, C.flutuador + 2.0), 0)); bob.material.emissive?.set(t > C.trava - 0.2 && t < C.ladrao ? '#e23b3b' : '#ffd23f'); if (t > C.trava - 0.2 && t < C.ladrao) bob.material.emissiveIntensity = 0.45;
    const inflowOn = inside && (t < C.boia + 0.5 || t > C.trava - 0.3);
    inflow.set((i) => { if (!inflowOn) return null; const ph = (t * 2.2 + i / 40) % 1; return [tx + 0.36 - ph * 0.05, ty + 0.66 - ph * ph * (0.66 - lvl), TZ - 0.42 + Math.sin(i) * 0.015]; });
    // transbordo: gancho (caixa tampada no alto) e fase de dentro
    const overOn = (t < C.se - 0.05) || (inside && lv > 1.0 && t > C.transborda - 0.3);
    over.set((i) => { if (!overOn || i >= 80) return null; const side = i % 2 ? 1 : -1, j = (i >> 1) % 4, ph = (t * 0.8 + i * 0.137) % 1; const ang = side * (Math.PI / 2 + (j - 1.5) * 0.28);
      const r0 = RT + 0.05 + ph * 0.18, y = ty + TH + 0.02 - ph * ph * 3.0; if (y < TOP + 0.02) return null; return [tx + Math.sin(ang) * r0, y, TZ + Math.cos(ang) * r0, 0.85]; });
    // canos: descida até a torneira; entrada da rua até a caixa; ladrão
    const showPipes = st.present && !(t >= C.caixa2 - 0.35 && t < C.caixa2) && !(t >= C.sobe && t < C.sobe + 0.7) && !(t >= C.solucao + 0.1 && t < C.solucao + 0.7);
    if (showPipes) { down.set([[tx, ty + 0.05, PZ], [tx, FAU[1], PZ], [FAU[0], FAU[1], PZ]]); const sx = tx + 0.36, sy = ty + 0.66;
      supply.set(ty < 1 ? [[4.4, 0.08, PZ - 0.45], [sx, 0.08, PZ - 0.45], [sx, sy, PZ - 0.45], [sx, sy, TZ - 0.42], null] : [[4.4, 0.08, -1.42], [2.3, 0.08, -1.42], [2.3, TOP + 0.08, -1.42], [sx, TOP + 0.08, -1.42], [sx, sy, -1.42]]);
      if (ty > 1) supply.segs[3].visible = true; }
    else { down.hide(); supply.hide(); }
    if (ty > 1 && showPipes) { /* trecho final da entrada atravessa a parede da caixa */ }
    const streetOn = t >= C.se - 0.05 && t < C.caixa2 - 0.35; if (streetOn) street.set([[4.4, 0.08, PZ], [FAU[0], 0.08, PZ], [FAU[0], FAU[1], PZ], [FAU[0], FAU[1], PZ]]); else street.hide();
    const sp = (t - C.rua) * 1.0; streetW.set((i) => { if (!streetOn || t > C.falta + 0.2) return null; const ph = (t * 1.3 + i / 30) % 1; return [4.4 - ph * 4.1, 0.08, PZ + 0.04, 0.9]; });
    const lp = K.prog(t, C.ladrao - 0.25, 0.45), ladOn = t >= C.ladrao - 0.25; const ly = ty + TH * 0.93;
    if (ladOn) { const x0 = tx - RT + 0.1, x1 = x0 - (0.95 * K.easeOut(lp)); ladrao.set([[x0 + 0.25, ly, TZ + 0.15], [x0, ly, TZ + 0.15], [Math.min(x0, x1), ly, TZ + 0.15]]); } else ladrao.hide();
    K.highlight(ladrao.segs[1], 0.5 * K.glow(t, C.ladrao, C.excesso + 1.2));
    const jetOn = t > C.ladrao + 0.3; const lx = tx - RT + 0.1 - 0.95;
    jet.set((i) => { if (!jetOn) return null; const ph = (t * 1.1 + i / 90) % 1; const y = ly - ph * ph * 3.4; return y < 0.04 ? null : [lx - 0.06 - ph * 0.5, y, TZ + 0.15 + Math.sin(i * 3.1) * 0.03]; });
    // torneira: pinga (caixa no chão) / jato forte (caixa no alto)
    const strong = (t >= C.sobe + 0.6 && t < C.mil) || (t >= C.sai - 0.3); const drip = !strong && t >= C.chao - 0.3 && t < C.sobe + 0.6 || (t >= C.rua && t < C.falta);
    tap.set((i) => { if (strong) { const ph = (t * 2.0 + i / 40) % 1; return [FAU[0], FAU[1] - 0.12 - ph * 0.23, PZ + 0.2, 1.1]; } if (drip) { if (i > 0) return null; const ph = (t * 0.9) % 1; return [FAU[0], FAU[1] - 0.12 - ph * ph * 0.23, PZ + 0.2, 1]; } return null; });
    // setas
    greens.visible = t >= C.peso - 0.1 && t < C.mil; greens.position.set(tx + 0.1, 2.25 - ((t * 1.2) % 1) * 0.15, PZ + 0.08);
    reds.visible = t >= C.mil - 0.1 && t < C.solucao + 0.1; reds.position.set(tx, ty + 0.02, TZ + RT + 0.12); reds.scale.setScalar(1 + 0.25 * K.ease(K.prog(t, C.tonelada, 0.4)));
    // mascote
    const PS = [[0, 'scared'], [C.se, 'think'], [C.guarda - 0.3, 'point'], [C.chao, 'shrug'], [C.sobe - 0.2, 'pointUp'], [C.peso + 0.3, 'thumb'], [C.mil - 0.2, 'think'], [C.meio - 0.2, 'scared'],
      [C.solucao - 0.1, 'point'], [C.parede, 'thumb'], [C.ai - 0.2, 'scared'], [C.boia, 'point'], [C.flutuador + 0.8, 'thumb'], [C.trava - 0.3, 'shrug'], [C.ladrao - 0.2, 'point'], [C.excesso, 'thumb'], [C.nao, 'up']];
    let pose = 'idle'; for (const [tt, p] of PS) if (t >= tt) pose = p; guy.pose(pose, t);
    const outside = t >= C.esse - 0.25;   // no fim ele fica do lado de fora, olhando a água do ladrão
    if (outside) { guy.root.position.set(-2.45, 0.0, 1.0); guy.root.rotation.y = 0.55; } else if (t < C.se) { guy.root.position.set(-0.4, 0.06, 0.6); guy.root.rotation.y = -0.2; } else { guy.root.position.set(0.95, 0.06, 0.35); guy.root.rotation.y = -0.45; }
    guy.root.visible = (t >= C.guarda - 0.32 && t < C.chao - 0.07) || (t >= C.sobe - 0.22 && t < C.peso + 0.33) || (t >= C.meio - 0.17 && t < C.solucao - 0.07) || t >= C.sai - 0.27;
  },
  overlay(t, O, OV, K) {
    const w = (a, b) => (t >= a && t < b ? 1 : 0) * K.prog(t, a, 0.2);
    const st = this.state(t);
    OV.hook("Por que a *caixa d'água* fica lá no alto?", K.prog(t, 0, 0.15) * (1 - K.prog(t, C.alto + 0.35, 0.2)), 0.17);
    OV.label([3.0, 0.45, PZ], 'ÁGUA DA RUA', w(C.rua - 0.4, C.falta), '#3fa2ff', 64);
    OV.label([1.8, 0.5, PZ], 'ACABOU!', w(C.falta, C.guarda - 0.35), '#e23b3b');
    OV.label([FAU[0], FAU[1] + 0.25, PZ + 0.2], 'SÓ PINGA', w(C.chao, C.sobe - 0.25), '#e23b3b');
    OV.label([0.1, 2.0, PZ], 'O PESO EMPURRA', w(C.peso, C.mil - 0.25), '#2fb36a', 64);
    OV.label([0, TOP + 1.25, TZ], '1.000 L = 1 TONELADA', w(C.mil, C.meio - 0.2), '#e23b3b', 60);
    OV.label([0, H - 0.35, 1.3], 'A LAJE ENVERGA', w(C.enverga - 0.3, C.solucao - 0.1), '#e23b3b', 64);
    OV.label([WALLP[0], TOP - 0.55, 1.3], 'EM CIMA DA PAREDE', w(C.base, C.ai - 0.2), '#2fb36a', 60);
    OV.label([st.x, st.y + 1.15, TZ], 'TRANSBORDA', w(C.transborda - 0.2, C.boia - 0.1), '#e23b3b');
    OV.label([st.x - RT - 0.5, st.y + 1.1, TZ + 0.15], 'MAIS GROSSO', w(C.ladrao + 2.05, C.sai - 0.3), '#2fb36a', 64);
    OV.label([-2.9, 1.7, TZ], 'SAI AQUI FORA', w(C.sai - 0.1, DUR - 1.6), '#2fb36a', 64);
    const nm = (txt, sub, a, b) => OV.name(txt, K.prog(t, a - 0.05, 0.35) * (1 - K.prog(t, b, 0.25)), 0.2, sub);
    nm('BOIA', 'fecha a água quando enche', C.boia, C.boia + 2.4); nm('LADRÃO', 'o cano do excesso', C.ladrao, C.ladrao + 2.0);
    OV.confetti(t, K.prog(t, DUR - 1.6, 0.3));
    OV.cta('QUAL A PRÓXIMA? 👇', K.prog(t, DUR - 1.5, 0.35));
  },
};
