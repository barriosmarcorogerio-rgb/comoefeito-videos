// "Junta de dilatação" (~39 s): calçada com risquinhos (gancho) → o culpado é o sol → calçada inteira, placa só de concreto →
// sol esquenta, concreto cresce; à noite esfria e encolhe → cresce, encolhe… RACHA onde quiser → cortar em quadros (JUNTA DE DILATAÇÃO) →
// material borrachudo dentro da fresta → cada quadro cresce e aperta a borracha, nenhum racha → os risquinhos são onde a calçada respira.
const WORDS = await (await fetch('words.json')).json();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const cue = (w, n = 1, end = false) => { let k = 0; for (const x of WORDS) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s; throw new Error('cue não achada: ' + w); };
const DUR = WORDS[WORDS.length - 1].e + 1.5;
const C = {};
// calçada: 7 m ao longo de x, 1,5 m de largura (z 0..1,5), 10 cm de espessura; 5 quadros com fresta de 4 cm
const L = 7, Wd = 1.5, H = 0.1, ZC = Wd / 2, GAP = 0.04, N = 5, PL = (L - (N - 1) * GAP) / N, EXP = 0.022;
const PX = [...Array(N)].map((_, k) => -L / 2 + PL / 2 + k * (PL + GAP));          // centro de cada quadro
const JX = [...Array(N - 1)].map((_, k) => -L / 2 + (k + 1) * PL + k * GAP + GAP / 2); // centro de cada junta
const CX1 = 0.75, CX2 = -2.15;                                                          // onde as trincas aparecem

export default {
  fps: 30, total: Math.ceil(DUR * 30),
  build(K, S) {
    const c = (k, w, n = 1) => (C[k] = cue(w, n));
    c('culpado', 'culpado'); c('voce', 'você'); c('faz', 'faz'); c('placa', 'placa'); c('concreto1', 'concreto', 1); c('ai', 'aí'); c('sol2', 'sol', 2); c('esquenta', 'esquenta');
    c('o2', 'concreto', 2); c('cresce1', 'cresce', 1); c('noite', 'noite'); c('encolhe1', 'encolhe', 1); c('cresce2', 'cresce', 2); c('encolhe2', 'encolhe', 2); c('cresce3', 'cresce', 3);
    c('racha1', 'racha', 1); c('onde', 'onde'); c('solucao', 'solução'); c('cortar', 'cortar'); c('quadros', 'quadros'); c('essa', 'essa'); c('junta', 'junta');
    c('fresta', 'fresta'); c('mexer', 'mexer'); c('dentro', 'dentro'); c('borrachudo', 'borrachudo'); c('aperta1', 'aperta', 1); c('agora', 'agora'); c('cresce4', 'cresce', 4);
    c('aperta2', 'aperta', 2); c('nenhum', 'nenhum'); c('esses', 'esses', 2); c('respira', 'respira');
    const Th = K.THREE, sc = S.scene;
    K.neighborhood(sc, { road: false, dirt: false, site: { x0: -4.4, x1: 4.4, z0: -2.6, z1: 1.9 } });
    const g = K.group(sc);
    K.house(g, [0.4, 0, -5.9], { seed: 4, color: '#f6e7c8' });
    // rua com meio-fio na frente da calçada
    K.box(g, [40, 0.16, 0.14], K.mat('#cfcac0'), [0, 0.08, Wd + 0.1], { cast: false });
    const rd = K.add(g, new Th.PlaneGeometry(40, 6), K.M.road, [0, 0.01, Wd + 3.17], { cast: false }); rd.rotation.x = -Math.PI / 2;
    for (let x = -18; x < 18; x += 4) { const st = K.add(g, new Th.PlaneGeometry(1.8, 0.16), K.M.white, [x, 0.02, Wd + 3.17], { cast: false }); st.rotation.x = -Math.PI / 2; }
    // base de brita/terra embaixo da calçada (aparece só como borda)
    K.box(g, [L + 0.3, 0.02, Wd + 0.06], K.mat('#8d7a63', { roughness: 1 }), [0, 0.01, ZC], { cast: false });
    // placa inteira (grupo no centro: escala x = concretagem × dilatação)
    const slab = K.group(g, [0, 0, 0]);
    K.concreteBox(slab, [L, H, Wd], [0, H / 2 + 0.02, ZC]);
    // trincas (no topo da placa, zigue-zague ao longo de z)
    const crk = (x0, seed) => { const r = K.rng(seed), pts = []; for (let i = 0; i <= 9; i++) pts.push([x0 + (i > 0 && i < 9 ? (r() - 0.5) * 0.16 : 0), H + 0.023, 0.02 + (Wd - 0.04) * i / 9]); return K.crack(slab, pts, { r: 0.017, color: '#1e1a17' }); };
    const cr1 = crk(CX1, 4), cr2 = crk(CX2, 7);
    // fôrma de madeira em volta da concretagem
    const wood = K.mat('#b07a45', { roughness: 0.8 });
    const form = K.group(g);
    for (const z of [-0.025, Wd + 0.025]) K.box(form, [L + 0.1, 0.16, 0.03], wood, [0, 0.1, z]);
    for (const x of [-L / 2 - 0.035, L / 2 + 0.035]) K.box(form, [0.03, 0.16, Wd + 0.08], wood, [x, 0.1, ZC]);
    for (let x = -3.2; x <= 3.21; x += 0.8) for (const z of [-0.08, Wd + 0.08]) K.box(form, [0.04, 0.22, 0.04], wood, [x, 0.11, z]);
    // quadros cortados + junta borrachuda (mastique preto)
    const pieces = PX.map((x) => { const p = K.group(g, [x, 0, 0]); K.concreteBox(p, [PL, H, Wd], [0, H / 2 + 0.02, ZC]); return p; });
    const rub = K.mat('#26272b', { roughness: 0.55 });
    const strips = JX.map((x) => K.box(g, [GAP - 0.004, H - 0.012, Wd - 0.004], rub, [x, (H - 0.012) / 2 + 0.024, ZC], { cast: false }));
    // sulco da serra (linha escura que cresce em z) e o disco da serra
    const grooves = JX.map((x) => K.box(slab, [GAP, 0.004, Wd], K.mat('#2b2622', { roughness: 1 }), [x, H + 0.021, ZC], { cast: false }));
    const saw = K.group(g); { const d = K.cyl(saw, 0.22, 0.012, K.mat('#c9ccd2', { metalness: 0.8, roughness: 0.3 }), [0, 0, 0], { seg: 32 }); d.rotation.x = 0; d.rotation.z = Math.PI / 2;
      const gd = K.box(saw, [0.05, 0.16, 0.3], K.mat('#e8752a', { roughness: 0.5 }), [0, 0.12, -0.04]); K.box(saw, [0.06, 0.06, 0.6], K.mat('#30333a'), [0, 0.2, -0.3]); }
    // calor (bolinhas laranja subindo) e frio (bolinhas azuis claras descendo)
    const heat = K.particles(g, 70, '#ff8a2b', 0.035); heat.im.frustumCulled = false;
    const cold = K.particles(g, 70, '#9fd8ff', 0.03); cold.im.frustumCulled = false;
    // setas nas pontas (vermelho = cresce empurrando; azul = encolhe) e verdes nas juntas (aperta sem rachar)
    const mkA = (col, inward) => { const a = K.group(g); const s = inward ? -1 : 1; K.arrow(a, [0.05 * s, 0, 0], [0.55 * s, 0, 0], col, 0.03); return a; };
    const redR = mkA('#e23b3b', false), redL = mkA('#e23b3b', false); redL.rotation.y = Math.PI;
    const bluR = K.group(g), bluL = K.group(g); K.arrow(bluR, [0.6, 0, 0], [0.08, 0, 0], '#3fa2ff', 0.03); K.arrow(bluL, [0.6, 0, 0], [0.08, 0, 0], '#3fa2ff', 0.03); bluL.rotation.y = Math.PI;
    const grn = JX.map((x) => { const a = K.group(g, [x, 0.26, ZC]); K.arrow(a, [-0.42, 0, 0], [-0.07, 0, 0], '#2fb36a', 0.022); K.arrow(a, [0.42, 0, 0], [0.07, 0, 0], '#2fb36a', 0.022); return a; });
    const guy = K.mascot(sc, [1.6, 0, -1.0], 1.0); guy.root.rotation.y = 0.45;
    return { slab, cr1, cr2, form, pieces, strips, grooves, saw, heat, cold, redR, redL, bluR, bluL, grn, guy };
  },
  camera(t, O, Kit) {
    const k = (t, pos, look, fov = 50) => ({ t, pos, look, fov });
    const keys = [
      k(0, [1.25, 1.55, 2.5], [0.0, 0.05, 0.75], 50), k(C.culpado - 0.4, [1.0, 1.25, 2.1], [0.0, 0.05, 0.75], 50),                 // gancho: risquinhos em close
      k(C.culpado - 0.37, [4.6, 0.75, 3.4], [1.3, 1.7, -1.2], 55), k(C.voce - 0.2, [4.3, 0.8, 3.1], [1.3, 1.8, -1.2], 55),      // sol (mascote aponta pra cima)
      k(C.voce - 0.17, [5.6, 2.3, 3.4], [-0.6, 0, 0.5], 48), k(C.ai - 0.2, [5.2, 2.0, 3.0], [-0.8, 0, 0.5], 48),               // concretagem ao longo da calçada
      k(C.ai - 0.17, [2.4, 0.85, 2.6], [0.4, 0.12, 0.6], 50), k(C.o2 - 0.2, [2.1, 0.8, 2.3], [0.3, 0.12, 0.6], 50),             // sol esquenta (bolinhas laranja)
      k(C.o2 - 0.17, [5.4, 0.9, 2.5], [3.3, 0.12, 0.7], 46), k(C.noite - 0.2, [5.2, 0.85, 2.3], [3.3, 0.12, 0.7], 46),          // ponta: cresce
      k(C.noite - 0.17, [5.3, 1.3, -0.5], [3.3, 0.1, 0.8], 46), k(C.cresce2 - 0.2, [5.1, 1.2, -0.3], [3.3, 0.1, 0.8], 46),      // ponta: noite, encolhe
      k(C.cresce2 - 0.17, [5.6, 2.4, 3.6], [-0.6, 0, 0.4], 48), k(C.racha1 - 0.2, [5.3, 2.2, 3.3], [-0.6, 0, 0.4], 48),          // cresce, encolhe (inteira)
      k(C.racha1 - 0.17, [1.75, 1.05, 2.3], [CX1, 0.05, 0.8], 48), k(C.onde - 0.2, [1.55, 0.95, 2.1], [CX1, 0.05, 0.8], 48),     // RACHA
      k(C.onde - 0.17, [-1.2, 1.1, 2.4], [CX2, 0.05, 0.8], 48), k(C.solucao - 0.2, [-1.35, 1.0, 2.2], [CX2, 0.05, 0.8], 48),     // onde quiser
      k(C.solucao - 0.17, [3.2, 1.2, 3.0], [1.4, 0.75, -0.6], 50), k(C.cortar - 0.2, [3.0, 1.15, 2.8], [1.4, 0.75, -0.6], 50),   // mascote pensa
      k(C.cortar - 0.17, [3.4, 1.6, 3.2], [0.2, 0.05, 0.5], 50), k(C.essa - 0.2, [3.2, 1.5, 3.0], [0.2, 0.05, 0.5], 50),          // serra corta em quadros
      k(C.essa - 0.17, [JX[2] + 0.35, 0.8, 1.75], [JX[2], 0.08, 0.75], 44), k(C.fresta - 0.2, [JX[2] + 0.28, 0.72, 1.6], [JX[2], 0.08, 0.75], 44),  // JUNTA de perto
      k(C.fresta - 0.17, [JX[2] + 0.55, 0.32, 2.2], [JX[2], 0.08, 0.75], 44), k(C.dentro - 0.2, [JX[2] + 0.5, 0.3, 2.0], [JX[2], 0.08, 0.75], 44),  // fresta, de lado
      k(C.dentro - 0.17, [JX[2] + 0.5, 0.65, 1.8], [JX[2], 0.08, 0.6], 44), k(C.agora - 0.2, [JX[2] + 0.42, 0.6, 1.65], [JX[2], 0.08, 0.6], 44),    // borracha entra
      k(C.agora - 0.17, [5.6, 2.3, 3.4], [-0.6, 0, 0.5], 48), k(C.aperta2 - 0.2, [5.3, 2.1, 3.2], [-0.6, 0, 0.5], 48),         // cada quadro cresce
      k(C.aperta2 - 0.17, [JX[2] + 0.6, 0.45, 1.9], [JX[2], 0.1, 0.75], 44), k(C.esses - 0.2, [JX[2] + 0.5, 0.42, 1.75], [JX[2], 0.1, 0.75], 44),   // aperta a borracha
      k(C.esses - 0.17, [3.6, 1.4, 3.6], [1.45, 0.75, -0.7], 52), k(DUR, [3.3, 1.3, 3.2], [1.45, 0.75, -0.7], 52),                // final com mascote
    ];
    return Kit.camAt(keys, t);
  },
  frame(t, O, K) {
    const { slab, cr1, cr2, form, pieces, strips, grooves, saw, heat, cold, redR, redL, bluR, bluL, grn, guy } = O;
    // fases: final (gancho) → placa inteira (concretagem…corte) → quadros
    const build = t >= C.voce - 0.17 && t < C.quadros + 0.35, cut = !build;
    slab.visible = build; pieces.forEach((p) => (p.visible = cut));
    // concretagem: a placa cresce da esquerda para a direita; fôrma fica até o sol
    const pour = K.ease(K.prog(t, C.faz - 0.1, C.concreto1 + 0.3 - C.faz));
    form.visible = t >= C.voce - 0.17 && t < C.ai - 0.17;
    // dilatação da placa inteira: +1 cresce, −1 encolhe
    const seq = [[C.cresce1, 1], [C.noite, -1], [C.cresce2, 1], [C.encolhe2, -1], [C.cresce3, 1]];
    let e = 0, prev = 0; for (const [tt, v] of seq) { if (t >= tt) { e = prev + (v - prev) * K.ease(K.prog(t, tt, 0.5)); prev = v; } }
    if (t >= C.racha1) e = 1 - K.ease(K.prog(t, C.racha1, 0.6)) * 0.6;
    const sx = Math.max(pour, 1e-3) * (1 + EXP * e); slab.scale.x = sx; slab.position.x = -L / 2 * (1 - pour) * (1 + EXP * e);
    const hot = Math.max(K.glow(t, C.sol2, C.noite), K.glow(t, C.cresce2, C.encolhe2), K.glow(t, C.cresce3, C.racha1 + 0.4));
    const night = Math.max(K.glow(t, C.noite, C.cresce2), K.glow(t, C.encolhe2, C.cresce3));
    if (night > hot) K.highlight(slab, night * 0.9, '#3f8fe0'); else K.highlight(slab, hot * 0.9, '#ff7a1f');
    // trincas
    cr1.set(K.ease(K.prog(t, C.racha1 - 0.05, 0.5))); cr2.set(K.ease(K.prog(t, C.onde, 0.5)));
    // serra: passa por cada junta (ao longo de z), deixando o sulco
    const sp0 = C.cortar - 0.05, sd = (C.quadros + 0.3 - sp0) / JX.length;
    let sawOn = false;
    grooves.forEach((gr, i) => { const p = K.prog(t, sp0 + i * sd, sd * 0.9); gr.visible = p > 0 && build; gr.scale.z = Math.max(p, 1e-3); gr.position.z = ZC - Wd / 2 * (1 - p);
      if (p > 0 && p < 1) { sawOn = true; saw.position.set(JX[i], 0.31, p * Wd); } });
    saw.visible = sawOn && build;
    // quadros: tremidinha no "se mexer"; crescem no "cada quadro cresce"; a borracha aperta
    const wig = K.glow(t, C.fresta, C.dentro) * Math.sin((t - C.fresta) * 7) * 0.5;
    const grow = K.ease(K.prog(t, C.cresce4 - 0.3, 0.9)) * (1 - K.ease(K.prog(t, C.esses - 0.2, 0.6)) * 0.5);
    const ep = t < C.voce - 0.17 ? 0 : wig + grow;
    pieces.forEach((p) => (p.scale.x = 1 + EXP * ep));
    const drop = K.ease(K.prog(t, C.dentro - 0.1, 0.7));
    const gap = GAP - PL * EXP * ep;
    strips.forEach((s, i) => { s.visible = cut && (t < C.voce - 0.17 || drop > 0); const y0 = (H - 0.012) / 2 + 0.024; s.position.y = t < C.voce ? y0 : y0 + (1 - drop) * 0.45; s.scale.x = Math.max(gap - 0.004, 0.003) / (GAP - 0.004); });
    strips.forEach((s) => K.highlight(s, 0.8 * K.glow(t, C.borrachudo - 0.2, C.agora - 0.2)));
    // calor e frio
    const heatOn = (t >= C.sol2 - 0.1 && t < C.noite) || (t >= C.cresce2 && t < C.encolhe2) || (t >= C.cresce3 && t < C.racha1) || (t >= C.agora - 0.17 && t < C.esses - 0.17);
    heat.set((i) => { if (!heatOn) return null; const ph = (t * 0.55 + i * 0.618) % 1; return [-3.3 + ((i * 0.737) % 1) * 6.6, 0.14 + ph * 0.9, 0.1 + ((i * 0.291) % 1) * 1.3, 1 - ph * 0.6]; });
    const coldOn = (t >= C.noite && t < C.cresce2) || (t >= C.encolhe2 && t < C.cresce3);
    cold.set((i) => { if (!coldOn) return null; const ph = (t * 0.45 + i * 0.618) % 1; return [-3.3 + ((i * 0.737) % 1) * 6.6, 1.0 - ph * 0.85, 0.1 + ((i * 0.291) % 1) * 1.3, 0.5 + ph * 0.5]; });
    // setas nas pontas
    const endX = L / 2 * sx;
    redR.position.set(slab.position.x + endX + 0.02, 0.12, ZC); redL.position.set(slab.position.x - endX - 0.02, 0.12, ZC);
    bluR.position.copy(redR.position); bluL.position.copy(redL.position);
    const grw = build && pour >= 1 && e > 0.05 && t < C.racha1 && !(t >= C.noite && t < C.cresce2), shr = build && e < -0.05 && t < C.racha1;
    redR.visible = redL.visible = grw && (t >= C.cresce1 - 0.05); bluR.visible = bluL.visible = shr;
    grn.forEach((a) => (a.visible = t >= C.aperta2 - 0.17 && t < C.esses - 0.17));
    // mascote (só nos planos dele)
    const PS = [[0, 'idle'], [C.culpado - 0.37, 'pointUp'], [C.racha1 - 0.2, 'scared'], [C.solucao - 0.2, 'think'], [C.cortar - 0.3, 'point'], [C.esses - 0.2, 'up']];
    let pose = 'idle'; for (const [tt, p] of PS) if (t >= tt) pose = p; guy.pose(pose, t);
    guy.root.visible = (t >= C.culpado - 0.37 && t < C.voce - 0.17) || (t >= C.solucao - 0.17 && t < C.cortar - 0.17) || t >= C.esses - 0.17;
  },
  overlay(t, O, OV, K) {
    const w = (a, b) => (t >= a && t < b ? 1 : 0) * K.prog(t, a, 0.2);
    OV.hook('Por que a calçada tem esses *RISQUINHOS*?', K.prog(t, 0, 0.15) * (1 - K.prog(t, C.culpado - 0.45, 0.2)), 0.17);
    OV.label([0, 0.4, ZC], 'PLACA INTEIRA', w(C.placa, C.ai - 0.2), '#8a8f99');
    OV.label([0.3, 0.6, ZC], 'SOL QUENTE', w(C.esquenta, C.o2 - 0.2), '#ff7a1f');
    OV.label([3.4, 0.55, ZC], 'CRESCE', w(C.cresce1, C.noite - 0.2), '#e23b3b');
    OV.label([3.4, 0.55, ZC], 'ENCOLHE', w(C.encolhe1 - 0.2, C.cresce2 - 0.2), '#3fa2ff');
    OV.label([CX1, 0.45, ZC], 'RACHOU', w(C.racha1 + 0.1, C.onde - 0.2), '#e23b3b');
    OV.label([CX2, 0.45, ZC], 'ONDE QUISER', w(C.onde + 0.1, C.solucao - 0.2), '#e23b3b');
    OV.label([JX[2], 0.3, ZC], 'FRESTA', w(C.fresta, C.dentro - 0.2), '#2fb36a');
    OV.label([JX[2], 0.32, ZC], 'APERTA E SOLTA', w(C.aperta1 - 0.1, C.agora - 0.2), '#26272b', 66);
    OV.label([JX[2], 0.5, ZC], 'SEM RACHAR', w(C.nenhum - 0.2, C.esses - 0.2), '#2fb36a');
    const nm = (txt, sub, a, b) => OV.name(txt, K.prog(t, a - 0.05, 0.35) * (1 - K.prog(t, b, 0.25)), 0.2, sub);
    nm('JUNTA DE DILATAÇÃO', 'fresta que deixa mexer', C.junta, C.fresta + 0.9);
    OV.confetti(t, K.prog(t, DUR - 1.6, 0.3));
    OV.cta('QUAL A PRÓXIMA? 👇', K.prog(t, DUR - 1.5, 0.35));
  },
};
