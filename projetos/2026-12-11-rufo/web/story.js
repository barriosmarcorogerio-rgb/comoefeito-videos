// "Rufo" (~43 s): goteira no canto da parede, vista por dentro (gancho) → promessa: chapinha dobrada → telhado encosta numa parede
// mais alta → chuva escorre pela parede → acha a fresta entre telha e parede → pinga dentro → massa seca, racha, água volta →
// chapa dobrada em L: uma ponta no corte da parede, outra deitada na telha (RUFO) → água bate no rufo e pula para a telha → canto seco.
const WORDS = await (await fetch('words.json')).json();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const cue = (w, n = 1, end = false) => { let k = 0; for (const x of WORDS) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s; throw new Error('cue não achada: ' + w); };
const DUR = WORDS[WORDS.length - 1].e + 1.5;
const C = {};
// casa: parede da frente em z=0; telhado de uma água subindo para trás até encostar na parede alta (z = ZB)
const HW = 1.5, HH = 2.3, EZ = 0.5, EY = 2.45, ZB = -2.4, TY = 3.2, FL = 0.15;
const SL = Math.atan2(TY - EY, EZ - ZB);
const roofY = (z) => EY + (EZ - z) * Math.tan(SL);
const J = roofY(ZB) + 0.04;                     // altura do encontro telha × parede
const GY = J + 0.34;                            // corte (friso) na parede
const MX = 0.05, MZ = -1.4, OX = 1.95, OZ = 1.3; // mascote dentro / fora
const lerp = (a, b, p) => a + (b - a) * p;
const fr = (i, k) => { const v = (Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1; return v < 0 ? v + 1 : v; };

export default {
  fps: 30, total: Math.ceil(DUR * 30),
  build(K, S) {
    const c = (k, w, n = 1) => (C[k] = cue(w, n));
    C.e1 = cue('tudo') - 0.16; c('chapinha', 'chapinha'); c('o1', 'o', 1); c('alta', 'alta'); c('a2', 'a', 2); c('escorre', 'escorre');
    c('la', 'lá'); c('fresta', 'fresta'); C.e4 = cue('pinga') - 0.12; c('tapar', 'tapar'); c('massa', 'massa'); c('seca1', 'seca'); c('racha', 'racha');
    c('volta', 'volta'); c('a6', 'a', 6); c('uma2', 'uma', 2); c('uma3', 'uma', 3); c('corte', 'corte'); c('a7', 'a', 7); c('deita', 'deita'); c('esse', 'esse');
    c('rufo1', 'rufo', 1); c('agora', 'agora'); c('bate2', 'bate', 2); c('pula', 'pula'); c('dai', 'daí'); c('telhado2', 'telhado', 2);
    C.eFim = cue('canto', 2) - 0.15; c('seco', 'seco');
    const Th = K.THREE, sc = S.scene;
    K.neighborhood(sc, { road: false, site: { x0: -2.6, x1: 2.9, z0: -2.6, z1: 2.2 } });
    const g = K.group(sc);
    // parede alta do sobrado ao lado (atrás da casa)
    const tall = K.mat('#cfdbe4', { roughness: 0.9 });
    K.box(g, [5.4, 5.2, 0.3], tall, [0, 2.6, ZB - 0.15]);
    K.box(g, [5.6, 0.12, 0.42], K.M.white, [0, 5.25, ZB - 0.15]);
    for (const x of [-1.6, 1.4]) { K.box(g, [0.9, 0.9, 0.05], K.M.glass, [x, 4.35, ZB + 0.02], { cast: false });
      for (const [bw, bh, bx, by] of [[1.02, 0.07, 0, 0.48], [1.02, 0.09, 0, -0.48], [0.06, 1.0, -0.48, 0], [0.06, 1.0, 0.48, 0]]) K.box(g, [bw, bh, 0.07], K.M.white, [x + bx, 4.35 + by, 0.03 + ZB], { cast: false }); }
    // casa oca (lado direito some nos planos em corte)
    const wall = K.mat('#f3e6cf', { roughness: 0.85 }), trim = K.M.white, inner = K.mat('#efe9dc', { roughness: 0.9 });
    K.box(g, [2 * HW + 0.2, FL, -ZB + 0.2], K.mat('#bdb6aa'), [0, FL / 2, ZB / 2 + 0.05]);
    K.box(g, [2 * HW - 0.2, 0.01, -ZB - 0.15], K.mat('#c9a77c', { roughness: 0.7 }), [0, FL + 0.005, ZB / 2], { cast: false });   // piso
    K.box(g, [2 * HW, HH, 0.12], wall, [0, FL + HH / 2, -0.06]);
    const sideWall = (s) => { const sg = K.group(g); K.box(sg, [0.12, HH, -ZB], wall, [s * (HW - 0.06), FL + HH / 2, ZB / 2]);
      const sh = new Th.Shape(); sh.moveTo(ZB, 0); sh.lineTo(0, 0); sh.lineTo(0, roofY(0) - HH - FL); sh.lineTo(ZB, roofY(ZB) - HH - FL); sh.closePath();
      const m = K.add(sg, new Th.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }), wall, [s * HW - (s > 0 ? 0.12 : 0), HH + FL, 0]); m.rotation.y = -Math.PI / 2; m.position.x = s * HW + (s > 0 ? 0 : 0.12) - (s > 0 ? 0.12 : 0) + (s > 0 ? 0.12 : 0); return sg; };
    sideWall(-1); const right = sideWall(1);
    K.box(g, [2 * HW, roofY(-0.05) - HH - FL, 0.12], wall, [0, HH + FL + (roofY(-0.05) - HH - FL) / 2, -0.06]);
    // porta e janela na frente
    const DX = -0.45; K.box(g, [0.9, 1.95, 0.06], K.mat('#2f6f8f'), [DX, FL + 0.975, 0.03]);
    for (const [bw, bh, bx, by] of [[1.06, 0.09, 0, 2.15], [0.08, 2.05, -0.49, 1.15], [0.08, 2.05, 0.49, 1.15]]) K.box(g, [bw, bh, 0.08], trim, [DX + bx, by, 0.04]);
    const WX = 0.85; K.box(g, [0.8, 0.8, 0.05], K.M.glass, [WX, 1.45, 0.02], { cast: false });
    for (const [bw, bh, bx, by] of [[0.94, 0.08, 0, 0.44], [0.94, 0.1, 0, -0.45], [0.07, 0.9, -0.44, 0], [0.07, 0.9, 0.44, 0]]) K.box(g, [bw, bh, 0.07], trim, [WX + bx, 1.45 + by, 0.04], { cast: false });
    // telhado: forro de madeira por baixo + laje fina + telhas
    const roof = K.group(g, [0, EY, EZ]); roof.rotation.x = SL;
    const RL = Math.hypot(EZ - ZB, TY - EY);
    K.box(roof, [2 * HW + 0.36, 0.06, RL], K.mat('#b24f2e'), [0, -0.03, -RL / 2]);
    K.box(roof, [2 * HW - 0.1, 0.03, RL - 0.6], K.mat('#c79a6a', { roughness: 0.8 }), [0, -0.075, -RL / 2 - 0.25], { cast: false });
    const tileM = [K.M.tile, K.mat('#c95a35'), K.mat('#d66a43')];
    for (let i = 0, x = -HW - 0.12; x <= HW + 0.13; x += 0.17, i++) { const t = K.cyl(roof, 0.075, RL, tileM[i % 3], [x, 0.0, -RL / 2], { seg: 12 }); t.rotation.x = Math.PI / 2; t.scale.z = 0.55; }
    // fresta escura no encontro
    K.box(g, [2 * HW + 0.3, 0.035, 0.03], K.mat('#1d1712'), [0, J - 0.015, ZB + 0.015], { cast: false });
    // mancha e poça por dentro
    const stain = K.add(g, new Th.CircleGeometry(1, 28), K.mat('#5a4a3a', { transparent: true, opacity: 0.55, roughness: 1 }), [0.65, roofY(ZB) - 0.55, ZB + 0.004], { cast: false });
    stain.scale.set(0.75, 0.6, 1);
    const pud = K.add(g, new Th.CircleGeometry(1, 28), K.mat('#3f9ee8', { transparent: true, opacity: 0.75, roughness: 0.1 }), [0.65, FL + 0.014, ZB + 0.45], { cast: false }); pud.rotation.x = -Math.PI / 2;
    // massa no encontro + trincas
    const mortar = K.box(g, [2 * HW + 0.3, 0.11, 0.1], K.mat('#d8c9a8', { roughness: 1 }), [0, J + 0.03, ZB + 0.05], { cast: false });
    const cracks = []; for (let i = 0; i < 6; i++) { const x0 = -1.3 + i * 0.5 + fr(i, 1) * 0.2; const cr = K.crack(g, K.crackPath([x0, J + 0.085, ZB + 0.102], [x0 + 0.18, J - 0.02, ZB + 0.102], 5, 0.02, i + 3), { r: 0.008 }); cracks.push(cr); }
    // corte (friso) na parede + RUFO em L
    const groove = K.box(g, [2 * HW + 0.3, 0.035, 0.012], K.mat('#3a3530'), [0, GY, ZB + 0.004], { cast: false });
    const metal = K.mat('#b5bec6', { metalness: 0.65, roughness: 0.3 });
    const rufo = K.group(g, [0, 0, 0]); const RW = 2 * HW + 0.3;
    const rv = K.box(rufo, [RW, GY - J, 0.014], metal, [0, (J + GY) / 2, ZB + 0.012]);
    const rt = K.box(rufo, [RW, 0.014, 0.05], metal, [0, GY, ZB - 0.005]);
    const rhg = K.group(rufo, [0, J + 0.035, ZB + 0.012]); rhg.rotation.x = SL;
    const rh = K.box(rhg, [RW, 0.014, 0.42], metal, [0, 0, 0.21]);
    const rlip = K.box(rhg, [RW, 0.05, 0.014], metal, [0, -0.02, 0.42]);
    // água
    const rain = K.particles(g, 200, '#8fd0ff', 0.012); rain.im.frustumCulled = false;
    const run = K.particles(g, 260, '#3f9ee8', 0.022); run.im.frustumCulled = false;
    const drip = K.particles(g, 70, '#3f9ee8', 0.026); drip.im.frustumCulled = false;
    const arDown = K.group(g); K.arrow(arDown, [1.15, 4.7, ZB + 0.18], [1.15, J + 0.25, ZB + 0.18], '#e23b3b', 0.03);
    const arJump = K.group(g); K.arrow(arJump, [HW + 0.25, J + 0.3, ZB + 0.12], [HW + 0.25, roofY(ZB + 0.75) + 0.18, ZB + 0.75], '#2fb36a', 0.022);
    const guy = K.mascot(sc, [MX, FL, MZ], 0.8); guy.root.rotation.y = Math.PI / 2 - 0.25;
    const guy2 = K.mascot(sc, [OX, 0, OZ], 0.8); guy2.root.rotation.y = -0.55;
    return { right, stain, pud, mortar, cracks, groove, rufo, rv, rt, rh, rlip, rain, run, drip, arDown, arJump, guy, guy2 };
  },
  camera(t, O, Kit) {
    const k = (t, pos, look, fov = 50) => ({ t, pos, look, fov });
    const IN = [4.1, 1.55, -1.35], INL = [-0.1, 1.55, -1.6];
    const JC = [0.35, J, ZB];
    const keys = [
      k(0, IN, INL, 50), k(C.e1 - 0.2, [3.85, 1.55, -1.4], INL, 50),                                                                 // gancho: goteira por dentro
      k(C.e1 - 0.17, [1.9, 4.1, 0.2], JC, 48), k(C.o1 - 0.2, [1.6, 4.0, -0.1], JC, 48),                                                // encontro (promessa)
      k(C.o1 - 0.17, [4.8, 3.6, 7.6], [0.8, 2.3, -0.6], 50), k(C.a2 - 0.2, [4.5, 3.5, 7.2], [0.8, 2.3, -0.6], 50),                    // casa encostada na parede alta
      k(C.a2 - 0.17, [1.9, 4.3, 0.6], [0.5, 4.0, ZB], 50), k(C.la - 0.2, [1.7, 4.0, 0.4], [0.5, 3.7, ZB], 50),                         // escorre pela parede
      k(C.la - 0.17, [1.3, 3.75, -0.9], JC, 46), k(C.e4 - 0.2, [1.1, 3.65, -1.05], JC, 46),                                            // fresta
      k(C.e4 - 0.17, IN, INL, 50), k(C.tapar - 0.2, [3.85, 1.55, -1.4], INL, 50),                                                       // pinga dentro
      k(C.tapar - 0.17, [1.2, 3.8, -0.8], JC, 46), k(C.a6 - 0.2, [0.9, 3.7, -1.0], JC, 46),                                            // massa, racha
      k(C.a6 - 0.17, [5.2, 2.6, 6.2], [1.0, 1.9, -0.5], 50), k(C.uma2 - 0.2, [5.0, 2.55, 5.9], [1.0, 1.9, -0.5], 50),                   // a solução (mascote)
      k(C.uma2 - 0.17, [1.6, 4.0, -0.3], [0.4, J + 0.25, ZB], 46), k(C.uma3 - 0.2, [1.4, 3.9, -0.5], [0.4, J + 0.2, ZB], 46),          // chapa em L chegando
      k(C.uma3 - 0.17, [1.1, GY + 0.25, -1.4], [0.5, GY - 0.05, ZB], 44), k(C.a7 - 0.2, [0.95, GY + 0.2, -1.5], [0.5, GY - 0.05, ZB], 44), // corte na parede
      k(C.a7 - 0.17, [2.6, J + 0.5, -1.6], [1.0, J + 0.05, ZB + 0.3], 44), k(C.esse - 0.2, [2.45, J + 0.45, -1.55], [1.0, J + 0.05, ZB + 0.3], 44), // deita na telha
      k(C.esse - 0.17, [-0.8, 4.1, -0.4], [0.3, J + 0.12, ZB], 46), k(C.agora - 0.2, [0.9, 4.1, -0.4], [0.3, J + 0.12, ZB], 46),        // RUFO
      k(C.agora - 0.17, [2.9, J + 0.15, ZB + 0.55], [1.2, J + 0.05, ZB + 0.25], 46), k(C.dai - 0.2, [2.8, J + 0.2, ZB + 0.65], [1.2, J + 0.05, ZB + 0.25], 46), // perfil: pula pra telha
      k(C.dai - 0.17, [2.6, 4.6, 3.2], [0.2, 2.8, -0.9], 50), k(C.eFim - 0.2, [2.4, 4.5, 3.0], [0.2, 2.8, -0.9], 50),                  // escorre pelo telhado
      k(C.eFim - 0.17, IN, INL, 50), k(DUR, [3.85, 1.55, -1.4], INL, 50),                                                            // canto seco
    ];
    return Kit.camAt(keys, t);
  },
  frame(t, O, K) {
    const { right, stain, pud, mortar, cracks, groove, rufo, rv, rt, rh, rlip, rain, run, drip, arDown, arJump, guy, guy2 } = O;
    const inside = t < C.e1 - 0.2 || (t >= C.e4 - 0.17 && t < C.tapar - 0.2) || t >= C.eFim - 0.17 || (t >= C.agora - 0.17 && t < C.dai - 0.2);
    right.visible = !inside;
    // massa
    const mIn = K.ease(K.prog(t, C.massa - 0.1, 0.4)); const hasM = t >= C.massa - 0.1 && t < C.a6 - 0.17;
    mortar.visible = hasM; mortar.scale.set(1, Math.max(mIn, 0.01), 1);
    const crP = K.prog(t, C.racha - 0.05, 0.5); cracks.forEach((cr) => { cr.g.visible = hasM; cr.set(crP); });
    // corte + rufo
    const gIn = K.ease(K.prog(t, C.corte - 0.1, 0.5)); groove.visible = t >= C.corte - 0.1; groove.scale.set(Math.max(gIn, 0.01), 1, 1);
    const rIn = K.ease(K.prog(t, C.uma2, 1.0)); const rSeat = K.ease(K.prog(t, C.uma3 + 0.3, 0.8)); const rLay = K.ease(K.prog(t, C.deita - 0.1, 0.5));
    rufo.visible = t >= C.uma2;
    rufo.position.set(0, (1 - rIn) * 1.2 - (1 - rSeat) * -0.12, (1 - rIn) * 1.4 + (1 - rSeat) * 0.06);
    O.rh.parent.rotation.x = lerp(SL - 0.7, SL, rLay);
    const hl = K.glow(t, C.uma2, C.uma3) * 0.5 + K.glow(t, C.rufo1 - 0.1, C.agora) * 0.7;
    [rv, rt, rh, rlip].forEach((m) => K.highlight(m, hl));
    const hasR = t >= C.deita;
    // vazamento: sem nada, ou massa rachada
    const leak = !hasR && (!hasM || t >= C.volta - 0.1);
    const leakLvl = hasR ? 1 - K.prog(t, C.deita, 3) : 1;
    stain.visible = leakLvl > 0.02 && t < C.eFim - 0.17; stain.scale.set(0.75 * Math.max(leakLvl, 0.02), 0.6 * Math.max(leakLvl, 0.02), 1);
    pud.visible = stain.visible; pud.scale.setScalar(0.45 * Math.max(leakLvl, 0.02));
    arDown.visible = t >= C.escorre - 0.2 && t < C.la - 0.2;
    arJump.visible = t >= C.pula - 0.15 && t < C.dai - 0.2;
    // chuva
    rain.set((i) => { const x = lerp(-2.5, 2.5, fr(i, 1)), z = lerp(ZB + 0.05, 2.2, fr(i, 2)); const ph = (t * 1.6 + fr(i, 3)) % 1;
      const on = x > -HW - 0.2 && x < HW + 0.2 && z < EZ; const y = lerp(5.6, on ? roofY(z) : 0, ph); if (inside) return null; return [x, y, z, 1]; });
    // água na parede alta → encontro → (vaza para dentro) | (massa inteira / rufo: vai para a telha)
    run.set((i) => { const x = lerp(-HW + 0.05, HW - 0.05, fr(i, 4)); const u = (t * 0.42 + fr(i, 5)) % 1; const zW = ZB + 0.03;
      if (u < 0.5) { const yTop = hasR ? GY : J; const y = lerp(5.1, yTop + 0.02, u / 0.5); return [x, y, zW, 1]; }
      const q = (u - 0.5) / 0.5;
      if (leak) return q < 0.15 ? [x, J, zW + 0.01, 1 - q * 5] : null;
      if (hasR) { if (q < 0.15) return [x, lerp(GY, J + 0.06, q / 0.15), ZB + 0.035, 1];
        const qq = (q - 0.15) / 0.85; const z = lerp(ZB + 0.06, EZ + 0.05, qq); if (z > EZ) return [x, roofY(EZ) - (z - EZ) * 6, EZ + 0.05, 1]; return [x, roofY(z) + 0.065, z, 1]; }
      // massa ainda inteira: escorre por cima dela para a telha
      const z = lerp(ZB + 0.1, EZ, q); return [x, roofY(z) + 0.06, z, 1]; });
    // gotas por dentro, descendo pela parede e pingando do forro
    drip.set((i) => { if (!leak) return null; const ph = (t * 0.9 + fr(i, 6)) % 1; const x = 0.25 + fr(i, 7) * 0.85;
      if (i % 2 === 0) { const y = lerp(roofY(ZB) - 0.12, FL + 0.02, ph); return [x, y, ZB + 0.03, 1]; }
      const z = ZB + 0.2 + fr(i, 8) * 0.5; const y = lerp(roofY(z) - 0.1, FL + 0.02, ph * ph); return [x, y, z, 1]; });
    // mascotes
    const PS = [[0, 'scared'], [C.e4 - 0.17, 'shrug'], [C.eFim - 0.17, 'thumb'], [C.seco, 'up']];
    let pose = 'idle'; for (const [tt, p] of PS) if (t >= tt) pose = p; guy.pose(pose, t);
    guy.root.visible = t < C.e1 - 0.2 || (t >= C.e4 - 0.17 && t < C.tapar - 0.2) || t >= C.eFim - 0.17;
    guy2.pose(t < C.a2 ? 'think' : 'point', t);
    guy2.root.visible = (t >= C.o1 - 0.17 && t < C.a2 - 0.2) || (t >= C.a6 - 0.17 && t < C.uma2 - 0.2);
  },
  overlay(t, O, OV, K) {
    const w = (a, b) => (t >= a && t < b ? 1 : 0) * K.prog(t, a, 0.2);
    OV.hook('Por que a goteira aparece bem no *CANTO* da parede?', K.prog(t, 0, 0.15) * (1 - K.prog(t, C.e1 - 0.45, 0.2)), 0.17);
    OV.label([0.6, 3.1, ZB + 0.05], 'PAREDE MAIS ALTA', w(C.alta - 0.2, C.a2 - 0.2), '#8a8f99');
    OV.label([0.4, 4.3, ZB + 0.05], 'ESCORRE', w(C.escorre - 0.1, C.la - 0.2), '#e23b3b');
    OV.label([0.35, J + 0.25, ZB + 0.05], 'FRESTA', w(C.fresta - 0.1, C.e4 - 0.2), '#e23b3b');
    OV.label([0.65, 2.1, ZB + 0.05], 'GOTEIRA', w(C.e4 - 0.1, C.tapar - 0.2), '#e23b3b');
    OV.label([0.35, J + 0.3, ZB + 0.05], 'MASSA', w(C.massa, C.racha - 0.1), '#c9a77c');
    OV.label([0.35, J + 0.3, ZB + 0.05], 'RACHOU', w(C.racha - 0.1, C.a6 - 0.2), '#e23b3b');
    OV.label([0.5, GY + 0.2, ZB + 0.05], 'CORTE NA PAREDE', w(C.corte - 0.1, C.a7 - 0.2), '#8a8f99');
    OV.label([1.0, J + 0.3, ZB + 0.3], 'POR CIMA DA TELHA', w(C.deita - 0.1, C.esse - 0.2), '#2fb36a');
    OV.label([1.35, J + 0.42, ZB + 0.6], 'PULA PRA TELHA', w(C.pula - 0.1, C.dai - 0.2), '#2fb36a');
    OV.label([0.65, 2.1, ZB + 0.05], 'CANTO SECO', w(C.seco - 0.1, DUR - 1.6), '#2fb36a');
    OV.name('RUFO', K.prog(t, C.rufo1 - 0.05, 0.35) * (1 - K.prog(t, C.agora - 0.3, 0.25)), 0.2, 'capa de metal no encontro');
    OV.confetti(t, K.prog(t, DUR - 1.6, 0.3));
    OV.cta('JÁ VIU ISSO\nNA SUA CASA? 👇', K.prog(t, DUR - 1.5, 0.35));
  },
};
