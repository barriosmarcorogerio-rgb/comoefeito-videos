// "MASP" (~44 s, escala real em metros): museu flutuando sobre a praça vazia (gancho) → promessa: duas vigas gigantes →
// terreno da Paulista era mirante, a vista não podia sumir → museu sobe, embaixo nada → sem apoio no meio, desaba → 4 pilares nas
// pontas → 74 m sem coluna (VÃO LIVRE) → duas vigas de ponta a ponta (CONCRETO PROTENDIDO, cabos esticados) → não enverga →
// andar de baixo pendurado por tirantes → praça vazia desde 1968.
const WORDS = await (await fetch('words.json')).json();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const cue = (w, n = 1, end = false) => { let k = 0; for (const x of WORDS) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s; throw new Error('cue não achada: ' + w); };
const DUR = WORDS[WORDS.length - 1].e + 1.5;
const C = {};
const L = 74, W = 29, HL = L / 2, Y0 = 8.5, Y1 = 22, BY = 24.2, BH = 3.6, PZ = W / 2 + 1.4, PX = HL + 1.4;   // vão, largura, alturas, pilares
const MXg = 57, MZg = 19.5, UX = 8, UZ = 6;                         // mascote na praça
const lerp = (a, b, p) => a + (b - a) * p;
const fr = (i, k) => { const v = (Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1; return v < 0 ? v + 1 : v; };

export default {
  fps: 30, total: Math.ceil(DUR * 30),
  build(K, S) {
    const c = (k, w, n = 1) => (C[k] = cue(w, n));
    c('e1', 'segredo'); C.e1 -= 0.16; c('vigas1', 'vigas', 1); c('terreno', 'terreno'); c('mirante', 'mirante'); c('vista', 'vista'); c('sumir', 'sumir');
    c('entao', 'então'); c('sobe', 'sobe'); c('embaixo1', 'embaixo', 1); c('so1', 'só', 1); c('desaba', 'desaba'); C.a = cue('solucao') - 0.18;
    c('quatro1', 'quatro', 1); c('pontas', 'pontas'); c('entre', 'entre'); c('setenta', 'setenta'); c('esse', 'esse', 2); c('vao', 'vão'); c('em', 'em', 2);
    c('vigas2', 'vigas', 2); c('ponta', 'ponta'); c('elas', 'elas'); c('concreto1', 'concreto', 1); c('esticados', 'esticados'); c('os', 'os');
    c('reta', 'reta'); c('enverga', 'enverga'); C.eAndar = cue('andar') - 0.14; c('pendurado', 'pendurado'); c('tirantes', 'tirantes');
    c('por3', 'por', 3); c('vazia', 'vazia'); c('desde', 'desde');
    const Th = K.THREE, sc = S.scene;
    K.city(sc, { roadZ: 30, site: { x0: -46, x1: 46, z0: -22, z1: 22 }, fence: false, cars: 7, crosswalkX: 55 });
    sc.fog.near = 170; sc.fog.far = 460;
    const g = K.group(sc);
    // praça de pedra clara
    K.box(g, [96, 0.08, 46], K.mat('#d9d4ca', { roughness: 0.95 }), [0, 0.04, 0], { cast: false });
    for (let x = -46; x <= 46; x += 4) K.box(g, [0.08, 0.01, 46], K.mat('#c3bdb2'), [x, 0.085, 0], { cast: false });
    for (let z = -22; z <= 22; z += 4) K.box(g, [96, 0.01, 0.08], K.mat('#c3bdb2'), [0, 0.086, z], { cast: false });
    // vista do mirante (seta) e prédio que bloquearia a vista
    const view = K.group(g); K.arrow(view, [8, 5, 18], [0, 5, -34], '#2fb36a', 0.9);
    const blocker = K.concreteBox(g, [40, 30, 16], [0, 15, -6], { color: '#c9c3b8' });
    // museu em duas metades (pivô nas pontas, para envergar no meio)
    const red = '#cf3a2c';
    const glassM = K.mat('#33454f', { roughness: 0.12, metalness: 0.55 }), mull = K.mat('#1b1f22', { roughness: 0.5 });
    const museum = K.group(g, [0, 0, 0]); const halves = [];
    for (const s of [-1, 1]) { const piv = K.group(museum, [s * HL, Y0, 0]); const hg = K.group(piv, [-s * HL / 2, 0, 0]);
      K.concreteBox(hg, [HL, 1.2, W], [0, 0.6, 0]);
      K.box(hg, [HL, 0.05, W], K.mat('#e6e2da', { emissive: '#e6e2da', emissiveIntensity: 0.7, roughness: 0.9 }), [0, -0.03, 0], { cast: false });
      K.box(hg, [HL, Y1 - Y0 - 2.2, W - 0.4], glassM, [0, 1.2 + (Y1 - Y0 - 2.2) / 2, 0]);
      K.concreteBox(hg, [HL, 1.0, W], [0, Y1 - Y0 - 0.5, 0]);
      for (let x = -HL / 2 + 1; x < HL / 2; x += 2.2) for (const z of [-1, 1]) K.box(hg, [0.18, Y1 - Y0 - 2.2, 0.1], mull, [x, 1.2 + (Y1 - Y0 - 2.2) / 2, z * (W / 2 - 0.15)], { cast: false });
      for (const hy of [5.6]) for (const z of [-1, 1]) K.box(hg, [HL, 0.25, 0.12], mull, [0, hy, z * (W / 2 - 0.15)], { cast: false });
      halves.push(piv); }
    // pilares (4, vermelhos) e vigas de cobertura (2, vermelhas, de ponta a ponta)
    const pillars = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = K.concreteBox(g, [2.6, BY + BH / 2, 4.0], [sx * PX, (BY + BH / 2) / 2, sz * PZ], { color: red }); pillars.push(p); }
    const beams = []; for (const sz of [-1, 1]) { const bg = K.group(g, [0, BY, sz * PZ]); const b = K.concreteBox(bg, [2 * PX + 2.6, BH, 2.6], [0, 0, 0], { color: red }); beams.push({ bg, b }); }
    // viga em corte (transparente) com cabos de protensão por dentro
    const ghost = K.box(g, [2 * PX + 2.62, BH + 0.02, 2.62], K.mat('#e2685c', { transparent: true, opacity: 0.35, roughness: 0.6 }), [0, BY, PZ], { cast: false });
    const cableM = K.mat('#d9dde2', { metalness: 0.8, roughness: 0.25, emissive: '#ffb347', emissiveIntensity: 0.0 });
    const cables = []; for (let k = 0; k < 3; k++) { const segs = []; for (let i = 0; i < 24; i++) { const sg = K.cyl(g, 0.12, 1, cableM, [0, 0, 0], { seg: 6 }); sg.rotation.z = Math.PI / 2; segs.push(sg); } cables.push(segs); }
    // tirantes: barras de aço da viga até o piso do museu
    const ties = []; for (const sz of [-1, 1]) for (let x = -HL + 6; x <= HL - 6; x += 8) { const tr = K.cyl(g, 0.16, 1, K.mat('#5b636b', { metalness: 0.7, roughness: 0.35 }), [x, 0, sz * (W / 2 + 0.3)], { seg: 8 }); ties.push(tr); }
    // setas
    const arSag = K.group(g); for (const x of [-12, 0, 12]) K.arrow(arSag, [x, Y1 + 9, W / 2 + 2], [x, Y1 + 2, W / 2 + 2], '#e23b3b', 0.45);
    const arUp = K.group(g); for (const x of [-18, 0, 18]) K.arrow(arUp, [x, BY - 6, PZ + 2.2], [x, BY - 1.5, PZ + 2.2], '#2fb36a', 0.4);
    const span = K.group(g); K.arrow(span, [0, 1.2, PZ + 1], [PX - 2, 1.2, PZ + 1], '#ffd23f', 0.3); K.arrow(span, [0, 1.2, PZ + 1], [-PX + 2, 1.2, PZ + 1], '#ffd23f', 0.3);
    const guy = K.mascot(sc, [MXg, 0.09, MZg], 0.85); guy.root.rotation.y = 0.95;
    const guyU = K.mascot(sc, [UX, 0.09, UZ], 0.85); guyU.root.rotation.y = 0.67;
    return { view, blocker, museum, halves, pillars, beams, ghost, cables, cableM, ties, arSag, arUp, span, guy, guyU };
  },
  camera(t, O, Kit) {
    const k = (t, pos, look, fov = 50) => ({ t, pos, look, fov });
    const keys = [
      k(0, [64.5, 2.2, 22.5], [0, 12, 0], 60), k(C.e1 - 0.2, [63.5, 2.2, 22.2], [0, 12.5, 0], 60),                 // gancho: praça vazia, museu em cima
      k(C.e1 - 0.17, [100, 62, 42], [0, 18, 0], 42), k(C.terreno - 0.2, [94, 60, 44], [0, 18, 0], 42),               // duas vigas (promessa)
      k(C.terreno - 0.17, [62, 42, 40], [-10, 4, -40], 50), k(C.entao - 0.2, [58, 41, 40], [-10, 4, -40], 50),          // mirante / vista
      k(C.entao - 0.17, [64.5, 2.2, 22.5], [0, 10, 0], 60), k(C.so1 - 0.2, [63.5, 2.2, 22.2], [0, 10.5, 0], 60),     // museu sobe, embaixo nada
      k(C.so1 - 0.17, [-108, 38, 44], [0, 10, 0], 42), k(C.a - 0.2, [-102, 36, 44], [0, 10, 0], 42),                  // desaba
      k(C.a - 0.17, [104, 30, 40], [0, 13, 0], 42), k(C.entre - 0.2, [98, 29, 42], [0, 13, 0], 42),                   // 4 pilares
      k(C.entre - 0.17, [-96, 22, 42], [0, 9, 4], 42), k(C.esse - 0.2, [-90, 21, 42], [0, 9, 4], 42),                 // 74 m
      k(C.esse - 0.17, [UX + 9, 1.6, UZ + 11], [UX - 4, 5, UZ - 6], 60), k(C.em - 0.2, [UX + 8, 1.5, UZ + 10], [UX - 4, 5.5, UZ - 6], 60), // VÃO LIVRE
      k(C.em - 0.17, [100, 62, 42], [0, BY - 4, 0], 42), k(C.elas - 0.2, [94, 60, 44], [0, BY - 4, 0], 42),                    // vigas chegando
      k(C.elas - 0.17, [14, BY + 2, PZ + 16], [0, BY, PZ], 50), k(C.os - 0.2, [6, BY + 1.5, PZ + 14], [0, BY, PZ], 50), // concreto protendido
      k(C.os - 0.17, [-12, BY + 6, PZ + 44], [0, BY - 1, PZ], 50), k(C.eAndar - 0.2, [-6, BY + 6, PZ + 42], [0, BY - 1, PZ], 50), // não enverga
      k(C.eAndar - 0.17, [52, 15, 42], [8, 15, 0], 50), k(C.por3 - 0.2, [48, 15, 41], [8, 15, 0], 50),               // pendurado por tirantes
      k(C.por3 - 0.17, [64.5, 2.2, 22.5], [0, 12, 0], 60), k(DUR, [63.5, 2.2, 22.2], [0, 12.5, 0], 60),               // praça vazia
    ];
    return Kit.camAt(keys, t);
  },
  frame(t, O, K) {
    const { view, blocker, museum, halves, pillars, beams, ghost, cables, cableM, ties, arSag, arUp, span, guy, guyU } = O;
    // linha do tempo da montagem (fora do gancho/promessa, que mostram o museu pronto)
    const built = t < C.terreno - 0.17;
    const final = t >= C.eAndar - 0.17;
    const rise = K.ease(K.prog(t, C.sobe - 0.1, 1.2));
    const hasM = built || t >= C.entao - 0.17;
    museum.visible = hasM; museum.position.y = built ? 0 : (t < C.a - 0.17 ? -(1 - rise) * (Y0 + 1) : 0);
    // envergar e desabar (sem apoio no meio)
    const sag = t >= C.so1 && t < C.a - 0.17 ? K.ease(K.prog(t, C.meio ?? C.so1 + 0.9, 0.6)) * 0.12 + K.ease(K.prog(t, C.desaba, 0.6)) * 0.1 : 0;
    halves[0].rotation.z = -sag; halves[1].rotation.z = sag;
    const fall = t >= C.desaba + 0.2 && t < C.a - 0.17 ? K.ease(K.prog(t, C.desaba + 0.2, 0.5)) : 0; if (!built && t < C.a - 0.17) museum.position.y -= fall * 3.5;
    arSag.visible = t >= C.so1 && t < C.a - 0.2;
    // vista
    view.visible = t >= C.vista - 0.1 && t < C.entao - 0.2;
    const bl = K.prog(t, C.vista - 0.05, 0.4) * (1 - K.prog(t, C.sumir + 0.05, 0.35)); blocker.visible = bl > 0.01 && t < C.entao - 0.2; blocker.scale.set(1, Math.max(bl, 0.01), 1); blocker.position.y = 15 * Math.max(bl, 0.01);
    // pilares
    pillars.forEach((p, i) => { const a = built ? 1 : K.ease(K.prog(t, C.quatro1 - 0.1 + i * 0.18, 0.5)); p.visible = built || t >= C.quatro1 - 0.1 + i * 0.18; p.scale.set(1, Math.max(a, 0.01), 1); p.position.y = (BY + BH / 2) / 2 * Math.max(a, 0.01); });
    const pHL = K.glow(t, C.quatro1 - 0.1, C.entre - 0.2) * 0.5; pillars.forEach((p) => K.highlight(p, pHL));
    // vigas
    beams.forEach(({ bg, b }, i) => { const a = built ? 1 : K.ease(K.prog(t, C.vigas2 - 0.1 + i * 0.3, 0.8)); bg.visible = built || t >= C.vigas2 - 0.1 + i * 0.3; bg.position.y = BY + (1 - a) * 30;
      K.highlight(b, K.glow(t, C.vigas2 - 0.1, C.elas) * 0.55 + (built ? K.glow(t, C.vigas1 - 0.1, C.terreno - 0.2) * 0.55 : 0)); });
    // corte da viga da frente com cabos
    const cut = t >= C.concreto1 - 0.15 && t < C.eAndar - 0.2; ghost.visible = cut; beams[1].b.visible = !cut;
    const tight = K.ease(K.prog(t, C.esticados - 0.05, 0.6));
    cables.forEach((segs, kk) => { const yOff = (kk - 1) * 0.7; const N = segs.length; for (let i = 0; i < N; i++) { const x0 = lerp(-PX, PX, i / N), x1 = lerp(-PX, PX, (i + 1) / N);
      const drape = (x) => -(1 - (x / PX) ** 2) * lerp(1.0, 0.0, tight) * 0; const y0 = BY + yOff + drape(x0), y1 = BY + yOff + drape(x1);
      const s = segs[i]; s.visible = cut; s.position.set((x0 + x1) / 2, (y0 + y1) / 2, PZ + 0.2 * (kk - 1)); s.scale.set(1, x1 - x0, 1); } });
    cableM.emissiveIntensity = 0.6 * tight * (t < C.eAndar - 0.2 ? 1 : 0);
    arUp.visible = t >= C.reta - 0.3 && t < C.eAndar - 0.2;
    // vão livre
    span.visible = t >= C.setenta - 0.1 && t < C.esse - 0.2;
    // tirantes
    const tIn = K.ease(K.prog(t, C.pendurado - 0.15, 0.6));
    ties.forEach((tr, i) => { const show = built || t >= C.tirantes - 0.3 || final && tIn > 0; const a = built || t >= C.por3 - 0.17 ? 1 : tIn; tr.visible = (built || final) && a > 0.02 && show;
      const top = BY - BH / 2, bot = Y0 + 1.2; const len = (top - bot) * a; tr.position.y = top - len / 2; tr.scale.set(1, Math.max(len, 0.01), 1);
      K.highlight(tr, K.glow(t, C.pendurado - 0.15, C.por3 - 0.2) * 0.6); });
    // mascote
    const PS = [[0, 'think'], [C.entao - 0.17, 'pointUp'], [C.entre - 0.17, 'point'], [C.esse - 0.17, 'up'], [C.por3 - 0.17, 'thumb'], [C.vazia, 'up']];
    let pose = 'idle'; for (const [tt, p] of PS) if (t >= tt) pose = p; guy.pose(pose, t);
    guyU.pose(t < C.vao ? 'point' : 'up', t); guyU.root.visible = t >= C.esse - 0.17 && t < C.em - 0.2;
    guy.root.visible = t < C.e1 - 0.2 || (t >= C.entao - 0.17 && t < C.so1 - 0.2) || t >= C.por3 - 0.17;
  },
  overlay(t, O, OV, K) {
    const w = (a, b) => (t >= a && t < b ? 1 : 0) * K.prog(t, a, 0.2);
    OV.hook('Como esse museu flutua em cima de uma praça *VAZIA*?', K.prog(t, 0, 0.15) * (1 - K.prog(t, C.e1 - 0.45, 0.2)), 0.17);
    OV.label([0, BY + 3, PZ], '2 VIGAS GIGANTES', w(C.vigas1 - 0.1, C.terreno - 0.2), '#e23b3b');
    OV.label([0, 3, -6], 'MIRANTE', w(C.mirante - 0.1, C.entao - 0.2), '#2fb36a');
    OV.label([0, 3, 0], 'EMBAIXO: NADA', w(C.embaixo1 - 0.1, C.so1 - 0.2), '#8a8f99');
    OV.label([0, Y1 + 11, W / 2], 'DESABA', w(C.desaba - 0.1, C.a - 0.2), '#e23b3b');
    OV.label([-PX, BY + 6, PZ], '4 PILARES', w(C.quatro1 - 0.1, C.entre - 0.2), '#e23b3b');
    OV.label([0, 4.5, PZ + 1], '74 m', w(C.setenta - 0.1, C.esse - 0.2), '#ffd23f');
    OV.label([0, BY + 3.5, PZ], 'CABOS ESTICADOS', w(C.esticados - 0.1, C.os - 0.2), '#ffb347');
    OV.label([0, BY + 3.5, PZ], 'NÃO ENVERGA', w(C.enverga - 0.1, C.eAndar - 0.2), '#2fb36a');
    OV.label([HL - 10, Y0 + 6, W / 2 + 1], 'TIRANTES DE AÇO', w(C.tirantes - 0.1, C.por3 - 0.2), '#5b636b');
    OV.label([0, 4, 6], 'DESDE 1968', w(C.desde - 0.1, DUR - 1.6), '#2fb36a');
    const nm = (txt, sub, a, b) => OV.name(txt, K.prog(t, a - 0.05, 0.35) * (1 - K.prog(t, b, 0.25)), 0.2, sub);
    nm('VÃO LIVRE', 'espaço sem apoio no meio', C.vao, C.em - 0.3);
    nm('CONCRETO PROTENDIDO', 'cabos de aço esticados dentro', C.concreto1, C.os - 0.3);
    OV.confetti(t, K.prog(t, DUR - 1.6, 0.3));
    OV.cta('QUAL A PRÓXIMA? 👇', K.prog(t, DUR - 1.5, 0.35));
  },
};
