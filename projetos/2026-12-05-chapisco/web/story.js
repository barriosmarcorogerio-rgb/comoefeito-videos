// "Chapisco e reboco" (~38 s): reboco caindo em placas (gancho) → promessa: camada que parece malfeita → parede de tijolo + massa direto →
// tijolo liso chupa a água → massa seca, não gruda, cai em placas → jogar massa rala com força (CHAPISCO, áspero = garra) →
// REBOCO por cima entra nos buraquinhos e trava → parede lisa por fora e agarrada por dentro (corte em degraus na ponta).
const WORDS = await (await fetch('words.json')).json();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const cue = (w, n = 1, end = false) => { let k = 0; for (const x of WORDS) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s; throw new Error('cue não achada: ' + w); };
const DUR = WORDS[WORDS.length - 1].e + 1.5;
const C = {};
const WW = 2.4, WH = 2.24, Y0 = 0.05, FZ = 0.07, NC = 6, NR = 6, TW = WW / NC, TH = WH / NR, RT = 0.03;
const CX0 = -WW / 2, CX1 = WW / 2 - 0.15, RX1 = WW / 2 - 0.35;    // chapisco até CX1, reboco bom até RX1 (degraus na ponta direita)
const HOOKFALL = [[2, 3, -0.2], [3, 4, 0.45], [1, 2, 0.85], [4, 3, 1.1], [2, 1, 1.35]];   // [col, row, início] placas caindo no gancho

export default {
  fps: 30, total: Math.ceil(DUR * 30),
  build(K, S) {
    const c = (k, w, n = 1) => (C[k] = cue(w, n));
    c('segredo', 'segredo'); c('malfeita', 'malfeita'); c('voce', 'você'); c('ergue', 'ergue'); c('passa', 'passa'); c('fica', 'fica', 1); c('so', 'só'); c('chupa', 'chupa');
    c('seca', 'seca'); c('gruda', 'gruda'); c('cai', 'cai'); c('placas', 'placas'); c('solucao', 'solução'); c('jogar', 'jogar'); c('forca', 'força');
    c('esse', 'esse'); c('chapisco', 'chapisco', 1); c('aspera', 'áspera'); c('ele', 'ele'); c('garra', 'garra'); c('lixa', 'lixa'); c('ai', 'aí'); c('vem', 'vem');
    c('reboco', 'reboco', 2); c('reta', 'reta'); c('ela', 'ela'); c('buraquinho', 'buraquinho'); c('trava', 'trava'); c('agora', 'agora'); c('lisa', 'lisa'); c('agarrada', 'agarrada');
    const Th = K.THREE, sc = S.scene;
    K.neighborhood(sc, { roadZ: 9, site: { x0: -2.6, x1: 2.6, z0: -1.5, z1: 3.2 } });
    const g = K.group(sc);
    K.concreteBox(g, [WW + 0.2, Y0, 0.32], [0, Y0 / 2, 0]);                                  // sapata/baldrame embaixo da parede
    const wall = K.brickWall(g, { w: WW, h: WH, pos: [0, Y0, 0] });
    // reboco ruim: grade de placas (cai depois)
    const plaster = K.mat('#dccaa6', { roughness: 0.95 });
    const tiles = [];
    for (let r = 0; r < NR; r++) for (let cc = 0; cc < NC; cc++) {
      const p = K.group(g, [CX0 + TW * (cc + 0.5), Y0 + TH * (r + 0.5), FZ + RT / 2]); K.box(p, [TW, TH, RT], plaster, [0, 0, 0]); tiles.push({ p, r, c: cc });
    }
    // rachaduras do reboco ruim (linhas escuras nas emendas)
    const cracks = K.group(g); const cm = K.mat('#3a2e26', { roughness: 1 });
    for (let cc = 1; cc < NC; cc++) K.box(cracks, [0.014, WH, 0.004], cm, [CX0 + TW * cc, Y0 + WH / 2, FZ + RT + 0.002], { cast: false });
    for (let r = 1; r < NR; r++) K.box(cracks, [WW, 0.014, 0.004], cm, [0, Y0 + TH * r, FZ + RT + 0.002], { cast: false });
    // chapisco: camada fina cinza + bolinhas ásperas (instanciadas)
    const chM = K.mat('#8f8e88', { roughness: 1 });
    const chBase = K.group(g, [CX0, 0, 0]); K.box(chBase, [CX1 - CX0, WH - 0.02, 0.006], chM, [(CX1 - CX0) / 2, Y0 + WH / 2, FZ + 0.004], { cast: false });
    const bumpsP = []; { const r = K.rng(11); for (let x = CX0 + 0.03; x < CX1 - 0.02; x += 0.048) for (let y = Y0 + 0.03; y < Y0 + WH - 0.03; y += 0.048) bumpsP.push([x + (r() - 0.5) * 0.03, y + (r() - 0.5) * 0.03, 0.011 + r() * 0.011]); }
    const bumps = new Th.InstancedMesh(new Th.IcosahedronGeometry(1, 1), chM, bumpsP.length); bumps.castShadow = false; bumps.receiveShadow = true; g.add(bumps);
    // reboco bom (por cima do chapisco)
    const good = K.group(g, [CX0, 0, 0]); K.box(good, [RX1 - CX0, WH - 0.02, RT], K.mat('#e6d7b8', { roughness: 0.9 }), [(RX1 - CX0) / 2, Y0 + WH / 2, FZ + 0.007 + RT / 2]);
    // água sugada (gotas azuis) e massa voando (chapisco jogado)
    const water = K.particles(g, 40, '#3fa2ff', 0.018); water.im.frustumCulled = false;
    const fly = K.particles(g, 36, '#8f8e88', 0.02); fly.im.frustumCulled = false;
    // setas: vermelha (água entra no tijolo), verdes (reboco trava nas bolinhas)
    const redA = K.group(g); K.arrow(redA, [WW / 2 + 0.02, 1.3, FZ + 0.14], [WW / 2 + 0.02, 1.3, -0.02], '#e23b3b', 0.012);
    const grnA = K.group(g); for (const y of [0.8, 1.1, 1.4]) K.arrow(grnA, [RX1 + 0.02, y, FZ + 0.2], [RX1 + 0.02, y, FZ + 0.06], '#2fb36a', 0.012);
    const guy = K.mascot(sc, [1.6, 0, 0.85], 1.0); guy.root.rotation.y = -0.55;
    return { wall, tiles, cracks, chBase, bumps, bumpsP, good, water, fly, redA, grnA, guy };
  },
  camera(t, O, Kit) {
    const k = (t, pos, look, fov = 50) => ({ t, pos, look, fov });
    const W = (t) => k(t, [2.0, 1.45, 6.2], [0.85, 0.95, 0], 50), W2 = (t) => k(t, [1.6, 1.35, 5.8], [0.85, 0.95, 0], 50);
    const SEC = (t, d = 0) => k(t, [1.95 + d, 1.3, 0.85 + d], [1.1, 1.15, 0.05], 40);
    const keys = [
      k(0, [0.4, 1.3, 3.1], [0.1, 1.0, 0], 50), k(C.segredo - 0.2, [0.3, 1.2, 2.5], [0.1, 1.0, 0], 50),                         // gancho: placas caindo
      k(C.segredo - 0.17, [0.85, 1.3, 0.55], [0.15, 1.2, FZ], 44), k(C.voce - 0.2, [0.75, 1.28, 0.48], [0.1, 1.2, FZ], 44),        // promessa: chapisco "malfeito"
      W(C.voce - 0.17), W2(C.so - 0.2),                                                                                       // parede sobe + massa direto
      SEC(C.so - 0.17), SEC(C.seca - 0.2, -0.12),                                                                             // tijolo chupa a água (corte)
      k(C.seca - 0.17, [0.45, 1.3, 1.7], [0.15, 1.1, 0], 48), k(C.cai - 0.2, [0.4, 1.28, 1.5], [0.15, 1.1, 0], 48),             // seca, racha
      W(C.cai - 0.17), W2(C.solucao - 0.2),                                                                                   // cai em placas
      k(C.solucao - 0.17, [2.7, 1.3, 3.1], [1.4, 0.95, 0.55], 50), k(C.jogar - 0.2, [2.55, 1.25, 2.9], [1.4, 0.95, 0.55], 50),   // mascote pensa
      k(C.jogar - 0.17, [0.6, 1.25, 2.7], [-0.05, 1.05, 0], 50), k(C.esse - 0.2, [0.5, 1.2, 2.4], [-0.05, 1.05, 0], 50),        // chapisco jogado
      k(C.esse - 0.17, [0.75, 1.18, 0.5], [0.1, 1.1, FZ], 42), k(C.ele - 0.2, [0.65, 1.15, 0.44], [0.05, 1.1, FZ], 42),          // CHAPISCO de perto
      k(C.ele - 0.17, [1.35, 1.02, 0.24], [0.25, 1.0, FZ], 36), k(C.ai - 0.2, [1.25, 1.0, 0.22], [0.2, 1.0, FZ], 36),            // garra (de raspão)
      k(C.ai - 0.17, [0.5, 1.3, 2.8], [-0.05, 1.05, 0], 50), k(C.reboco + 0.4, [0.4, 1.25, 2.5], [-0.05, 1.05, 0], 50),        // reboco entra
      W(C.reboco + 0.43), W2(C.ela - 0.2),
      k(C.ela - 0.17, [1.6, 1.25, 0.62], [0.85, 1.12, 0.06], 38), k(C.agora - 0.2, [1.5, 1.22, 0.55], [0.85, 1.12, 0.06], 38),  // trava (degraus)
      W(C.agora - 0.17), W2(C.agarrada - 0.5),
      k(C.agarrada - 0.47, [1.75, 1.3, 0.75], [0.85, 1.12, 0.06], 40), k(DUR, [1.6, 1.3, 0.68], [0.85, 1.12, 0.06], 40),       // agarrada por dentro
    ];
    return Kit.camAt(keys, t);
  },
  frame(t, O, K) {
    const { wall, tiles, cracks, chBase, bumps, bumpsP, good, water, fly, redA, grnA, guy } = O;
    const hook = t < C.segredo - 0.17, tease = !hook && t < C.voce - 0.17, story = t >= C.voce - 0.17;
    // parede sobe fiada por fiada no "ergue"
    const rise = story ? K.prog(t, C.voce, C.passa - 0.1 - C.voce) : 1;
    wall.update((b) => { const k = K.ease(K.prog(rise * (wall.rows + 2) - b.row, 0, 1.5)); return { s: k > 0 ? 1 : 0, dy: (1 - k) * 0.6 }; });
    wall.setMortarHeight(rise * WH + 0.02);
    // reboco ruim
    const apply = K.prog(t, C.passa, C.fica - C.passa);                                 // espalha da esquerda pra direita
    const fallT0 = C.cai - 0.05, fallSpan = C.solucao - 0.4 - fallT0;
    tiles.forEach((tl, i) => {
      const { p, r, c: cc } = tl; const x0 = CX0 + TW * (cc + 0.5), y0 = Y0 + TH * (r + 0.5);
      let f = 0, vis = true;
      if (hook) { const hf = HOOKFALL.find(([a, b]) => a === cc && b === r); if (hf) f = K.prog(t, hf[2], 0.55); }
      else if (tease) vis = false;
      else { vis = (cc + 0.5) / NC <= apply * 1.02 && t < C.jogar - 0.17; const st = fallT0 + (((cc * 7 + r * 3) % 11) / 11) * fallSpan * 0.8; f = K.prog(t, st, 0.5); }
      p.visible = vis && apply >= 0;
      const e = f * f; const zEnd = 0.35 + r * 0.4 + TH / 2;
      p.position.set(x0, K.lerp(y0, 0.02 + RT / 2, e), K.lerp(FZ + RT / 2, zEnd, e)); p.rotation.x = -Math.PI / 2 * K.ease(f);
      if (!hook && !tease) K.highlight(p, 0.7 * K.glow(t, C.seca, C.cai), '#fff4dc');
    });
    cracks.visible = (hook) || (t >= C.gruda - 0.1 && t < C.cai + 0.05);
    // chapisco: varredura da esquerda pra direita no "jogar … força"
    const sw = tease ? 1 : t >= C.jogar - 0.17 ? K.prog(t, C.jogar, C.esse - 0.2 - C.jogar) : 0;
    chBase.visible = sw > 0; chBase.scale.x = Math.max(sw, 1e-3);
    const dm = new K.THREE.Object3D();
    bumpsP.forEach(([x, y, r], i) => { const u = (x - CX0) / (CX1 - CX0); const s = K.clamp((sw - u) * 10); dm.position.set(x, y, FZ + 0.007); dm.scale.set(r * s + 1e-4, r * s + 1e-4, r * 0.6 * s + 1e-4); dm.rotation.set(0, 0, i); dm.updateMatrix(); bumps.setMatrixAt(i, dm.matrix); });
    bumps.instanceMatrix.needsUpdate = true; bumps.visible = sw > 0;
        // massa voando até a frente da varredura
    const flying = t >= C.jogar - 0.1 && sw < 1;
    fly.set((i) => { if (!flying) return null; const ph = (t * 2.2 + i * 0.618) % 1; const ty = Y0 + 0.1 + ((i * 0.737) % 1) * (WH - 0.2); const tx = CX0 + sw * (CX1 - CX0);
      return [K.lerp(1.6, tx, ph), K.lerp(1.3, ty, ph) + Math.sin(ph * Math.PI) * 0.15, K.lerp(1.6, FZ + 0.02, ph)]; });
    // reboco bom
    const gr = K.ease(K.prog(t, C.vem, C.reta - C.vem)); good.visible = gr > 0; good.scale.x = Math.max(gr, 1e-3);
    K.highlight(good, 0.45 * K.glow(t, C.reboco, C.ela - 0.2));
    // água sugada: corre da massa pra dentro do tijolo (corte na ponta direita)
    const wOn = t >= C.so - 0.17 && t < C.seca - 0.17;
    water.set((i) => { if (!wOn) return null; const ph = (t * 0.7 + i * 0.618) % 1; return [WW / 2 + 0.012, 0.45 + ((i * 0.737) % 1) * 1.5, K.lerp(FZ + RT - 0.004, -0.05, ph), 1 - ph * 0.5]; });
    redA.visible = t >= C.chupa - 0.1 && t < C.seca - 0.17;
    grnA.visible = t >= C.buraquinho - 0.2 && t < C.agora - 0.17;
    // mascote (só nos planos gerais e no "pensa")
    const PS = [[0, 'idle'], [C.passa, 'point'], [C.fica, 'thumb'], [C.cai - 0.2, 'scared'], [C.solucao - 0.2, 'think'], [C.reboco + 0.4, 'point'], [C.agora - 0.2, 'up']];
    let pose = 'idle'; for (const [tt, p] of PS) if (t >= tt) pose = p; guy.pose(pose, t);
    guy.root.visible = (t >= C.voce - 0.17 && t < C.so - 0.17) || (t >= C.cai - 0.17 && t < C.jogar - 0.17) || (t >= C.reboco + 0.43 && t < C.ela - 0.17) || (t >= C.agora - 0.17 && t < C.agarrada - 0.47);
  },
  overlay(t, O, OV, K) {
    const w = (a, b) => (t >= a && t < b ? 1 : 0) * K.prog(t, a, 0.2);
    OV.hook('Por que o reboco *DESCOLA* da parede?', K.prog(t, 0, 0.15) * (1 - K.prog(t, C.segredo - 0.25, 0.2)), 0.17);
    OV.label([0.1, 1.55, FZ], 'PARECE MALFEITA', w(C.malfeita - 0.1, C.voce - 0.2), '#8f8e88', 66);
    OV.label([0.4, 2.45, 0.1], 'MASSA DIRETO', w(C.passa, C.so - 0.2), '#dccaa6');
    OV.label([1.15, 1.75, 0.1], 'CHUPA A ÁGUA', w(C.chupa - 0.1, C.seca - 0.2), '#3fa2ff', 66);
    OV.label([0.15, 1.75, 0.1], 'NÃO GRUDA', w(C.gruda - 0.1, C.cai - 0.2), '#e23b3b');
    OV.label([0.3, 2.5, 0.1], 'CAI EM PLACAS', w(C.placas - 0.2, C.solucao - 0.2), '#e23b3b', 66);
    OV.label([0.15, 1.5, FZ], 'ÁSPERO', w(C.aspera - 0.1, C.ele - 0.2), '#8f8e88');
    OV.label([0.3, 1.25, FZ], 'GARRA', w(C.garra, C.ai - 0.2), '#2fb36a');
    OV.label([0.85, 1.6, 0.1], 'TRAVA', w(C.trava - 0.2, C.agora - 0.2), '#2fb36a');
    OV.label([0.85, 1.55, 0.1], 'AGARRADA', w(C.agarrada - 0.3, DUR - 1.6), '#2fb36a');
    const nm = (txt, sub, a, b) => OV.name(txt, K.prog(t, a - 0.05, 0.35) * (1 - K.prog(t, b, 0.25)), 0.2, sub);
    nm('CHAPISCO', 'massa áspera jogada', C.chapisco, C.ele - 0.25); nm('REBOCO', 'massa que deixa reta', C.reboco, C.ela - 0.4);
    OV.confetti(t, K.prog(t, DUR - 1.6, 0.3));
    OV.cta('QUAL A PRÓXIMA? 👇', K.prog(t, DUR - 1.5, 0.35));
  },
};
