// "Túnel imerso Santos–Guarujá" (~49 s), maquete EM CORTE (água transparente, corte em x = 4):
// gancho: módulo afundando até a vala → navios gigantes no canal → ponte teria que ser altíssima → TÚNEL IMERSO → 6 pedaços na DOCA SECA →
// fecha as pontas, enche a doca, o concreto BOIA (oco, cheio de ar) → rebocadores levam → vala no fundo → tanques de água, afunda 21 m →
// encosta no anterior, água da junta bombeada → o mar empurra e aperta a borracha → selado.
const WORDS = await (await fetch('words.json')).json();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const cue = (w, n = 1, end = false) => { let k = 0; for (const x of WORDS) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s; throw new Error('cue não achada: ' + w); };
const DUR = WORDS[WORDS.length - 1].e + 1.5;
const C = {};
const XC = 4, SEA = 6, BED = -3.0, TR = -3.6, MW = 1.4, MH = 0.9, ML = 2.0, LAND = 0.5;     // corte, meia-largura do canal, fundo, fundo da vala, módulo
const ZS = [-5, -3, -1, 1, 3, 5], YB = TR + MH / 2, YF = -0.32;                              // posições dos módulos, y no fundo, y boiando
const DK = { x0: -17, x1: -9.0, z0: 7, z1: 13.6, fl: -2.6 };                                // doca seca
const DOCK = [[-16, 8.6], [-14, 8.6], [-16, 11.8], [-14, 11.8], [-12, 11.8], [-12, 8.6]];     // o último (−12, 8.6) é o que viaja

export default {
  fps: 30, total: Math.ceil(DUR * 30),
  build(K, S) {
    const c = (k, w, n = 1) => (C[k] = cue(w, n));
    c('fim', 'fim,'); c('entre', 'entre'); c('navios', 'navios'); c('ponte', 'ponte'); c('alt', 'altíssima.'); c('solucao', 'solução:'); c('tunel', 'túnel', 3); c('imerso', 'imerso,');
    c('pedacos', 'pedaços,'); c('sao', 'são'); c('seis', 'seis'); c('concreto', 'concreto,'); c('doca', 'doca', 1); c('buraco', 'buraco'); c('voce', 'você', 1); c('fecha', 'fecha', 2);
    c('enche', 'enche', 1); c('agua2', 'água.', 2); c('boia', 'boia!'); c('dentro', 'dentro,', 1); c('oco', 'oco,'); c('ar', 'ar.'); c('rebocadores', 'rebocadores'); c('canal', 'canal.');
    c('fundo2', 'fundo,'); c('vala', 'vala'); c('ai', 'aí'); c('tanques', 'tanques'); c('afunda', 'afunda'); c('vinte', 'vinte'); c('encosta', 'encosta'); c('anterior', 'anterior...');
    c('junta', 'junta'); c('bombeada', 'bombeada'); c('mar3', 'mar', 4); c('empurra', 'empurra,'); c('aperta', 'aperta'); c('borracha', 'borracha,'); c('selado', 'selado.');
    const T = K.THREE, sc = S.scene, w = K.group(sc); K.sky(w, K.rng(4));
    const tex = (draw, rep) => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; draw(cv.getContext('2d'), K.rng(5)); const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    const soilT = tex((g, r) => { g.fillStyle = '#8a6a4e'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? 'rgba(110,80,58,.6)' : 'rgba(150,118,88,.45)'; g.fillRect(0, i * 52 + r() * 12, 256, 16 + r() * 14); }
      for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(${100 + r() * 50 | 0},${80 + r() * 35 | 0},${60 + r() * 30 | 0},.8)`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 4 + r() * 8, 3 + r() * 5, r() * 3, 0, 7); g.fill(); } }, [4, 1]);
    const soilM = K.mat('#ffffff', { map: soilT, roughness: 1 }), sandM = K.mat('#c9b27a', { roughness: 1 });
    // terreno em corte (tudo termina em x = XC): fundo do mar, margens de Santos (z > 0) e Guarujá (z < 0) com a doca seca
    const blk = (x0, x1, y0, y1, z0, z1, m = soilM) => K.box(w, [x1 - x0, y1 - y0, z1 - z0], m, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
    const grass = (x0, x1, z0, z1, y = LAND) => K.box(w, [x1 - x0, 0.05, z1 - z0], K.M.grass, [(x0 + x1) / 2, y + 0.025, (z0 + z1) / 2], { cast: false });
    blk(-45, XC, -5, TR, -40, 40); for (const [a, b] of [[-45, -0.95]]) { blk(a, b, TR, BED - 0.4, -SEA, SEA); blk(a, b, BED - 0.4, BED, -SEA, SEA, sandM); }   // vala aberta no meio
    const trenchFill = blk(-0.95, 0.95, TR, BED - 0.4, -SEA, SEA, soilM);   // vira vala (some)
    blk(-45, XC, TR, LAND, -40, -SEA); grass(-45, XC, -40, -SEA);
    blk(-45, DK.x0, TR, LAND, SEA, 40); blk(DK.x1, XC, TR, LAND, SEA, 40); blk(DK.x0, DK.x1, TR, LAND, DK.z1, 40);
    blk(DK.x0, DK.x1, TR, DK.fl, DK.z0, DK.z1, K.mat('#a7a29a', { roughness: 1 }));
    grass(-45, DK.x0, SEA, 40); grass(DK.x1, XC, SEA, 40); grass(DK.x0, DK.x1, DK.z1, 40);
    const gate = blk(DK.x0, DK.x1, DK.fl, LAND, SEA, DK.z0, K.mat('#8d6e52', { roughness: 1 }));   // dique da doca (sai na hora de rebocar)
    // cidadezinhas (maquete): casas pequenas e árvores nas duas margens
    const town = (z0, z1, seed) => { const r = K.rng(seed); for (let i = 0; i < 14; i++) { const x = -40 + r() * 32, z = z0 + r() * (z1 - z0); if (x > DK.x0 - 1.5 && x < DK.x1 + 1.5 && z < DK.z1 + 1.5 && z > 0) continue;
      const hg = K.group(w, [x, LAND, z]); hg.scale.setScalar(0.16); K.house(hg, [0, 0, 0], { seed: seed + i, floors: 1 + (r() * 2 | 0), color: ['#f4efe4', '#f2d7b0', '#dfe9f0', '#f6e3d3'][i % 4] }); }
      for (let i = 0; i < 12; i++) { const tg = K.group(w, [-40 + r() * 42, LAND, z0 + r() * (z1 - z0)]); tg.scale.setScalar(0.3); K.tree(tg, [0, 0, 0], 1.2); } };
    town(SEA + 1.5, 30, 3); town(-30, -SEA - 1.5, 40);
    // água do canal (transparente, corte em x = XC) e água da doca (sobe)
    const wT = tex((g, r) => { g.fillStyle = '#2a78c2'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(255,255,255,${0.12 + r() * 0.12})`; g.lineWidth = 3; g.beginPath(); const x = r() * 256, y = r() * 256; g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 5, x + 30, y); g.stroke(); } }, [10, 3]);
    const waterM = K.mat('#ffffff', { map: wT, roughness: 0.35, transparent: true, opacity: 0.5, depthWrite: false });
    const sideM = K.mat('#2f86d0', { roughness: 0.2, transparent: true, opacity: 0.26, depthWrite: false });
    K.box(w, [45 + XC, -TR, 2 * SEA], [sideM, sideM, waterM, sideM, sideM, sideM], [(-45 + XC) / 2, TR / 2, 0], { cast: false });
    const dockW = K.box(w, [DK.x1 - DK.x0, 1, DK.z1 - DK.z0], K.mat('#4aa3df', { roughness: 0.2, transparent: true, opacity: 0.3, depthWrite: false }), [(DK.x0 + DK.x1) / 2, 0, (DK.z0 + DK.z1) / 2], { cast: false });
    // água da doca em volta do módulo cortado (para ver o ar lá dentro)
    const dockCut = K.group(w); const dcM = K.mat('#4aa3df', { roughness: 0.2, transparent: true, opacity: 0.3, depthWrite: false }); const dTop = -0.05, dh = dTop - DK.fl;
    for (const [x0, x1, z0, z1] of [[DK.x0, -12.72, DK.z0, DK.z1], [-12.72, DK.x1, DK.z0, 7.58], [-12.72, DK.x1, 9.62, DK.z1]]) K.box(dockCut, [x1 - x0, dh, z1 - z0], dcM, [(x0 + x1) / 2, DK.fl + dh / 2, (z0 + z1) / 2], { cast: false });
    // módulo de concreto: oco, 2 galerias (pistas), tampas de aço nas pontas, borracha preta na ponta da frente
    const concM = K.concreteBox(w, [1, 1, 1], [0, -99, 0]).material; concM.map.repeat.set(0.8, 0.8);
    const steelM = K.mat('#c0533c', { metalness: 0.4, roughness: 0.5 }), rubM = K.mat('#1b1b1f', { roughness: 0.8 });
    const module = (pos) => { const g = K.group(w, pos); const t = 0.12, ins = MH - 2 * t;
      K.box(g, [MW, t, ML], concM, [0, MH / 2 - t / 2, 0]); K.box(g, [MW, t, ML], concM, [0, -MH / 2 + t / 2, 0]);
      K.box(g, [t, ins, ML], concM, [-MW / 2 + t / 2, 0, 0]); const near = K.box(g, [t, ins, ML], concM, [MW / 2 - t / 2, 0, 0]); K.box(g, [t, ins, ML], concM, [0, 0, 0]);
      const roads = [-1, 1].map((s) => K.box(g, [MW / 2 - 1.5 * t, 0.02, ML], K.M.road, [s * (MW / 4), -MH / 2 + t + 0.01, 0], { cast: false }));
      const caps = [-1, 1].map((s) => K.box(g, [MW - 0.02, MH - 0.02, 0.04], steelM, [0, 0, s * (ML / 2 - 0.03)]));
      const gina = K.group(g, [0, 0, -ML / 2 - 0.02]); for (const [sx, sy, px, py] of [[MW, 0.06, 0, MH / 2 - 0.05], [MW, 0.06, 0, -MH / 2 + 0.05], [0.06, MH, MW / 2 - 0.05, 0], [0.06, MH, -MW / 2 + 0.05, 0]]) K.box(gina, [sx, sy, 0.05], rubM, [px, py, 0]);
      const tanks = [-1, 1].map((s) => K.box(g, [MW / 2 - 1.6 * t, 1, ML - 0.2], K.mat('#3fa2ff', { transparent: true, opacity: 0.85, roughness: 0.2 }), [s * (MW / 4), 0, 0], { cast: false }));
      tanks.forEach((m) => (m.visible = false)); return { g, near, caps, gina, tanks }; };
    const placed = ZS.slice(0, 5).map((z) => module([0, YB, z])); const final5 = module([0, YB, ZS[5]]);   // túnel pronto (gancho/promessa)
    const dock = DOCK.slice(0, 5).map(([x, z]) => module([x, DK.fl + MH / 2, z])); const mov = module([DOCK[5][0], DK.fl + MH / 2, DOCK[5][1]]);
    // água presa na junta (sai bombeada) + gotas saindo
    const jw = K.box(w, [MW - 0.16, MH - 0.16, 1], K.mat('#3fa2ff', { transparent: true, opacity: 0.8, roughness: 0.2 }), [0, YB, 2.05], { cast: false });
    const pump = K.particles(w, 30, '#3fa2ff', 0.035); pump.im.frustumCulled = false;
    // navios porta-contêiner e rebocadores
    const ship = (s, cols) => { const g = K.group(w); const hullM = K.mat(cols[0], { roughness: 0.6 });
      K.box(g, [9 * s, 0.9 * s, 1.9 * s], hullM, [0, 0, 0]); K.box(g, [9 * s, 0.25 * s, 1.92 * s], K.mat('#b33a2f'), [0, -0.5 * s, 0]);
      const bow = K.add(g, new T.CylinderGeometry(0.95 * s, 0.95 * s, 0.9 * s, 3, 1), hullM, [4.5 * s, 0, 0]); bow.scale.set(0.9, 1, 1); bow.rotation.y = Math.PI / 2;
      const r = K.rng(cols.length); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) K.box(g, [1.0 * s, (0.4 + r() * 0.5) * s, 1.6 * s], K.mat(['#d9534f', '#2f80ed', '#f6c22c', '#2fb36a', '#f28a1c', '#e8e8e8'][(i + j * 3) % 6]), [(-3 + i * 1.15) * s, (0.45 + 0.2 + j * 0.01) * s, 0]);
      K.box(g, [0.9 * s, 1.6 * s, 1.7 * s], K.M.white, [-4.0 * s, 1.25 * s, 0]); K.box(g, [0.95 * s, 0.25 * s, 1.75 * s], K.mat('#2b3a4a'), [-4.0 * s, 1.75 * s, 0]); K.cyl(g, 0.04 * s, 1.6 * s, K.M.steel, [-4.0 * s, 2.8 * s, 0]);
      return g; };
    const ships = [ship(1.0, ['#1f4e79']), ship(0.85, ['#7a2e2e', 1])]; ships[1].rotation.y = Math.PI;
    const tug = () => { const g = K.group(w); K.box(g, [0.7, 0.25, 0.35], K.mat('#d9534f'), [0, 0, 0]); K.box(g, [0.3, 0.25, 0.28], K.M.white, [-0.05, 0.25, 0]); K.cyl(g, 0.04, 0.2, K.M.dark, [-0.05, 0.45, 0]); return g; };
    const tugs = [tug(), tug()]; const ropes = K.group(w); const ropeM = K.mat('#e8d8a0');
    const ropeSegs = [0, 1].map(() => K.rod(ropes, [0, 0, 0], [0, 1, 0], 0.015, ropeM));
    // ponte "que teria que ser altíssima" (fantasma laranja)
    const bridge = K.group(w); const bM = K.mat('#f28a1c', { transparent: true, opacity: 0.85, roughness: 0.6 });
    K.box(bridge, [0.8, 0.25, 30], bM, [-2, 8.2, 0]); for (const z of [-7.5, 7.5]) K.box(bridge, [0.6, 8.2 - BED, 0.6], bM, [-2, (8.2 + BED) / 2, z]);
    for (const s of [-1, 1]) { const r = K.box(bridge, [0.8, 0.2, 22], bM, [-2, 4.2, s * 26]); r.rotation.x = s * 0.37; }
    // setas e marcadores
    const redPush = K.group(w); [-0.25, 0.25].forEach((y) => K.arrow(redPush, [0.5, YB + y, 5.1], [0.5, YB + y, 4.3], '#e23b3b', 0.05));
    const depth = K.group(w); K.arrow(depth, [1.2, 0, 3], [1.2, YB + MH / 2 + 0.05, 3], '#2f80ed', 0.04);
    const guy = K.mascot(sc, [2.9, LAND, 6.6], 1.0); guy.root.rotation.y = 1.1;
    return { dockCut, trenchFill, gate, dockW, placed, final5, dock, mov, jw, pump, ships, tugs, ropeSegs, bridge, redPush, depth, guy };
  },
  camera(t, O, Kit) {
    const k = (t, pos, look, fov = 50) => ({ t, pos, look, fov });
    const UW = (t) => k(t, [5.0, -2.2, 5.6], [0, -3.0, 0.5], 50), UW2 = (t) => k(t, [5.4, -2.0, 4.8], [0, -3.0, 0.0], 50);
    const keys = [
      k(0, [6.0, -2.3, 4.2], [0, -2.6, 2.6], 50), k(C.fim - 0.2, [6.4, -2.1, 4.6], [0, -2.7, 2.4], 50),                       // gancho: módulo afundando
      UW(C.fim - 0.17), UW2(C.entre - 0.2),                                                                                 // promessa: túnel pronto embaixo d'água
      k(C.entre - 0.17, [16, 10, 9], [-5, 0, 2], 50), k(C.navios - 0.2, [15, 9, 8.5], [-5, 0, 2], 50),                       // Santos x Guarujá
      k(C.navios - 0.17, [9, 2.8, 8.5], [-3, 1, 0], 48), k(C.ponte - 0.2, [8.5, 2.6, 8], [-4, 1, 0], 48),                    // navio gigante
      k(C.ponte - 0.17, [17, 6, 16], [-3, 4.0, 0], 50), k(C.solucao - 0.2, [18, 6.5, 17], [-3, 4.0, 0], 50),                  // ponte altíssima
      UW(C.solucao - 0.17), UW2(C.sao - 0.2),                                                                               // túnel imerso (resultado)
      k(C.sao - 0.17, [-5.5, 7, 17], [-14, -1.5, 10], 50), k(C.voce - 0.2, [-6, 6.5, 16], [-14, -1.5, 10], 50),                // doca seca
      k(C.voce - 0.17, [-9.6, 1.2, 7.2], [-12.2, -1.9, 9.0], 48), k(C.enche - 0.2, [-9.5, 1.1, 7.1], [-12.2, -1.9, 9.0], 48), // tampas
      k(C.enche - 0.17, [-6, 5, 16.5], [-14, -1.0, 10], 50), k(C.dentro - 0.2, [-6.5, 4, 15], [-14, -0.8, 10], 50),          // enche e boia
      k(C.dentro - 0.17, [-9.7, 1.0, 6.6], [-12, -0.4, 8.7], 50), k(C.rebocadores - 0.2, [-9.8, 1.02, 6.7], [-12, -0.4, 8.7], 50), // oco por dentro
      k(C.rebocadores - 0.17, [3, 6, 14], [-8, 0, 5], 50), k(C.fundo2 - 0.2, [5, 5, 11], [-3, 0, 3.5], 50),                   // reboque
      k(C.fundo2 - 0.17, [6.0, -2.0, 5.8], [0, -3.2, 2.6], 48), k(C.ai - 0.2, [5.8, -2.0, 5.6], [0, -3.2, 2.6], 48),          // vala no fundo
      k(C.ai - 0.17, [3.6, -0.3, 4.6], [0, -0.4, 3.1], 50), k(C.afunda - 0.2, [3.5, -0.4, 4.5], [0, -0.5, 3.1], 50),          // tanques
      k(C.afunda - 0.17, [7.0, -1.0, 5.8], [0, -1.9, 2.6], 50), k(C.encosta - 0.2, [7.0, -1.5, 5.6], [0, -2.5, 2.6], 50),     // afunda 21 m
      k(C.encosta - 0.17, [2.8, -2.75, 3.4], [0, -3.15, 2.1], 46), k(C.mar3 - 0.2, [2.6, -2.8, 3.2], [0, -3.15, 2.1], 46),      // junta
      k(C.mar3 - 0.17, [4.2, -2.4, 5.2], [0, -3.15, 3.0], 48), k(C.selado - 0.2, [4.0, -2.5, 5.0], [0, -3.15, 3.0], 48),       // o mar empurra
      k(C.selado - 0.17, [10.5, 1.8, 3.6], [1.5, -0.7, 5.9], 50), k(DUR, [10.8, 2.0, 3.8], [1.5, -0.7, 5.9], 50),                    // final com o mascote
    ];
    return Kit.camAt(keys, t);
  },
  frame(t, O, K) {
    const { dockCut, trenchFill, gate, dockW, placed, final5, dock, mov, jw, pump, ships, tugs, ropeSegs, bridge, redPush, depth, guy } = O;
    const P = K.prog, E = K.ease;
    // fases
    const early = t < C.sao - 0.17;                      // gancho/promessa/navios/ponte/solução: túnel pronto (sem o 6º no gancho)
    const dockPh = t >= C.sao - 0.17 && t < C.rebocadores - 0.17;
    const seaPh = t >= C.rebocadores - 0.17;
    const shipsPh = t >= C.entre - 0.17 && t < C.solucao - 0.17;
    trenchFill.visible = false;
    placed.forEach((m, i) => (m.g.visible = !dockPh && !shipsPh && (early || i < 4)));
    final5.g.visible = early && !shipsPh && t >= C.fim - 0.17;
    // módulo que viaja: gancho (afundando no lugar 3), doca, boia, reboque, afunda, encosta, é empurrado
    const ZT = ZS[4], GAP = 0.15; let mx = 0, my = YB, mz = ZT;
    if (t < C.fim - 0.17) { my = K.lerp(-1.2, YB, E(P(t, 0, C.fim - 0.3))); mz = ZT + GAP; }
    else if (early) { my = YB; mz = ZT; }
    else if (dockPh) { const fp = E(P(t, C.boia - 0.4, 1.0)); mx = DOCK[5][0]; mz = DOCK[5][1]; my = K.lerp(DK.fl + MH / 2, YF, fp); }
    else { const a = E(P(t, C.rebocadores, 1.0)), b = E(P(t, C.levam ?? C.rebocadores + 0.6, C.fundo2 - C.rebocadores - 0.6));
      mx = K.lerp(DOCK[5][0], DOCK[5][0], a); mz = K.lerp(DOCK[5][1], 4.6, a); mx = K.lerp(mx, 0, b); mz = K.lerp(mz, ZT + GAP, b); my = YF;
      const s = E(P(t, C.afunda, C.encosta - C.afunda - 0.2)); my = K.lerp(YF, YB, s);
      const push = E(P(t, C.empurra, 1.0)); mz = K.lerp(ZT + GAP, ZT, push); }
    mov.g.visible = !shipsPh; mov.g.position.set(mx, my, mz);
    mov.near.visible = !(t >= C.dentro - 0.17 && t < C.rebocadores - 0.17) && !(t >= C.ai - 0.17 && t < C.afunda - 0.17);   // corte para ver por dentro
    mov.caps.forEach((cp) => (cp.visible = t < C.sao - 0.17 || t >= C.fecha - 0.1)); dock.forEach((d) => d.caps.forEach((cp) => (cp.visible = t >= C.fecha - 0.1)));
    mov.caps.forEach((cp, i) => { cp.position.y = t < C.fecha + 0.5 && dockPh ? (1 - E(P(t, C.fecha - 0.1 + i * 0.25, 0.4))) * 1.5 : 0; });
    mov.gina.scale.z = K.lerp(1, 0.35, E(P(t, C.aperta, 0.8)));
    // tanques de água dentro (afundar)
    const tk = E(P(t, C.tanques, 1.2)); mov.tanks.forEach((m) => { m.visible = seaPh && t < C.encosta - 0.17 && tk > 0.01; const h = 0.6 * tk; m.scale.y = Math.max(h, 1e-3); m.position.y = -MH / 2 + 0.12 + h / 2; });
    // doca: módulos aparecem (6 pedaços), enchem, boiam; dique some no reboque
    dock.forEach((d, i) => { const ap = E(P(t, C.seis + i * 0.22, 0.35)); d.g.visible = dockPh || (seaPh && t < C.fundo2 - 0.17); d.g.scale.setScalar(Math.max(ap, 1e-3));
      d.g.position.y = K.lerp(DK.fl + MH / 2, YF, E(P(t, C.boia - 0.4 + i * 0.05, 1.0))); });
    if (dockPh) { const ap = E(P(t, C.seis + 5 * 0.22, 0.35)); mov.g.scale.setScalar(Math.max(ap, 1e-3)); } else mov.g.scale.setScalar(1);
    const fl = E(P(t, C.enche - 0.1, 1.6)); const top = K.lerp(DK.fl, -0.05, fl); const cutSh = t >= C.dentro - 0.17 && t < C.rebocadores - 0.17; dockCut.visible = cutSh; dockW.visible = !cutSh && fl > 0.01 && t >= C.sao - 0.17; dockW.scale.y = Math.max(top - DK.fl, 1e-3); dockW.position.y = (top + DK.fl) / 2;
    gate.visible = t < C.rebocadores;
    // junta: água presa entre os dois (sai bombeada)
    const jOn = t >= C.encosta - 0.17 && t < C.empurra + 0.8; const pumpK = P(t, C.bombeada - 0.3, 1.4);
    jw.visible = jOn && pumpK < 0.98; const jl = Math.max(GAP * (1 - pumpK), 1e-3); jw.scale.z = jl; jw.position.z = ZT - ML / 2 + jl / 2 + 0.01;
    pump.set((i) => { if (!(t > C.bombeada - 0.3 && t < C.mar3 + 0.3)) return null; const ph = (t * 1.2 + i / 30) % 1; return [-0.2 + (i % 5) * 0.1, YB + MH / 2 + ph * 2.2, ZT - ML / 2 + 0.05 + (i % 3) * 0.03, 0.9]; });
    redPush.visible = t >= C.mar3 - 0.1 && t < C.selado - 0.17; redPush.position.z = -((t * 1.2) % 1) * 0.15;
    depth.visible = t >= C.vinte - 0.2 && t < C.encosta - 0.17;
    // navios passando (com e sem a ponte), rebocadores puxando
    ships[0].visible = ships[1].visible = shipsPh; ships[0].position.set(-30 + (t - C.entre) * 4.2, 0.25, -2.4); ships[1].position.set(4 - (t - C.entre) * 3.0 - 14, 0.2, 2.4);
    bridge.visible = t >= C.ponte - 0.2 && t < C.solucao - 0.17; bridge.scale.y = Math.max(E(P(t, C.ponte - 0.2, 0.6)), 1e-3);
    const towOn = t >= C.rebocadores - 0.17 && t < C.fundo2 - 0.17;
    tugs.forEach((g, i) => { g.visible = towOn; const dirx = mx > -11.9 ? 1 : 0; const fx = mx + (dirx ? 1.9 : 0), fz = mz - (dirx ? 0 : 1.8); g.position.set(fx + (dirx ? 0 : (i ? 0.45 : -0.45)), 0.08, fz + (dirx ? (i ? 0.4 : -0.4) : 0)); g.rotation.y = dirx ? 0 : Math.PI / 2;
      const r = ropeSegs[i]; r.visible = towOn; const A = new K.THREE.Vector3(mx + (dirx ? MW / 2 : (i ? 0.3 : -0.3)), 0.12, mz + (dirx ? (i ? 0.3 : -0.3) : -ML / 2)), B = g.position.clone().setY(0.1);
      r.position.copy(A).add(B).multiplyScalar(0.5); r.scale.set(1, A.distanceTo(B), 1); r.quaternion.setFromUnitVectors(new K.THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); });
    // mascote no cais de Santos (maquete)
    const PS = [[0, 'think'], [C.entre - 0.2, 'point'], [C.ponte - 0.2, 'scared'], [C.solucao - 0.2, 'thumb'], [C.rebocadores - 0.2, 'point'], [C.selado - 0.3, 'up']];
    let pose = 'idle'; for (const [tt, p] of PS) if (t >= tt) pose = p; guy.pose(pose, t);
    guy.root.visible = (t >= C.entre - 0.17 && t < C.navios - 0.2) || (t >= C.ponte - 0.17 && t < C.solucao - 0.2) || (t >= C.rebocadores - 0.17 && t < C.fundo2 - 0.2) || t >= C.selado - 0.17;
  },
  overlay(t, O, OV, K) {
    const w = (a, b) => (t >= a && t < b ? 1 : 0) * K.prog(t, a, 0.2);
    OV.hook('Como se constrói um *túnel* no fundo do mar?', K.prog(t, 0, 0.15) * (1 - K.prog(t, C.fim - 0.4, 0.2)), 0.17);
    OV.label([-8, 1.2, 14], 'SANTOS', w(C.entre, C.navios - 0.2), '#2fb36a'); OV.label([-8, 1.2, -14], 'GUARUJÁ', w(C.entre + 0.4, C.navios - 0.2), '#2fb36a');
    OV.label([-3, 4.5, 0], 'NAVIOS GIGANTES', w(C.navios, C.ponte - 0.2), '#e23b3b', 64);
    OV.label([-2, 9.4, 0], 'ALTÍSSIMA', w(C.alt - 0.3, C.solucao - 0.2), '#e23b3b');
    OV.label([-14, 1.5, 10], '6 PEDAÇOS', w(C.seis, C.doca - 0.4), '#2f80ed');
    OV.label([-12, 1.0, 8.6], 'BOIA!', w(C.boia, C.dentro - 0.2), '#2f80ed');
    OV.label([-12, 0.6, 8.6], 'OCO, CHEIO DE AR', w(C.oco - 0.1, C.rebocadores - 0.2), '#2f80ed', 64);
    OV.label([0, -2.5, 4.8], 'VALA', w(C.vala, C.ai - 0.2), '#e23b3b');
    OV.label([0, 0.6, 3.1], 'TANQUES DE ÁGUA', w(C.tanques, C.afunda - 0.2), '#3fa2ff', 64);
    OV.label([1.2, -0.9, 3], '21 METROS', w(C.vinte, C.encosta - 0.2), '#2f80ed');
    OV.label([0, -2.1, 2.0], 'JUNTA', w(C.junta - 0.1, C.mar3 - 0.2), '#3fa2ff');
    OV.label([0, -2.1, 3.0], 'O MAR EMPURRA', w(C.mar3, C.selado - 0.2), '#e23b3b', 64);
    OV.label([0, 0.4, 3.0], 'SELADO', w(C.selado - 0.1, DUR - 1.6), '#2fb36a');
    const nm = (txt, sub, a, b) => OV.name(txt, K.prog(t, a - 0.05, 0.35) * (1 - K.prog(t, b, 0.25)), 0.2, sub);
    nm('TÚNEL IMERSO', 'túnel feito em pedaços', C.tunel - 0.4, C.sao - 0.3); nm('DOCA SECA', 'buraco gigante na beira do mar', C.doca, C.voce - 0.3);
    OV.confetti(t, K.prog(t, DUR - 1.6, 0.3));
    OV.cta('QUAL A PRÓXIMA? 👇', K.prog(t, DUR - 1.5, 0.35));
  },
};
