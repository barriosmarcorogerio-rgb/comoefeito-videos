// "Ponte estaiada de SP" (~40 s): ponte pendurada no ar (gancho) → só um pilar → cruzar o rio Pinheiros sem encher de pilares →
// pista comprida sem apoio enverga e cai → pendurar a pista em cabos de aço: ESTAIS → presos num MASTRO só, em X, 138 m (46 andares) →
// os dois lados puxam igual, mastro equilibrado → 144 estais amarelos, duas pistas em curva → parece flutuar.
// Escala: 1 unidade = 20 m.
const WORDS = await (await fetch('words.json')).json();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const cue = (w, n = 1, end = false) => { let k = 0; for (const x of WORDS) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s; throw new Error('cue não achada: ' + w); };
const DUR = WORDS[WORDS.length - 1].e + 1.5;
const C = {};
const RW = 1.8, DY = 0.9, ZE = 7, MT = 6.9, WY = -0.25;   // meia largura do rio, altura da pista, ponta da pista, topo do mastro, nível da água
const dx = (s, z) => s * (1.3 + 0.035 * z * z);            // curva de cada pista (s = +1 / −1)
const HERO = [0.35, 0, 4.9], SIDE = [1.39, 0.92, 1.6];

export default {
  fps: 30, total: Math.ceil(DUR * 30),
  build(K, S) {
    const c = (k, w, n = 1) => (C[k] = cue(w, n));
    c('e1', 'e', 1); c('pilar', 'pilar'); c('sao1', 'são', 1); c('rio1', 'rio', 1); c('pilares', 'pilares'); c('so2', 'só', 2); c('pista1', 'pista', 1); c('enverga', 'enverga');
    c('cai', 'cai'); c('a_sol', 'solução'); c('pendurar', 'pendurar'); c('cabos1', 'cabos', 1); c('esses', 'esses'); c('estais1', 'estais', 1); c('todos', 'todos');
    c('mastro1', 'mastro', 1); c('em_x', 'x'); c('m138', '138'); c('predio', 'prédio'); c('a46', '46'); c('os', 'os', 2); c('lados', 'lados'); c('puxam', 'puxam');
    c('equilibrado', 'equilibrado'); c('sao3', 'são', 3); c('e144', '144'); c('duas', 'duas'); c('curva', 'curva'); c('isso', 'isso'); c('flutuar', 'flutuar');
    const Th = K.THREE, sc = S.scene, V = Th.Vector3;
    K.sky(sc);
    const g = K.group(sc);
    // margens (grama + avenida), muro de concreto do canal e água
    const grass = K.mat('#78c25a', { roughness: 1 }), asph = K.mat('#5d6168'), stripe = K.mat('#f4f2ec');
    for (const s of [-1, 1]) { K.box(g, [80, 0.6, 30], grass, [0, -0.3, s * (RW + 15)], { cast: false });
      K.concreteBox(g, [80, 0.75, 0.12], [0, -0.375, s * (RW + 0.06)]);
      K.box(g, [80, 0.02, 1.3], asph, [0, 0.01, s * 3.1], { cast: false });
      for (let x = -38; x < 38; x += 2) K.box(g, [0.9, 0.022, 0.06], stripe, [x, 0.012, s * 3.1], { cast: false }); }
    const water = K.add(g, new Th.PlaneGeometry(80, 2 * RW), K.mat('#3f86c4', { roughness: 0.25 }), [0, WY, 0], { cast: false }); water.rotation.x = -Math.PI / 2;
    // cidade ao fundo (prédios simples, sem texto)
    { const r = K.rng(11); const cols = ['#d9d4cb', '#b9c6d2', '#e8e1d3', '#9fb3c4', '#cfc6b6', '#a7b8c9'];
      for (let i = 0; i < 46; i++) { const h = 1.2 + r() * 5.5, w = 0.9 + r() * 1.3, x = -30 + r() * 60, z = -8 - r() * 18;
        if (Math.abs(x) < 4 && z > -11) continue; K.box(g, [w, h, w], K.mat(cols[i % 6], { roughness: 0.7 }), [x, h / 2, z]); } }
    // pista (fatias ao longo de z), duas pistas: s = +1 e −1
    const segs = (s) => { const grp = K.group(g); const n = 40, out = [];
      for (let i = 0; i < n; i++) { const z0 = -ZE + (2 * ZE * i) / n, z1 = -ZE + (2 * ZE * (i + 1)) / n, zm = (z0 + z1) / 2;
        const x0 = dx(s, z0), x1 = dx(s, z1), len = Math.hypot(x1 - x0, z1 - z0) + 0.01;
        const sg = K.group(grp, [(x0 + x1) / 2, DY, zm]); sg.rotation.y = Math.atan2(x1 - x0, z1 - z0);
        K.concreteBox(sg, [0.8, 0.14, len], [0, -0.07, 0]); K.box(sg, [0.72, 0.02, len], asph, [0, 0.01, 0], { cast: false });
        for (const e of [-1, 1]) K.box(sg, [0.03, 0.06, len], K.mat('#e8e4da'), [e * 0.385, 0.05, 0]);
        out.push({ sg, z: zm }); }
      return { grp, segs: out }; };
    const deck = [segs(1), segs(-1)];
    // cabeceiras (apoio nas margens)
    for (const s of [-1, 1]) for (const e of [-1, 1]) K.concreteBox(g, [0.9, DY - 0.14, 0.5], [dx(s, e * (ZE - 0.3)), (DY - 0.14) / 2, e * (ZE - 0.3)]);
    // mastro em X sobre uma base no rio
    K.concreteBox(g, [2.6, 0.5, 1.1], [0, WY - 0.05, 0]);
    const mast = K.group(g, [0, WY, 0]);
    const legs = [1, -1].map((s) => { const b = [-s * 0.9, 0], tp = [s * 0.9, MT - WY]; const len = Math.hypot(tp[0] - b[0], tp[1] - b[1]);
      const m = K.concreteBox(mast, [0.3, len, 0.42], [0, len / 2 * (tp[1] - b[1]) / len, 0]); m.rotation.z = -Math.atan2(tp[0] - b[0], tp[1] - b[1]); return m; });
    const legPt = (s, u) => [-s * 0.9 + u * 1.8 * s, WY + u * (MT - WY)];
    // estais: 9 por lado (frente/trás) em cada pista = 36 cabos
    const yel = K.mat('#f2c200', { metalness: 0.3, roughness: 0.4 });
    const line = (p, q, r, m) => { const a = new V(...p), b = new V(...q); const mm = K.add(g, new Th.CylinderGeometry(r, r, a.distanceTo(b), 6), m, [0, 0, 0]);
      mm.position.copy(a).add(b).multiplyScalar(0.5); mm.quaternion.setFromUnitVectors(new V(0, 1, 0), b.clone().sub(a).normalize()); return mm; };
    const cables = [[], []];
    [1, -1].forEach((s, di) => { for (const e of [-1, 1]) for (let k = 0; k < 9; k++) { const z = e * (0.9 + k * 0.68); const u = 0.66 + k * 0.035;
      const [ax, ay] = legPt(s, u); const p = [ax, ay, e * 0.12], q = [dx(s, z) - s * 0.3, DY + 0.02, z];
      cables[di].push({ m: line(p, q, 0.022, yel), k, e, p, q }); } });
    // pilares no rio (ideia descartada)
    const piles = []; for (const s of [-1, 1]) for (const z of [-1.3, -0.45, 0.45, 1.3]) { const p = K.group(g, [dx(s, z), WY, z]); K.concreteBox(p, [0.32, DY - WY - 0.14, 0.32], [0, (DY - WY - 0.14) / 2, 0]); piles.push(p); }
    // prédio de 46 andares para comparar (vidro com linhas de andar)
    const bTex = (() => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 46 * 8; const x = cv.getContext('2d'); x.fillStyle = '#9cc7e3'; x.fillRect(0, 0, 64, 46 * 8);
      x.fillStyle = '#e9eef2'; for (let i = 0; i < 46; i++) x.fillRect(0, i * 8, 64, 2); const t = new Th.CanvasTexture(cv); t.colorSpace = Th.SRGBColorSpace; return t; })();
    const bld = K.group(g, [-3.4, 0, -3.0]); K.box(bld, [1.2, MT, 1.2], K.mat('#ffffff', { map: bTex, roughness: 0.3, transparent: true, opacity: 0.85 }), [0, MT / 2, 0]);
    // setas de equilíbrio (dois lados puxam igual)
    const bal = K.group(g);
    for (const e of [-1, 1]) { const c0 = cables[0].find((c) => c.e === e && c.k === 5); const a = new V(...c0.p), b = new V(...c0.q); const d = b.clone().sub(a).normalize();
      const s0 = a.clone().add(d.clone().multiplyScalar(0.7)), s1 = a.clone().add(d.clone().multiplyScalar(2.2)); K.arrow(bal, [s1.x + 0.25, s1.y, s1.z], [s0.x + 0.25, s0.y, s0.z], '#2fb36a', 0.05); }
    const guy = K.mascot(sc, HERO, 0.38); guy.root.rotation.y = -0.2;
    return { deck, mast, cables, piles, bld, bal, guy };
  },
  camera(t, O, Kit) {
    const k = (t, pos, look, fov = 50) => ({ t, pos, look, fov });
    const H = (a, b) => [k(a, [1.0, 0.8, 8.6], [0, 2.35, 0], 50), k(b, [0.75, 0.78, 8.25], [0, 2.35, 0], 50)];
    const keys = [
      k(0, [3.2, 0.15, 3.6], [0.4, 3.0, 0], 52), k(C.e1 - 0.2, [2.8, 0.2, 3.2], [0.4, 3.2, 0], 52),                              // gancho: de baixo, pista pendurada
      ...H(C.e1 - 0.17, C.sao1 - 0.2),                                                                                             // só um pilar (mascote)
      k(C.sao1 - 0.17, [6.5, 5.2, 7.5], [0, 0, 0], 50), k(C.so2 - 0.2, [5.8, 4.8, 6.8], [0, 0, 0], 50),                          // rio sem pilares
      k(C.so2 - 0.17, [7.2, 1.6, 0.6], [1.5, 0.6, 0], 50), k(C.a_sol - 0.2, [6.8, 1.5, 0.4], [1.5, 0.6, 0], 50),                  // pista sem apoio cai
      k(C.a_sol - 0.17, [6.5, 3.6, 7.8], [0, 2.6, 0], 50), k(C.esses - 0.2, [5.8, 3.4, 7.2], [0, 2.8, 0], 50),                     // mastro sobe, estais
      ...H(C.esses - 0.17, C.todos - 0.2),                                                                                         // ESTAIS (mascote)
      k(C.todos - 0.17, [2.6, 0.9, 4.6], [-0.6, 3.0, -1.0], 50), k(C.os - 0.2, [2.4, 1.4, 4.4], [-0.6, 4.6, -1.0], 50),          // MASTRO 138 m × prédio
      k(C.os - 0.17, [9.2, 3.4, 0], [1.5, 3.0, 0], 50), k(C.sao3 - 0.2, [8.8, 3.4, 0.3], [1.5, 3.0, 0], 50),                      // dois lados puxam igual
      k(C.sao3 - 0.17, [9.0, 10.5, 10.5], [0, 1.2, 0], 50), k(C.isso - 0.45, [7.5, 9.5, 9.5], [0, 1.2, 0], 50),                   // 144 estais, duas pistas
      ...H(C.isso - 0.42, DUR),                                                                                                    // final
    ];
    return Kit.camAt(keys, t);
  },
  frame(t, O, K) {
    const { deck, mast, cables, piles, bld, bal, guy } = O;
    const hook = t < C.sao1 - 0.17;
    const empty = t >= C.sao1 - 0.17 && t < C.so2 - 0.17, fall = t >= C.so2 - 0.17 && t < C.a_sol - 0.17;
    // pistas
    const sag = fall ? K.ease(K.prog(t, C.enverga - 0.1, 0.6)) * 0.55 : 0, drop = fall ? K.ease(K.prog(t, C.cai - 0.05, 0.55)) * (DY - WY - 0.25) : 0;
    deck[0].grp.visible = !empty; deck[1].grp.visible = hook || t >= C.estais1 - 0.2;
    deck[0].segs.forEach(({ sg, z }) => { sg.position.y = DY - sag * (1 - (z / ZE) ** 2) - drop * (1 - (z / ZE) ** 2); });
    // mastro sobe na "solução"
    const rise = hook ? 1 : K.ease(K.prog(t, C.a_sol, 0.8)); mast.visible = hook || (t >= C.a_sol - 0.17 && rise > 0); mast.scale.y = Math.max(rise, 0.001);
    // estais: aparecem um a um no "pendurar" (pista 1) e no "estais" (pista 2)
    cables.forEach((list, di) => list.forEach((c, i) => { const t0 = di === 0 ? C.pendurar : C.estais1 - 0.2; const ord = c.k * 2 + (c.e > 0 ? 1 : 0);
      c.m.visible = hook || (t >= t0 + ord * 0.09 && t >= C.a_sol - 0.17 && rise > 0.98); }));
    const hc = Math.max(K.glow(t, C.estais1 - 0.1, C.todos - 0.2), K.glow(t, C.e144 - 0.1, C.isso - 0.4));
    cables.forEach((list) => list.forEach((c) => K.highlight(c.m, hc * 0.7, '#fff3a0')));
    K.highlight(mast, K.glow(t, C.mastro1 - 0.15, C.os - 0.3) * 0.6);
    // pilares no rio: sobem no "pilares" e somem no "só que"
    const pu = empty ? K.ease(K.prog(t, C.pilares - 0.25, 0.4)) * (1 - K.ease(K.prog(t, C.so2 - 0.55, 0.35))) : 0;
    piles.forEach((p) => { p.visible = pu > 0.01; p.scale.y = Math.max(pu, 0.01); });
    // prédio de comparação
    const bu = K.ease(K.prog(t, C.predio - 0.15, 0.6)) * (t < C.os - 0.17 ? 1 : 0); bld.visible = bu > 0.01; bld.scale.y = Math.max(bu, 0.01);
    bal.visible = t >= C.puxam - 0.2 && t < C.sao3 - 0.17;
    // mascote: plano de frente (herói) e plano de lado
    const side = t >= C.os - 0.17 && t < C.sao3 - 0.17;
    guy.root.position.set(...(side ? SIDE : HERO)); guy.root.rotation.y = side ? Math.PI / 2 : -0.2;
    const PS = [[0, 'idle'], [C.e1 - 0.17, 'pointUp'], [C.esses - 0.17, 'point'], [C.os - 0.17, 'thumb'], [C.isso - 0.42, 'thumb'], [C.flutuar, 'up']];
    let pose = 'idle'; for (const [tt, p] of PS) if (t >= tt) pose = p; guy.pose(pose, t);
    guy.root.visible = (t >= C.e1 - 0.17 && t < C.sao1 - 0.2) || (t >= C.esses - 0.17 && t < C.todos - 0.2) || side || t >= C.isso - 0.42;
  },
  overlay(t, O, OV, K) {
    const w = (a, b) => (t >= a && t < b ? 1 : 0) * K.prog(t, a, 0.2);
    OV.hook('Como essa ponte fica *PENDURADA* no ar?', K.prog(t, 0, 0.15) * (1 - K.prog(t, C.e1 - 0.45, 0.2)), 0.17);
    OV.label([0, 1.0, 0.6], 'UM PILAR SÓ', w(C.pilar - 0.1, C.sao1 - 0.2), '#2fb36a');
    OV.label([0, 0.4, 2.5], 'RIO PINHEIROS', w(C.rio1 - 0.1, C.pilares - 0.2), '#3f86c4');
    OV.label([0, 1.4, 0], 'PILARES NO RIO? NÃO', w(C.pilares - 0.1, C.so2 - 0.2), '#e23b3b');
    OV.label([1.6, 1.4, 0], 'SEM APOIO', w(C.apoio ?? C.pista1, C.enverga - 0.1), '#8a8f99');
    OV.label([1.6, 1.4, 0], 'CAI', w(C.cai - 0.1, C.a_sol - 0.2), '#e23b3b');
    OV.label([-0.5, MT + 0.5, 0], '138 m', w(C.m138 - 0.1, C.os - 0.2), '#e23b3b');
    OV.label([-3.4, MT * 0.55, -3.0], '46 ANDARES', w(C.a46 - 0.2, C.os - 0.2), '#3f86c4');
    OV.label([1.5, MT + 0.3, 0], 'EQUILIBRADO', w(C.equilibrado - 0.2, C.sao3 - 0.2), '#2fb36a');
    OV.label([0, MT + 0.4, 0], '144 ESTAIS', w(C.e144 - 0.1, C.isso - 0.45), '#f2b705');
    OV.label([0, 2.4, 6.0], 'DUAS PISTAS EM CURVA', w(C.duas - 0.1, C.isso - 0.45), '#2fb36a');
    const nm = (txt, sub, a, b) => OV.name(txt, K.prog(t, a - 0.05, 0.35) * (1 - K.prog(t, b, 0.25)), 0.2, sub);
    nm('ESTAIS', 'cabos que seguram a pista', C.estais1, C.todos - 0.25);
    nm('MASTRO', 'torre que segura os cabos', C.mastro1, C.m138 - 0.2);
    OV.confetti(t, K.prog(t, DUR - 1.6, 0.3));
    OV.cta('QUAL A PRÓXIMA? 👇', K.prog(t, DUR - 1.5, 0.35));
  },
};
