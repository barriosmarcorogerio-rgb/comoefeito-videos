// "Telhado colonial" (~40 s): telhado com chuva (gancho) → telhado reto empoça e pinga → inclina ~30% → tesouras → caibros e ripas →
// telhas como escamas → cumeeira → beiral joga a chuva longe da parede.
const WORDS = await (await fetch('words.json')).json();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const cue = (w, n = 1, end = false) => { let k = 0; for (const x of WORDS) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s; throw new Error('cue não achada: ' + w); };
const DUR = WORDS[WORDS.length - 1].e + 1.5;

const C = {};
const H = 2.4, HW = 1.6, DZ = 2.0, SL = 0.3, RISE = 0.51, XB = 2.15;      // pé-direito, meia-largura, meia-profundidade, inclinação, altura da cumeeira, ponta do beiral
const A = Math.atan(SL);
const yRaf = (x) => H + RISE - SL * Math.abs(x);                          // linha das pernas da tesoura
const yTile = (x) => yRaf(x) + 0.24;                                      // superfície das telhas

export default {
  fps: 30, total: Math.ceil(DUR * 30),
  build(K, S) {
    const c = (k, w, n = 1) => (C[k] = cue(w, n));
    c('chuva1', 'chuva', 1); c('parede1', 'parede', 1); c('telhado2', 'telhado', 2); c('reto', 'reto'); c('empoca', 'empoça'); c('pinga', 'pinga'); c('inclina', 'inclina'); c('trinta', 'trinta');
    c('escorre', 'escorre'); c('so', 'só'); c('tesoura', 'tesoura'); c('triangulo', 'triângulo'); c('caibros', 'caibros'); c('ripas', 'ripas'); c('grade', 'grade'); c('ai', 'aí');
    c('entram', 'entram'); c('escamas', 'escamas'); c('topo', 'topo'); c('fecha', 'fecha'); c('cumeeira', 'cumeeira'); c('ultima2', 'última', 2); c('beiral', 'beiral');
    c('ponta', 'ponta'); c('joga', 'joga'); c('chuva2', 'chuva', 2); c('seca', 'seca');
    const T = K.THREE, sc = S.scene;
    K.neighborhood(sc, { roadZ: 13, site: { x0: -3.4, x1: 3.6, z0: -3, z1: 3.4 } });
    const g = K.group(sc);
    // casa em corte (sem a parede da frente): paredes, piso, janela no fundo
    const wallM = K.mat('#f1ece0'), extM = K.mat('#e9b98f');
    const rw = K.box(g, [0.16, H, 2 * DZ], extM, [HW, H / 2, 0]); K.box(g, [0.16, H, 2 * DZ], extM, [-HW, H / 2, 0]); K.box(g, [2 * HW + 0.16, H, 0.16], wallM, [0, H / 2, -DZ]);
    K.concreteBox(g, [2 * HW, 0.06, 2 * DZ], [0, 0.03, 0]);
    const win = K.group(g, [0.6, 1.5, -DZ + 0.09]); for (const [w, h, x, y] of [[0.9, 0.05, 0, 0.35], [0.9, 0.05, 0, -0.35], [0.05, 0.75, -0.45, 0], [0.05, 0.75, 0.45, 0]]) K.box(win, [w, h, 0.05], K.M.white, [x, y, 0]);
    K.box(win, [0.86, 0.66, 0.01], K.mat('#9fd3f0', { emissive: '#bfe6ff', emissiveIntensity: 0.25 }), [0, 0, -0.01], { cast: false });
    // telhado reto (laje) com poça, e os dois planos que inclinam
    const flat = K.concreteBox(g, [2 * HW + 0.4, 0.1, 2 * DZ + 0.4], [0, H + 0.05, 0]);
    const puddle = K.add(g, new T.CylinderGeometry(1, 1, 0.02, 40), K.mat('#4aa3df', { roughness: 0.1, transparent: true, opacity: 0.85 }), [-0.2, H + 0.11, 0.4], { cast: false });
    const planes = [-1, 1].map((sd) => { const p = K.group(g, [0, H + 0.1, 0]); const b = K.box(p, [HW + 0.2, 0.08, 2 * DZ + 0.4], K.mat('#b9b6ae'), [sd * (HW + 0.2) / 2, 0, 0]); return { p, sd }; });
    // tesouras (madeira): linha, pernas, pendural e escoras
    const wood = K.M.wood, woodD = K.M.woodDark;
    const trusses = [-1.9, 0, 1.9].map((z) => { const tg = K.group(g, [0, 0, z]);
      K.rod(tg, [-HW - 0.05, H + 0.04, 0], [HW + 0.05, H + 0.04, 0], 0.05, wood); K.rod(tg, [-HW - 0.05, H + 0.04, 0], [0, H + RISE, 0], 0.05, wood); K.rod(tg, [HW + 0.05, H + 0.04, 0], [0, H + RISE, 0], 0.05, wood);
      K.rod(tg, [0, H + 0.04, 0], [0, H + RISE, 0], 0.045, woodD); K.rod(tg, [0, H + 0.06, 0], [-0.8, yRaf(0.8) - 0.02, 0], 0.035, woodD); K.rod(tg, [0, H + 0.06, 0], [0.8, yRaf(0.8) - 0.02, 0], 0.035, woodD); return tg; });
    // caibros (descem a água) e ripas (deitadas, onde a telha se prende)
    const caibros = K.group(g), ripas = K.group(g);
    for (let z = -2.1; z <= 2.11; z += 0.5) for (const sd of [-1, 1]) K.rod(caibros, [0, yRaf(0) + 0.1, z], [sd * XB, yRaf(XB) + 0.1, z], 0.035, woodD);
    for (let x = 0.1; x <= XB; x += 0.28) for (const sd of [-1, 1]) K.rod(ripas, [sd * x, yRaf(x) + 0.16, -2.2], [sd * x, yRaf(x) + 0.16, 2.2], 0.02, wood);
    // telhas coloniais: capa (∩) e canal (∪), meia-cana, em fileiras do beiral até a cumeeira
    const tileGeo = (up) => { const geo = new T.CylinderGeometry(0.095, 0.08, 0.42, 14, 1, true, -Math.PI / 2, Math.PI); geo.rotateX(-Math.PI / 2); if (!up) geo.rotateX(Math.PI); geo.rotateY(Math.PI / 2); return geo; };
    const tileM = K.mat('#c8643a', { roughness: 0.7, side: T.DoubleSide }), tileM2 = K.mat('#b5532f', { roughness: 0.75, side: T.DoubleSide });
    const rows = []; const step = 0.34 * Math.cos(A);
    for (const sd of [-1, 1]) for (let x = XB - 0.17; x > 0.05; x -= step) rows.push({ sd, x });
    const zs = []; for (let z = -2.1; z <= 2.11; z += 0.19) zs.push(z);
    const capa = new T.InstancedMesh(tileGeo(true), tileM, rows.length * zs.length), canal = new T.InstancedMesh(tileGeo(false), tileM2, rows.length * zs.length);
    for (const im of [capa, canal]) { im.castShadow = im.receiveShadow = true; im.frustumCulled = false; g.add(im); }
    // cumeeira: telhas maiores ao longo do topo
    const cumM = K.mat('#c25b33', { roughness: 0.7, side: T.DoubleSide }); const cum = K.group(g);
    { const geo = new T.CylinderGeometry(0.17, 0.15, 0.44, 16, 1, true, -Math.PI / 2, Math.PI); geo.rotateX(-Math.PI / 2); for (let z = -2.05; z <= 2.06; z += 0.38) K.add(cum, geo, cumM, [0, yTile(0) + 0.06, z]); }
    // água: chuva, gotas que escorrem, pingos dentro de casa
    const P = (n, col, s) => { const p = K.particles(g, n, col, s); p.im.frustumCulled = false; return p; };
    const rain = P(220, '#7cc4ff', 0.028), drip = P(12, '#3fa2ff', 0.04);
    const guy = K.mascot(sc, [0.55, 0.06, 1.0], 0.95); guy.root.rotation.y = -0.35;
    return { rw, flat, puddle, planes, trusses, caibros, ripas, rows, zs, capa, canal, cum, rain, drip, guy };
  },
  camera(t, O, Kit) {
    const k = (t, pos, look, fov = 50) => ({ t, pos, look, fov });
    const W = (t) => k(t, [3.0, 2.6, 8.2], [0.2, 1.9, 0], 50), W2 = (t) => k(t, [2.6, 2.7, 7.6], [0.2, 1.95, 0], 50);
    const keys = [
      k(0, [2.6, 1.7, 4.6], [1.2, 2.5, 0.6], 52), k(C.parede1 - 0.6, [3.0, 1.8, 5.0], [1.4, 2.4, 0.6], 52),                    // gancho: chuva escorrendo no telhado
      k(C.parede1 - 0.57, [4.4, 2.0, 4.8], [1.9, 2.2, 0.6], 50), k(C.telhado2 - 0.2, [4.2, 2.0, 4.5], [1.9, 2.2, 0.6], 50),    // beiral (promessa)
      W(C.telhado2 - 0.17), k(C.pinga - 0.2, [2.6, 3.2, 7.4], [0, 2.2, 0], 50),
      k(C.pinga - 0.17, [1.4, 1.6, 4.9], [0.1, 1.3, 0.5], 50), k(C.inclina - 0.2, [1.3, 1.6, 4.6], [0.1, 1.3, 0.5], 50),        // pinga dentro
      W(C.inclina - 0.17), W2(C.so - 0.2),
      k(C.so - 0.17, [1.4, 2.4, 6.0], [0, 2.55, 1.6], 50), k(C.caibros - 0.2, [1.2, 2.5, 5.6], [0, 2.6, 1.6], 50),               // tesoura
      k(C.caibros - 0.17, [2.6, 4.6, 5.6], [0.6, 2.7, 0.4], 50), k(C.ai - 0.2, [2.4, 4.4, 5.2], [0.6, 2.7, 0.4], 50),            // caibros e ripas
      W(C.ai - 0.17), W2(C.topo - 0.2),
      k(C.topo - 0.17, [1.2, 4.0, 4.2], [0, 3.0, 0.8], 50), k(C.ultima2 - 0.2, [1.0, 4.0, 3.9], [0, 3.0, 0.8], 50),              // cumeeira
      k(C.ultima2 - 0.17, [4.4, 2.0, 4.8], [1.9, 2.2, 0.6], 50), k(C.joga - 0.2, [4.2, 2.0, 4.5], [1.9, 2.2, 0.6], 50),          // beiral
      W(C.joga - 0.17), W2(DUR),
    ];
    return Kit.camAt(keys, t);
  },
  frame(t, O, K) {
    const { flat, puddle, planes, trusses, caibros, ripas, rows, zs, capa, canal, cum, rain, drip, guy } = O;
    const full = t < C.telhado2 - 0.17;                       // gancho e promessa: telhado pronto
    const flatOn = !full && t < C.inclina + 0.6, planeOn = !full && t >= C.inclina && t < C.tesoura - 0.3;
    flat.visible = flatOn && t < C.inclina; puddle.visible = flat.visible; const pr = K.ease(K.prog(t, C.reto, 1.0)); puddle.scale.set(0.2 + pr * 0.9, 1, 0.2 + pr * 0.7);
    const ip = K.ease(K.prog(t, C.inclina, 0.7)); planes.forEach(({ p, sd }) => { p.visible = planeOn; p.position.y = H + 0.1 + ip * RISE; p.rotation.z = -sd * A * ip; });
    // estrutura: tesouras caem no lugar, depois caibros e ripas, depois telhas
    const tp = (i) => K.easeOut(K.prog(t, C.tesoura - 0.3 + i * 0.15, 0.5)); trusses.forEach((tr, i) => { tr.visible = full || t >= C.tesoura - 0.3; tr.position.y = full ? 0 : (1 - tp(i)) * 2.5; });
    trusses.forEach((tr) => K.highlight(tr, 0.45 * K.glow(t, C.tesoura, C.peso ?? C.caibros - 0.3)));
    const cp = K.easeOut(K.prog(t, C.caibros - 0.2, 0.5)), rp = K.easeOut(K.prog(t, C.ripas - 0.15, 0.5));
    caibros.visible = full || cp > 0; caibros.position.y = full ? 0 : (1 - cp) * 1.5; ripas.visible = full || rp > 0; ripas.position.y = full ? 0 : (1 - rp) * 1.5;
    K.highlight(caibros, 0.4 * K.glow(t, C.caibros, C.ai - 0.2)); K.highlight(ripas, 0.4 * K.glow(t, C.ripas, C.ai - 0.2));
    // telhas: fileira por fileira, do beiral para cima; as do beiral (além da parede) só no fim
    const dm = new K.THREE.Object3D(); let n = 0; const tEnd = C.escamas + 0.6, nr = rows.length / 2;
    rows.forEach((r, ri) => { const idx = ri % nr; const beiral = r.x > HW + 0.02; const t0 = beiral ? C.beiral - 0.1 + (r.x - HW) * 0.6 : C.entram - 0.2 + idx * (tEnd - C.entram) / nr;
      const s = full ? 1 : K.backOut(K.prog(t, t0, 0.3)); const on = full || t >= t0;
      zs.forEach((z, zi) => { for (const [im, dy, dz] of [[canal, 0, 0], [capa, 0.05, 0.095]]) { dm.position.set(r.sd * r.x, yTile(r.x) + dy - (on ? 0 : 0) + (1 - Math.min(s, 1)) * 0.4, z + dz); dm.rotation.set(0, 0, -r.sd * A); dm.scale.setScalar(on ? Math.max(s, 1e-3) : 1e-4); dm.updateMatrix(); im.setMatrixAt(n, dm.matrix); } n++; }); });
    capa.instanceMatrix.needsUpdate = canal.instanceMatrix.needsUpdate = true;
    const cmp = K.easeOut(K.prog(t, C.cumeeira - 0.2, 0.5)); cum.visible = full || cmp > 0; cum.position.y = full ? 0 : (1 - cmp) * 1.2; K.highlight(cum, 0.45 * K.glow(t, C.cumeeira, C.ultima2 - 0.2));
    // chuva: cai, escorre pelo telhado e sai na ponta (beiral) — sem beiral, desce colada na parede
    const roofOn = full || t >= C.escamas; const beiralOn = full || t >= C.beiral; const xe = beiralOn ? XB + 0.05 : HW + 0.1;
    const raining = full || (t >= C.telhado2 - 0.17 && t < C.so - 0.17) || t >= C.ultima2 - 0.17;
    rain.set((i) => { if (!raining) return null; const ph = (t * 0.55 + i * 0.0457) % 1; const sd = i % 2 ? 1 : -1; const x0 = sd * (0.15 + ((i * 37) % 220) / 220 * 1.8), z = -2.0 + ((i * 71) % 220) / 220 * 4.0;
      let ys; if (flatOn && t < C.inclina) ys = () => H + 0.12; else if (planeOn) ys = (x) => H + 0.14 + RISE * ip - SL * ip * Math.abs(x); else ys = (x) => yTile(x) + 0.1;
      const y0 = 6.5; if (ph < 0.45) { const q = ph / 0.45; const y = y0 - q * (y0 - ys(x0)); return [x0, y, z]; }
      if (flatOn && t < C.inclina) return ph < 0.6 ? [x0, H + 0.12, z, 0.7] : null;
      const xe2 = planeOn ? sd * (HW + 0.2) : sd * xe;
      if (ph < 0.75) { const q = (ph - 0.45) / 0.3; const x = x0 + (xe2 - x0) * q; return [x, ys(x), z]; }
      const q = (ph - 0.75) / 0.25; const yEdge = ys(xe2); return [xe2 + sd * q * (beiralOn ? 0.25 : 0.02), yEdge - q * q * yEdge, z]; });
    drip.set((i) => { if (!(flatOn && t >= C.pinga - 0.3 && t < C.inclina)) return null; const ph = (t * 0.8 + i / 12) % 1; return [-0.25 + (i % 3) * 0.05, H - ph * ph * (H - 0.08), 0.5 + (i % 4) * 0.03]; });
    // mascote
    const PS = [[0, 'thumb'], [C.parede1 - 0.6, 'point'], [C.telhado2, 'think'], [C.pinga - 0.2, 'scared'], [C.inclina, 'point'], [C.escorre, 'thumb'], [C.so, 'think'], [C.tesoura, 'pointUp'],
      [C.ai, 'point'], [C.escamas, 'thumb'], [C.topo, 'think'], [C.cumeeira, 'pointUp'], [C.ultima2, 'point'], [C.joga, 'thumb'], [C.seca, 'up']];
    let pose = 'idle'; for (const [tt, p] of PS) if (t >= tt) pose = p; guy.pose(pose, t);
    guy.root.visible = (t >= C.telhado2 - 0.17 && t < C.so - 0.17) || (t >= C.ai - 0.17 && t < C.topo - 0.17) || t >= C.joga - 0.17;
  },
  overlay(t, O, OV, K) {
    const w = (a, b) => (t >= a && t < b ? 1 : 0) * K.prog(t, a, 0.2);
    OV.hook('Por que o telhado *não vaza* na chuva?', K.prog(t, 0, 0.15) * (1 - K.prog(t, C.chuva1 + 0.45, 0.2)), 0.17);
    OV.label([-0.2, H + 0.5, 0.4], 'EMPOÇA', w(C.empoca - 0.1, C.pinga - 0.2), '#e23b3b');
    OV.label([-0.25, 1.9, 0.6], 'PINGA DENTRO', w(C.pinga - 0.1, C.inclina - 0.2), '#e23b3b', 64);
    OV.label([0, H + 1.2, 0], 'UNS 30%', w(C.trinta - 0.1, C.so - 0.2), '#2fb36a');
    OV.label([0.2, 3.6, 0.4], 'COMO ESCAMAS', w(C.escamas - 0.2, C.topo - 0.2), '#c8643a', 64);
    OV.label([HW + 0.3, 1.3, 1.0], 'PAREDE SECA', w(C.seca - 0.2, DUR - 1.6), '#2fb36a');
    const nm = (txt, sub, a, b) => OV.name(txt, K.prog(t, a - 0.05, 0.35) * (1 - K.prog(t, b, 0.25)), 0.2, sub);
    nm('TESOURA', 'triângulo de madeira', C.tesoura, C.caibros - 0.3); nm('CAIBROS E RIPAS', 'a grade da telha', C.caibros, C.ai - 0.2);
    nm('CUMEEIRA', 'a telha do alto', C.cumeeira, C.ultima2 - 0.2); nm('BEIRAL', 'a ponta que passa da parede', C.beiral, C.joga + 0.6);
    OV.confetti(t, K.prog(t, DUR - 1.6, 0.3));
    OV.cta('QUAL A PRÓXIMA? 👇', K.prog(t, DUR - 1.5, 0.35));
  },
};
