// "Ferro na viga" (~39 s): viga de concreto quebrando no meio (gancho) → viga só de concreto com peso em cima → enverga:
// em cima é apertado (aguenta), embaixo é puxado e racha → barras de aço embaixo: ARMADURA → aço segura o puxão, concreto o aperto →
// anéis de ferro: ESTRIBOS amarram → ferro escondido dentro, longe da chuva (cobrimento) → agora aguenta e não quebra.
const WORDS = await (await fetch('words.json')).json();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const cue = (w, n = 1, end = false) => { let k = 0; for (const x of WORDS) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s; throw new Error('cue não achada: ' + w); };
const DUR = WORDS[WORDS.length - 1].e + 1.5;
const C = {};
const L = 3.0, H = 0.3, D = 0.22, Y0 = 1.25, N = 30, SW = L / N, PXS = 1.37, YB = Y0 - H / 2;   // viga, pilares em ±PXS
const MX = -0.55, MZ = 1.2;

export default {
  fps: 30, total: Math.ceil(DUR * 30),
  build(K, S) {
    const c = (k, w, n = 1) => (C[k] = cue(w, n));
    c('sem', 'sem'); c('quebra1', 'quebra', 1); c('voce', 'você'); c('faz', 'faz'); c('peso1', 'peso', 1); c('ela', 'ela', 2); c('enverga', 'enverga'); c('cima2', 'cima', 2);
    c('apertado', 'apertado'); c('mas', 'mas'); c('puxado1', 'puxado', 1); c('racha', 'racha'); c('solucao', 'solução'); c('barras', 'barras'); c('essa', 'essa');
    c('armadura', 'armadura'); c('aco2', 'aço', 2); c('puxao', 'puxão'); c('segura2', 'segura', 2); c('aperto', 'aperto'); c('em3', 'em', 3); c('aneis', 'anéis');
    c('estribos', 'estribos'); c('amarram', 'amarram'); c('ferro4', 'ferro', 4); c('escondido', 'escondido'); c('chuva', 'chuva'); c('agora', 'agora'); c('aguenta2', 'aguenta', 2);
    const Th = K.THREE, sc = S.scene;
    K.neighborhood(sc, { road: false, site: { x0: -2.6, x1: 2.8, z0: -1.4, z1: 1.6 } });
    const g = K.group(sc);
    K.house(g, [0.2, 0, -6.2], { seed: 7, color: '#f3e2c4' });
    // pilares (blocos de apoio)
    for (const sx of [-1, 1]) K.concreteBox(g, [0.26, YB, 0.26], [sx * PXS, YB / 2, 0]);
    // viga em fatias (para envergar e quebrar): cada fatia tem o concreto + pedaços das barras + estribo
    const rbM = K.mat('#8a4b2c', { metalness: 0.3, roughness: 0.6 }), stM = K.mat('#9a5a36', { metalness: 0.3, roughness: 0.6 });
    const slices = [];
    for (let i = 0; i < N; i++) { const x = -L / 2 + SW / 2 + i * SW; const sg = K.group(g, [x, Y0, 0]);
      const cb = K.concreteBox(sg, [SW + 0.003, H, D], [0, 0, 0]);
      const bot = [-0.06, 0, 0.06].map((z) => { const r = K.cyl(sg, 0.016, SW + (i === 0 || i === N - 1 ? 0.006 : 0.002), rbM, [i === 0 ? -0.002 : i === N - 1 ? 0.002 : 0, -H / 2 + 0.05, z], { seg: 10 }); r.rotation.z = Math.PI / 2; return r; });
      const top = [-0.06, 0.06].map((z) => { const r = K.cyl(sg, 0.011, SW + (i === 0 || i === N - 1 ? 0.006 : 0.002), rbM, [i === 0 ? -0.002 : i === N - 1 ? 0.002 : 0, H / 2 - 0.045, z], { seg: 8 }); r.rotation.z = Math.PI / 2; return r; });
      const st = K.group(sg); const ih = H - 0.07, id = D - 0.07, th = 0.012;
      K.box(st, [th, th, id + th], stM, [0, ih / 2, 0]); K.box(st, [th, th, id + th], stM, [0, -ih / 2, 0]); K.box(st, [th, ih + th, th], stM, [0, 0, id / 2]); K.box(st, [th, ih + th, th], stM, [0, 0, -id / 2]);
      st.visible = false;
      slices.push({ sg, cb, bot, top, st, x }); }
    // trincas: uma no meio (gancho) e três embaixo (viga só de concreto)
    const crG = K.group(g);
    const mkC = (x0, h, seed) => { const r = K.rng(seed), pts = []; for (let i = 0; i <= 6; i++) pts.push([x0 + (i > 0 ? (r() - 0.5) * 0.04 : 0), YB + 0.005 + h * i / 6, D / 2 + 0.003]); return K.crack(crG, pts, { r: 0.008, color: '#1e1a17' }); };
    const cMid = mkC(0, 0.26, 3), cBot = [mkC(-0.45, 0.12, 5), mkC(0.02, 0.15, 6), mkC(0.42, 0.11, 8)];
    // sacos de cimento (peso)
    const bagM = K.mat('#e6dcc6', { roughness: 0.9 }), bandM = K.mat('#2f6fb5', { roughness: 0.8 });
    const bags = [[-0.24, 0], [0.24, 0], [0, 1]].map(([x, lv]) => { const b = K.group(g); K.box(b, [0.44, 0.13, 0.28], bagM, [0, 0, 0]); K.box(b, [0.12, 0.132, 0.282], bandM, [0, 0, 0]); return { b, x, lv }; });
    // setas: aperto em cima (verdes, para dentro), puxão embaixo (vermelhas, para fora)
    const topA = K.group(g), botA = K.group(g), botG = K.group(g);
    for (const sx of [-1, 1]) { K.arrow(topA, [sx * 0.95, 0, D / 2 + 0.05], [sx * 0.25, 0, D / 2 + 0.05], '#2fb36a', 0.022); K.arrow(botA, [sx * 0.25, 0, D / 2 + 0.05], [sx * 0.95, 0, D / 2 + 0.05], '#e23b3b', 0.022);
      K.arrow(botG, [sx * 0.95, 0, D / 2 + 0.05], [sx * 0.3, 0, D / 2 + 0.05], '#2fb36a', 0.022); }
    const rain = K.particles(g, 50, '#3fa2ff', 0.014); rain.im.frustumCulled = false;
    const guy = K.mascot(sc, [MX, 0, MZ], 0.72); guy.root.rotation.y = 0.25;
    return { slices, crG, cMid, cBot, bags, topA, botA, botG, rain, guy };
  },
  camera(t, O, Kit) {
    const k = (t, pos, look, fov = 50) => ({ t, pos, look, fov });
    const W = (a, b) => [k(a, [0.1, 2.15, 5.2], [-0.1, 0.95, 0.2], 55), k(b, [-0.05, 2.1, 4.95], [-0.1, 0.95, 0.2], 55)];
    const keys = [
      k(0, [0.45, 1.3, 2.9], [0, Y0 - 0.1, 0], 50), k(C.sem - 0.2, [0.3, 1.28, 2.6], [0, Y0 - 0.1, 0], 50),                 // gancho: viga envergando, trinca
      ...W(C.sem - 0.17, C.voce - 0.2),                                                                                       // quebra no meio (mascote)
      ...W(C.voce - 0.17, C.ela - 0.2),                                                                                       // viga só de concreto + peso
      k(C.ela - 0.17, [0.05, Y0 + 0.1, 2.0], [0, Y0, 0], 50), k(C.mas - 0.2, [-0.1, Y0 + 0.12, 1.85], [0, Y0, 0], 50),       // enverga, em cima aperta
      k(C.mas - 0.17, [0.35, 0.75, 1.55], [0, YB + 0.05, 0], 50), k(C.solucao - 0.2, [0.2, 0.78, 1.45], [0, YB + 0.05, 0], 50), // embaixo puxa e racha
      k(C.solucao - 0.17, [1.0, 1.5, 2.3], [0, Y0 - 0.05, 0], 48), k(C.essa - 0.2, [0.75, 1.45, 2.1], [0, Y0 - 0.05, 0], 48),  // barras entram
      k(C.essa - 0.17, [-0.9, 1.55, 2.0], [0, Y0 - 0.05, 0], 48), k(C.aco2 - 0.2, [-0.5, 1.6, 2.2], [0, Y0 - 0.05, 0], 48),   // ARMADURA (órbita)
      ...W(C.aco2 - 0.17, C.em3 - 0.2),                                                                                       // aço segura o puxão (mascote)
      k(C.em3 - 0.17, [0.75, 1.5, 1.25], [0.15, Y0, 0], 46), k(C.ferro4 - 0.45, [0.5, 1.5, 1.15], [0.05, Y0, 0], 46),        // ESTRIBOS
      k(C.ferro4 - 0.42, [2.25, 1.38, 0.45], [L / 2, Y0, 0], 42), k(C.agora - 0.2, [2.1, 1.36, 0.4], [L / 2, Y0, 0], 42),      // ponta: cobrimento + chuva
      ...W(C.agora - 0.17, DUR),                                                                                              // final
    ];
    return Kit.camAt(keys, t);
  },
  frame(t, O, K) {
    const { slices, crG, cMid, cBot, bags, topA, botA, botG, rain, guy } = O;
    const hook = t < C.voce - 0.17;
    // flecha (quanto a viga enverga)
    let amp;
    if (hook) amp = 0.05 * K.ease(K.prog(t, 0, 1.5));
    else { amp = 0.065 * K.ease(K.prog(t, C.peso1 + 0.35, C.enverga + 0.3 - C.peso1 - 0.35));
      amp = amp + (0.015 - amp) * K.ease(K.prog(t, C.barras, C.essa - C.barras)); }
    const d = (x) => amp * (1 - (x / (L / 2)) ** 2);
    // quebra no meio (só no gancho): cada metade gira no apoio
    const snap = hook ? K.ease(K.prog(t, C.quebra1 - 0.05, 0.45)) * 0.32 : 0;
    // concretagem da viga nova no "faz"
    const pour = hook ? 1 : K.prog(t, C.faz - 0.15, 0.8);
    // transparência do concreto: mostra a armadura entre "solução" e "escondido"
    const see = K.ease(K.prog(t, C.solucao, 0.5)) * (1 - K.ease(K.prog(t, C.escondido - 0.1, 0.6)));
    const rodIn = K.prog(t, C.barras - 0.1, 1.4), topIn = K.prog(t, C.amarram - 0.2, 0.8), stIn = K.prog(t, C.aneis - 0.1, C.estribos + 0.4 - C.aneis);
    slices.forEach((s, i) => { const { sg, cb, bot, top, st, x } = s;
      let px = x, py = Y0 - d(x), rz = Math.atan(2 * amp * x / (L / 2) ** 2);
      if (snap > 0) { const sx = x < 0 ? -1 : 1, pvx = sx * PXS, pvy = YB, a = -sx * snap; const ox = x - pvx, oy = Y0 - pvy;
        px = pvx + ox * Math.cos(a) - oy * Math.sin(a); py = pvy + ox * Math.sin(a) + oy * Math.cos(a); rz = a; }
      sg.position.set(px, py, 0); sg.rotation.z = rz;
      const vis = (i + 0.5) / N <= pour; sg.visible = vis;
      cb.material.transparent = true; cb.material.opacity = 1 - see * 0.7; cb.material.depthWrite = see < 0.05;
      const fr = (i + 0.5) / N;
      bot.forEach((r) => (r.visible = !hook && t >= C.barras - 0.1 && fr <= rodIn));
      top.forEach((r) => (r.visible = !hook && t >= C.amarram - 0.2 && fr <= topIn));
      st.visible = !hook && i % 2 === 0 && t >= C.aneis - 0.1 && fr <= stIn; });
    const hl = K.glow(t, C.armadura - 0.15, C.aco2 - 0.2); slices.forEach((s) => s.bot.forEach((r) => K.highlight(r, Math.max(hl, K.glow(t, C.aco2 - 0.1, C.segura2 - 0.2)) * 0.8, '#ff9a3d')));
    const hs = K.glow(t, C.estribos - 0.15, C.ferro4 - 0.45); slices.forEach((s) => K.highlight(s.st, hs * 0.8, '#ff9a3d'));
    // trincas
    crG.position.y = -d(0);
    cMid.set(hook ? K.ease(K.prog(t, 0.6, 2.4)) : 0); crG.visible = snap < 0.02;
    cBot.forEach((cr, i) => cr.set(!hook && t < C.solucao ? K.ease(K.prog(t, C.racha - 0.15 + i * 0.12, 0.4)) : 0));
    // sacos de cimento: no gancho já em cima; na viga nova caem no "peso"
    const drop = hook ? 1 : K.ease(K.prog(t, C.peso1 - 0.2, 0.45));
    bags.forEach(({ b, x, lv }) => { const base = Y0 + H / 2 + 0.065 + lv * 0.13;
      let y = base - d(x), bx = x; if (snap > 0) { y -= snap * 1.7; bx = x * (1 - snap * 0.4); }
      b.position.set(bx, y + (1 - drop) * 1.6, 0); b.rotation.z = snap * (x < 0 ? -1.2 : x > 0 ? 1.2 : 0); b.visible = !hook || true; });
    // setas
    topA.position.set(0, Y0 + H / 2 + 0.06 - d(0), 0); botA.position.set(0, YB - 0.06 - d(0), 0); botG.position.copy(botA.position);
    topA.visible = (t >= C.apertado - 0.2 && t < C.solucao - 0.17) || (t >= C.segura2 - 0.2 && t < C.em3 - 0.2);
    botA.visible = t >= C.puxado1 - 0.2 && t < C.solucao - 0.17; botG.visible = t >= C.aco2 - 0.1 && t < C.em3 - 0.2;
    // chuva na ponta da viga
    const rOn = t >= C.chuva - 0.3 && t < C.agora - 0.17;
    rain.set((i) => { if (!rOn) return null; const ph = (t * 1.3 + i * 0.618) % 1; return [0.9 + ((i * 0.37) % 1) * 0.6, Y0 + H / 2 + 0.01 + (1 - ph) * 1.0, ((i * 0.71) % 1 - 0.5) * 0.2, 1]; });
    // mascote
    const PS = [[0, 'idle'], [C.quebra1 - 0.2, 'scared'], [C.voce - 0.17, 'point'], [C.aco2 - 0.17, 'thumb'], [C.agora - 0.2, 'thumb'], [C.aguenta2, 'up']];
    let pose = 'idle'; for (const [tt, p] of PS) if (t >= tt) pose = p; guy.pose(pose, t);
    guy.root.visible = (t >= C.sem - 0.17 && t < C.ela - 0.2) || (t >= C.aco2 - 0.17 && t < C.em3 - 0.2) || t >= C.agora - 0.17;
  },
  overlay(t, O, OV, K) {
    const w = (a, b) => (t >= a && t < b ? 1 : 0) * K.prog(t, a, 0.2);
    OV.hook('Por que a viga de concreto tem *FERRO* dentro?', K.prog(t, 0, 0.15) * (1 - K.prog(t, C.sem - 0.45, 0.2)), 0.17);
    OV.label([0, Y0 + 0.45, 0.12], 'QUEBROU', w(C.quebra1 + 0.1, C.voce - 0.2), '#e23b3b');
    OV.label([-0.8, Y0 + 0.3, 0.12], 'SÓ CONCRETO', w(C.faz, C.peso1 - 0.1), '#8a8f99');
    OV.label([0, Y0 + 0.55, 0], 'PESO', w(C.peso1, C.ela - 0.2), '#e23b3b');
    OV.label([0, Y0 + H / 2 + 0.18, D / 2 + 0.05], 'APERTADO', w(C.apertado - 0.1, C.mas - 0.2), '#2fb36a');
    OV.label([0, YB - 0.16, D / 2 + 0.05], 'PUXADO', w(C.puxado1 - 0.1, C.racha - 0.1), '#e23b3b');
    OV.label([0, YB - 0.16, D / 2 + 0.05], 'RACHA', w(C.racha, C.solucao - 0.2), '#e23b3b');
    OV.label([0, YB - 0.22, D / 2 + 0.05], 'AÇO SEGURA O PUXÃO', w(C.aco2 - 0.1, C.em3 - 0.2), '#2fb36a');
    OV.label([L / 2, YB - 0.08, 0.05], 'COBRIMENTO', w(C.escondido - 0.1, C.agora - 0.2), '#8a8f99');
    OV.label([0, Y0 + 0.62, 0], 'NÃO QUEBRA', w(C.aguenta2 - 0.1, DUR - 1.6), '#2fb36a');
    const nm = (txt, sub, a, b) => OV.name(txt, K.prog(t, a - 0.05, 0.35) * (1 - K.prog(t, b, 0.25)), 0.2, sub);
    nm('ARMADURA', 'esqueleto de ferro do concreto', C.armadura, C.aco2 - 0.25);
    nm('ESTRIBOS', 'anéis que amarram tudo', C.estribos, C.ferro4 - 0.5);
    OV.confetti(t, K.prog(t, DUR - 1.6, 0.3));
    OV.cta('JÁ VIU ISSO\nNA SUA CASA? 👇', K.prog(t, DUR - 1.5, 0.35));
  },
};
