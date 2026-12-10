// "Calha" (~40 s): chuva despencando na porta, em cima do mascote (gancho) → promessa: 5 milímetros → água escorre pelo telhado e cai
// na beirada → em cima de quem entra → pendura um canal embaixo da telha (CALHA) → calha retinha não escoa → empoça, transborda,
// enferruja → deixa a calha um pouco torta: 5 mm por metro até o cano (CAIMENTO) → CONDUTOR leva até o chão → porta seca.
const WORDS = await (await fetch('words.json')).json();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const cue = (w, n = 1, end = false) => { let k = 0; for (const x of WORDS) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s; throw new Error('cue não achada: ' + w); };
const DUR = WORDS[WORDS.length - 1].e + 1.5;
const C = {};
// casa: parede da frente em z=0, x de -HW a HW; telhado de uma água caindo para a frente até o beiral (EZ, EY)
const HW = 1.5, HH = 2.3, BZ = -2.4, EZ = 0.55, EY = 2.45, TY = 3.15, ZB = -2.65;
const SL = Math.atan2(TY - EY, EZ - ZB);                                   // inclinação do telhado
const roofY = (z) => EY + (EZ - z) * Math.tan(SL);
const GX0 = -1.68, GX1 = 1.62, GW = 0.2, GH = 0.13, GZ = EZ + 0.02, GTOP = EY - 0.06;   // calha
const TILT = 0.05, DX = -0.3, MX = DX, MZ = 0.62;                          // inclinação exagerada da calha; porta e mascote
const lerp = (a, b, p) => a + (b - a) * p;
const fr = (i, k) => (Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 < 0 ? 1 : 0);

export default {
  fps: 30, total: Math.ceil(DUR * 30),
  build(K, S) {
    const c = (k, w, n = 1) => (C[k] = cue(w, n));
    c('e1', 'e', 1); c('cinco1', 'cinco', 1); c('a1', 'a', 2); c('despenca', 'despenca'); c('bem', 'bem', 2); c('voce', 'você'); c('pendura', 'pendura');
    c('canal', 'canal'); c('essa', 'essa'); c('calha1', 'calha', 1); c('junta', 'junta'); c('so', 'só'); c('retinha', 'retinha'); c('escoa', 'escoa');
    c('a3', 'a', 5); c('empoca', 'empoça'); c('transborda', 'transborda'); c('metal', 'metal'); c('enferruja', 'enferruja'); c('o', 'o', 2); c('truque', 'truque');
    c('deixar', 'deixar'); c('torta', 'torta'); c('ela', 'ela'); c('cinco2', 'cinco', 2); c('metro', 'metro'); c('cano1', 'cano', 1); c('esse', 'esse');
    c('caimento', 'caimento'); c('correr', 'correr'); c('no', 'no'); c('condutor', 'condutor'); c('cano2', 'cano', 2); c('chao', 'chão');
    C.eFim = cue('e', 6); c('porta2', 'porta', 2); c('seca', 'seca');
    const Th = K.THREE, sc = S.scene;
    K.neighborhood(sc, { road: false, site: { x0: -2.6, x1: 2.6, z0: -3.0, z1: 2.4 } });
    const g = K.group(sc);
    // casa
    const wall = K.mat('#f3e6cf', { roughness: 0.85 }), trim = K.M.white;
    K.box(g, [2 * HW + 0.2, 0.15, -BZ + 0.2], K.mat('#bdb6aa'), [0, 0.075, BZ / 2]);
    K.box(g, [2 * HW, HH, -BZ], wall, [0, 0.15 + HH / 2, BZ / 2]);
    // empena (triângulo dos lados até o telhado)
    for (const s of [-1, 1]) { const sh = new Th.Shape(); sh.moveTo(BZ, 0); sh.lineTo(0, 0); sh.lineTo(0, roofY(0) - HH - 0.15); sh.lineTo(BZ, roofY(BZ) - HH - 0.15); sh.closePath();
      const gm = new Th.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }); const m = K.add(g, gm, wall, [s * HW - (s > 0 ? 0.02 : 0), HH + 0.15, 0]); m.rotation.y = -Math.PI / 2; m.position.x = s * HW + (s > 0 ? 0 : 0.02); }
    K.box(g, [2 * HW, roofY(-0.05) - HH - 0.15, 0.02], wall, [0, HH + 0.15 + (roofY(-0.05) - HH - 0.15) / 2, -0.01]);
    // porta com batente e degrau
    K.box(g, [0.9, 1.95, 0.06], K.mat('#2f6f8f'), [DX, 0.15 + 0.975, 0.03]);
    for (const [bw, bh, bx, by] of [[1.06, 0.09, 0, 2.15], [0.08, 2.05, -0.49, 1.15], [0.08, 2.05, 0.49, 1.15]]) K.box(g, [bw, bh, 0.08], trim, [DX + bx, by, 0.04]);
    K.add(g, new Th.SphereGeometry(0.045, 10, 8), K.mat('#e0b84a', { metalness: 0.6 }), [DX + 0.3, 1.1, 0.09], { cast: false });
    K.box(g, [1.4, 0.12, 0.5], K.mat('#bdb6aa'), [DX, 0.06, 0.25]);
    // janela
    const WX = 0.95; K.box(g, [0.8, 0.8, 0.05], K.M.glass, [WX, 1.45, 0.02], { cast: false });
    for (const [bw, bh, bx, by] of [[0.94, 0.08, 0, 0.44], [0.94, 0.1, 0, -0.45], [0.07, 0.9, -0.44, 0], [0.07, 0.9, 0.44, 0], [0.8, 0.04, 0, 0], [0.04, 0.8, 0, 0]]) K.box(g, [bw, bh, 0.07], trim, [WX + bx, 1.45 + by, 0.04], { cast: false });
    // telhado: laje fina + fileiras de telha (canal + capa)
    const roof = K.group(g, [0, EY, EZ]); roof.rotation.x = SL;                     // local z negativo sobe
    const RL = Math.hypot(EZ - ZB, TY - EY);
    K.box(roof, [2 * HW + 0.36, 0.06, RL], K.mat('#b24f2e'), [0, -0.03, -RL / 2]);
    const tileM = [K.M.tile, K.mat('#c95a35'), K.mat('#d66a43')];
    for (let i = 0, x = -HW - 0.12; x <= HW + 0.13; x += 0.17, i++) {
      const t = K.cyl(roof, 0.075, RL, tileM[i % 3], [x, 0.0, -RL / 2], { seg: 12 }); t.rotation.x = Math.PI / 2; t.scale.z = 0.55; }
    // chuva + água que escorre pelo telhado
    const rain = K.particles(g, 220, '#8fd0ff', 0.012); rain.im.frustumCulled = false;
    const run = K.particles(g, 320, '#3f9ee8', 0.022); run.im.frustumCulled = false;
    const spl = K.particles(g, 30, '#bfe6ff', 0.014); spl.im.frustumCulled = false;
    // CALHA: perfil em U de chapa galvanizada (pivô na ponta esquerda)
    const metal = K.mat('#aeb7bf', { metalness: 0.6, roughness: 0.35 });
    const gut = K.group(g, [GX0, GTOP, GZ]); const GL = GX1 - GX0;
    const gb = K.box(gut, [GL, 0.012, GW], metal, [GL / 2, -GH, 0]);
    const gf = K.box(gut, [GL, GH, 0.012], metal, [GL / 2, -GH / 2, GW / 2]);
    const gk = K.box(gut, [GL, GH + 0.03, 0.012], metal, [GL / 2, -GH / 2 + 0.015, -GW / 2]);
    const lip = K.cyl(gut, 0.012, GL, metal, [GL / 2, 0, GW / 2], { seg: 8 }); lip.rotation.z = Math.PI / 2;
    for (const x of [0.004, GL - 0.004]) K.box(gut, [0.012, GH, GW], metal, [x, -GH / 2, 0]);
    for (let x = 0.3; x < GL; x += 0.75) K.box(gut, [0.025, 0.03, GW + 0.04], K.mat('#7c858d', { metalness: 0.6, roughness: 0.4 }), [x, 0.005, 0]);
    const gwat = K.box(gut, [GL - 0.02, 1, GW - 0.03], K.mat('#3f9ee8', { roughness: 0.3 }), [GL / 2, -GH, 0], { cast: false });
    const rust = []; const rM = K.mat('#a0522d', { roughness: 0.9 });
    for (let i = 0; i < 34; i++) { const r = K.add(gut, new Th.CircleGeometry(0.03 + fr(i, 1) * 0.035, 10), rM, [0.2 + fr(i, 2) * (GL - 0.4), -0.025 - fr(i, 3) * 0.09, GW / 2 + 0.008], { cast: false }); rust.push(r); }
    // CONDUTOR: cano em pé na ponta direita
    const pvc = K.mat('#e9ecef', { roughness: 0.4 });
    const dropY = GTOP - GH - GL * Math.tan(TILT);
    const cond = K.group(g, [GX1 - 0.1, 0, GZ]);
    const cV = K.cyl(cond, 0.045, dropY - 0.2, pvc, [0, 0.2 + (dropY - 0.2) / 2, 0]);
    const cE = K.cyl(cond, 0.045, 0.22, pvc, [0.08, 0.14, 0]); cE.rotation.z = Math.PI / 2.6;
    K.box(cond, [0.03, 0.05, 0.09], K.mat('#7c858d'), [0, dropY - 0.5, -0.05]); K.box(cond, [0.03, 0.05, 0.09], K.mat('#7c858d'), [0, 1.0, -0.05]);
    const arw = K.group(g); K.arrow(arw, [GX0 + 0.4, GTOP + 0.12, GZ + 0.2], [GX1 - 0.3, GTOP + 0.12 - (GL - 0.7) * Math.tan(TILT), GZ + 0.2], '#2fb36a', 0.022);
    const guy = K.mascot(sc, [MX, 0.12, MZ], 0.82); guy.root.rotation.y = 0.15;
    return { rain, run, spl, gut, gwat, rust, cond, cV, dropY, arw, guy, gb, gf, gk };
  },
  camera(t, O, Kit) {
    const k = (t, pos, look, fov = 50) => ({ t, pos, look, fov });
    const GC = [0.1, GTOP - 0.08, GZ];
    const keys = [
      k(0, [0.35, 1.25, 3.3], [MX - 0.05, 1.15, 0.45], 50), k(C.e1 - 0.2, [0.25, 1.22, 3.0], [MX - 0.05, 1.15, 0.45], 50),           // gancho: água na cabeça
      k(C.e1 - 0.17, [1.0, 2.05, 2.0], [0.6, 2.4, 0.5], 50), k(C.a1 - 0.2, [0.85, 2.05, 1.8], [0.6, 2.4, 0.5], 50),                    // beiral pingando (5 mm)
      k(C.a1 - 0.17, [1.3, 3.7, 6.6], [0, 1.65, -0.4], 50), k(C.bem - 0.2, [1.1, 3.55, 6.3], [0, 1.65, -0.4], 50),                       // chuva no telhado
      k(C.bem - 0.17, [-1.0, 1.3, 3.0], [MX, 1.15, 0.45], 50), k(C.voce - 0.2, [-0.85, 1.28, 2.8], [MX, 1.15, 0.45], 50),               // em cima de quem entra
      k(C.voce - 0.17, [1.0, 2.75, 2.7], [0.2, 2.25, 0.45], 50), k(C.essa - 0.2, [0.85, 2.7, 2.5], [0.2, 2.25, 0.45], 50),              // pendura a calha
      k(C.essa - 0.17, [-0.5, 3.0, 1.6], GC, 48), k(C.so - 0.2, [0.4, 3.0, 1.5], GC, 48),                                              // CALHA
      k(C.so - 0.17, [0.75, 2.85, 1.3], [0.45, GTOP - 0.1, GZ], 46), k(C.a3 - 0.2, [0.6, 2.82, 1.2], [0.45, GTOP - 0.1, GZ], 46),     // retinha
      k(C.a3 - 0.17, [0.2, 2.0, 2.0], [0.2, 2.2, GZ], 48), k(C.metal - 0.2, [0.1, 1.95, 1.85], [0.2, 2.2, GZ], 48),                    // empoça, transborda
      k(C.metal - 0.17, [0.75, 2.4, 1.75], [0.6, GTOP - 0.08, GZ], 46), k(C.o - 0.2, [0.6, 2.38, 1.65], [0.6, GTOP - 0.08, GZ], 46),  // enferruja
      k(C.o - 0.17, [0.6, 2.0, 4.9], [0.1, 1.55, 0.3], 50), k(C.ela - 0.2, [0.5, 1.95, 4.6], [0.1, 1.55, 0.3], 50),                    // o truque (mascote)
      k(C.ela - 0.17, [2.0, 2.5, 1.6], [0.7, GTOP - 0.12, GZ], 48), k(C.esse - 0.2, [1.85, 2.45, 1.5], [0.7, GTOP - 0.12, GZ], 48),    // 5 mm por metro
      k(C.esse - 0.17, [-2.1, 2.75, 1.7], [0.3, GTOP - 0.1, GZ], 46), k(C.no - 0.2, [-1.9, 2.7, 1.55], [0.3, GTOP - 0.1, GZ], 46),     // CAIMENTO
      k(C.no - 0.17, [2.7, 1.7, 2.9], [1.4, 1.2, 0.4], 50), k(C.eFim - 0.2, [2.55, 1.6, 2.7], [1.4, 1.15, 0.4], 50),                    // CONDUTOR
      k(C.eFim - 0.17, [1.1, 2.4, 5.6], [0.1, 1.5, 0], 50), k(DUR, [0.9, 2.3, 5.3], [0.1, 1.5, 0], 50),                                 // porta seca
    ];
    return Kit.camAt(keys, t);
  },
  frame(t, O, K) {
    const { rain, run, spl, gut, gwat, rust, cond, cV, dropY, arw, guy } = O;
    // fases da calha
    const gIn = K.ease(K.prog(t, C.pendura - 0.1, 0.7));
    const hasG = t >= C.pendura - 0.1; gut.visible = hasG; gut.position.z = GZ + (1 - gIn) * 0.9; gut.position.y = GTOP - (1 - gIn) * 0.6;
    const tilt = K.ease(K.prog(t, C.deixar, 0.9)); gut.rotation.z = -TILT * tilt;
    const cIn = K.ease(K.prog(t, C.cano1 - 0.1, 0.6)); cond.visible = t >= C.cano1 - 0.1; cond.position.y = (1 - cIn) * 2.5;
    // nível da água na calha: enche (retinha), transborda; depois do truque só um fiozinho correndo
    let lv = 0.012 + 0.05 * K.ease(K.prog(t, C.retinha, 2.6)) + 0.065 * K.ease(K.prog(t, C.empoca, 0.9));
    lv = lerp(lv, 0.018, tilt);
    gwat.visible = hasG && gIn > 0.95; gwat.scale.y = lv; gwat.position.y = -GH + 0.006 + lv / 2;
    const over = t >= C.transborda - 0.1 && tilt < 0.3;
    rust.forEach((r, i) => { const a = K.prog(t, C.enferruja - 0.2 + (i % 8) * 0.06, 0.3) * (1 - K.prog(t, C.truque, 0.4)); r.visible = a > 0.02; r.scale.setScalar(Math.max(a, 0.02)); });
    const hl = K.glow(t, C.calha1 - 0.1, C.so - 0.2) * 0.6 + K.glow(t, C.caimento - 0.1, C.correr + 0.3) * 0.5;
    [O.gb, O.gf, O.gk].forEach((m) => K.highlight(m, hl));
    cond.children.forEach((m) => K.highlight(m, K.glow(t, C.condutor - 0.1, C.chao) * 0.6));
    arw.visible = t >= C.caimento - 0.2 && t < C.no - 0.17;
    // chuva caindo (para no telhado ou no chão)
    rain.set((i) => { const x = lerp(-2.4, 2.4, fr(i, 1)), z = lerp(-2.8, 2.2, fr(i, 2)); const ph = (t * 1.6 + fr(i, 3)) % 1;
      const on = x > -HW - 0.2 && x < HW + 0.2 && z > ZB && z < EZ; const floor = on ? roofY(z) : 0; const y = lerp(4.6, floor, ph); return [x, y, z, 1]; });
    // água no telhado → beirada → (sem calha: cai) (calha reta: fica/transborda) (calha torta: corre até a ponta e desce)
    const gyAt = (x) => GTOP - GH + 0.01 + lv - (x - GX0) * Math.tan(TILT * tilt);
    const headHit = (x) => Math.abs(x - MX) < 0.28;
    let nspl = 0; const splP = [];
    run.set((i) => { const x = i % 3 === 0 ? MX + (fr(i, 4) - 0.5) * 0.9 : lerp(-HW + 0.05, HW - 0.05, fr(i, 4)); const u = (t * 0.45 + fr(i, 5)) % 1;
      if (u < 0.45) { const z = lerp(ZB + 0.2, EZ, u / 0.45); return [x, roofY(z) + 0.035, z, 1]; }
      const q = (u - 0.45) / 0.55;
      if (!hasG || gIn < 0.95) { const yEnd = headHit(x) && t < C.pendura ? 1.25 : 0.05; const y = lerp(EY, yEnd, q * q); if (q > 0.95 && nspl < 30) splP.push([x, yEnd]);
        return [x, y, EZ + 0.04, 1]; }
      if (tilt < 0.5) { if (!over) { if (q > 0.15) return null; return [x, lerp(EY, gyAt(x), q / 0.15), GZ, 1]; }
        // transborda pela frente
        if (q < 0.15) return [x, lerp(EY, gyAt(x), q / 0.15), GZ, 1];
        const qq = (q - 0.15) / 0.85; const yEnd = headHit(x) ? 1.25 : 0.05; return [x, lerp(GTOP, yEnd, qq * qq), GZ + GW / 2 + 0.03 + qq * 0.05, 1]; }
      // calha torta: cai, corre ao longo até a ponta direita, desce o condutor (ou cai da ponta)
      if (q < 0.12) return [x, lerp(EY, gyAt(x), q / 0.12), GZ, 1];
      const xr = GX1 - 0.12; const qa = (q - 0.12) / 0.5;
      if (qa < 1) { const xx = lerp(x, xr, qa); return [xx, gyAt(xx) + 0.008, GZ + (fr(i, 6) - 0.5) * 0.1, 1]; }
      const qb = (q - 0.62) / 0.38;
      if (cond.visible && cIn > 0.95) { return qb < 0.95 ? [xr + 0.02, lerp(gyAt(xr), 0.25, qb), GZ, 1] : [xr + 0.18, 0.06, GZ, 1]; }
      return [xr + 0.08, lerp(gyAt(xr), 0.05, qb * qb), GZ, 1]; });
    // respingos na cabeça do mascote / no chão
    spl.set((i) => { const on = (!hasG && t < C.pendura) || (over && tilt < 0.3); if (!on) return null; const ph = (t * 2.2 + fr(i, 7)) % 1;
      const onHead = i < 18; const bx = onHead ? MX + (fr(i, 8) - 0.5) * 0.4 : lerp(-HW, HW, fr(i, 8)); const by = onHead ? 1.25 : 0.05;
      return [bx + (fr(i, 9) - 0.5) * 0.25 * ph, by + Math.sin(ph * Math.PI) * 0.12, EZ + 0.05 + (fr(i, 10) - 0.5) * 0.2, 1 - ph]; });
    // mascote: na porta
    const PS = [[0, 'scared'], [C.a1 - 0.2, 'shrug'], [C.voce - 0.2, 'idle'], [C.o - 0.2, 'think'], [C.deixar, 'point'], [C.eFim - 0.2, 'up']];
    let pose = 'idle'; for (const [tt, p] of PS) if (t >= tt) pose = p; guy.pose(pose, t);
    guy.root.visible = t < C.e1 - 0.2 || (t >= C.a1 - 0.17 && t < C.voce - 0.2) || (t >= C.o - 0.17 && t < C.ela - 0.2) || t >= C.eFim - 0.17;
  },
  overlay(t, O, OV, K) {
    const w = (a, b) => (t >= a && t < b ? 1 : 0) * K.prog(t, a, 0.2);
    OV.hook('Por que a chuva cai bem na sua *PORTA*?', K.prog(t, 0, 0.15) * (1 - K.prog(t, C.e1 - 0.45, 0.2)), 0.17);
    OV.label([0.6, 2.7, EZ], '5 mm', w(C.cinco1 - 0.1, C.a1 - 0.2), '#2fb36a');
    OV.label([MX, 1.8, EZ], 'NA PORTA', w(C.bem - 0.1, C.voce - 0.2), '#e23b3b');
    OV.label([0.45, GTOP + 0.22, GZ], 'CALHA RETINHA', w(C.retinha - 0.2, C.a3 - 0.2), '#8a8f99');
    OV.label([0.2, GTOP + 0.2, GZ], 'TRANSBORDA', w(C.transborda - 0.1, C.metal - 0.2), '#e23b3b');
    OV.label([0.85, GTOP + 0.12, GZ], 'FERRUGEM', w(C.enferruja - 0.1, C.o - 0.2), '#a0522d');
    OV.label([0.7, GTOP + 0.22, GZ], '5 mm POR METRO', w(C.cinco2 - 0.1, C.esse - 0.2), '#2fb36a');
    OV.label([MX, 1.8, EZ], 'PORTA SECA', w(C.seca - 0.1, DUR - 1.6), '#2fb36a');
    const nm = (txt, sub, a, b) => OV.name(txt, K.prog(t, a - 0.05, 0.35) * (1 - K.prog(t, b, 0.25)), 0.2, sub);
    nm('CALHA', 'canal que junta a água', C.calha1, C.so - 0.3);
    nm('CAIMENTO', 'inclinação que faz correr', C.caimento, C.no - 0.3);
    nm('CONDUTOR', 'cano em pé até o chão', C.condutor, C.eFim - 0.3);
    OV.confetti(t, K.prog(t, DUR - 1.6, 0.3));
    OV.cta('JÁ VIU ISSO\nNA SUA CASA? 👇', K.prog(t, DUR - 1.5, 0.35));
  },
};
