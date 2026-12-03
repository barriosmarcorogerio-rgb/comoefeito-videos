// "Fundação: sapata + viga baldrame" (~47 s), em CORTE: parede direto na terra afunda/racha → sapata (pé largo) → cada sapata afunda diferente, racha →
// viga baldrame amarra tudo → umidade sobe pelo concreto e mancha a parede → impermeabilizante no baldrame → parede seca.
const WORDS = await (await fetch('words.json')).json();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const cue = (w, n = 1, end = false) => { let k = 0; for (const x of WORDS) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s; throw new Error('cue não achada: ' + w); };
const DUR = WORDS[WORDS.length - 1].e + 1.5;

const C = {};
const G = 1.0, WW = 3.4, WH = 1.6, SX = [-1.5, 0, 1.5], BB = 0.86, BT = 1.14;   // chão (topo da terra), parede, sapatas, baldrame (fundo/topo)

export default {
  fps: 30, total: Math.ceil(DUR * 30),
  build(K, S) {
    const c = (k, w, n = 1) => (C[k] = cue(w, n));
    c('afundou', 'afundou'); c('rachou', 'rachou'); c('mancha1', 'mancha', 1); c('parede2', 'parede', 2); c('terra', 'terra'); c('peso', 'peso', 1); c('mole', 'mole');
    c('solucao', 'solução'); c('sapata', 'sapata', 1); c('largo', 'largo'); c('larga', 'larga'); c('espalha', 'espalha'); c('so', 'só'); c('diferente', 'diferente'); c('racha', 'racha');
    c('liga', 'liga'); c('viga', 'viga', 2); c('baldrame', 'baldrame', 1); c('ai', 'aí'); c('sobe', 'sobe'); c('pano', 'pano'); c('tinta', 'tinta'); c('estufa', 'estufa');
    c('entao', 'então'); c('pinta', 'pinta'); c('imp', 'impermeabilizante'); c('capa', 'capa'); c('seca', 'seca'); c('teto', 'teto');
    const T = K.THREE, sc = S.scene;
    K.neighborhood(sc, { roadZ: 13, site: { x0: -3.2, x1: 4.2, z0: -2, z1: 2.6 } });
    const g = K.group(sc);
    // terra em corte (camadas e pedrinhas), com dirt por cima
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; { const x = cv.getContext('2d'); const r = K.rng(7);
      x.fillStyle = '#8a6440'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? 'rgba(120,85,55,.5)' : 'rgba(150,110,70,.45)'; x.fillRect(0, i * 43 + r() * 10, 256, 18 + r() * 12); }
      for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(${90 + r() * 60 | 0},${80 + r() * 40 | 0},${60 + r() * 30 | 0},.9)`; x.beginPath(); x.ellipse(r() * 256, r() * 256, 3 + r() * 5, 2 + r() * 4, r() * 3, 0, 7); x.fill(); } }
    const soilT = new T.CanvasTexture(cv); soilT.wrapS = soilT.wrapT = T.RepeatWrapping; soilT.repeat.set(3, 1); soilT.colorSpace = T.SRGBColorSpace;
    const soilM = K.mat('#ffffff', { map: soilT, roughness: 1 });
    K.box(g, [4.8, G, 1.8], soilM, [0, G / 2, -0.9]); K.box(g, [4.82, 0.04, 1.82], K.M.dirt, [0, G + 0.02, -0.9], { cast: false });
    // valas (escuras) onde entram as sapatas
    const valas = SX.map((x) => K.box(g, [0.8, G - 0.12, 0.02], K.mat('#4a3424', { roughness: 1 }), [x, 0.12 + (G - 0.12) / 2, 0.005], { cast: false }));
    // sapatas + arranques (pilarzinhos) — concreto
    const saps = SX.map((x) => { const s = K.group(g, [x, 0, 0]); K.concreteBox(s, [0.72, 0.22, 0.6], [0, 0.25, 0]); K.concreteBox(s, [0.2, G - 0.36, 0.2], [0, 0.36 + (G - 0.36) / 2, 0]); return s; });
    // viga baldrame
    const bald = K.concreteBox(g, [WW + 0.2, BT - BB, 0.2], [0, (BB + BT) / 2, 0]); const baldM = bald.material;
    // parede: tijolos + reboco pintado na frente (onde aparece a mancha)
    const wall = K.group(g, [0, G, 0]); K.brickWall(wall, { w: WW, h: WH, pos: [0, 0, 0], thick: 0.16 });
    const plaster = K.box(wall, [WW, WH, 0.02], K.mat('#f3e6c4', { roughness: 0.9 }), [0, WH / 2, 0.09]);
    const stain = K.box(wall, [WW - 0.02, 1, 0.004], K.mat('#7a6a4c', { transparent: true, opacity: 0.6, roughness: 1 }), [0, 0.5, 0.102], { cast: false });
    const bub = K.group(wall); { const r = K.rng(4); for (let i = 0; i < 26; i++) { const m = K.add(bub, new T.SphereGeometry(0.035 + r() * 0.03, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), K.mat('#efe2bd', { roughness: 0.7 }), [-1.5 + r() * 3.0, 0.05 + r() * 0.42, 0.1], { cast: false }); m.rotation.x = Math.PI / 2; m.userData.h = m.position.y; } }
    const cracks = [K.crack(wall, K.crackPath([0.05, 0.0, 0.105], [0.35, 1.2, 0.105], 9, 0.06, 3), { r: 0.018 }), K.crack(wall, K.crackPath([0.05, 0.0, 0.105], [-0.3, 0.9, 0.105], 7, 0.05, 5), { r: 0.015 })];
    // setas: peso (vermelhas), espalhando (verdes), água subindo (partículas)
    const reds = K.group(g); [-1.0, 0, 1.0].forEach((x) => K.arrow(reds, [x, 0.75, 0.35], [x, 0.1, 0.35], '#e23b3b', 0.05));
    const greens = K.group(g, [0, 0, 0.36]); [-1, 1].forEach((d) => K.arrow(greens, [d * 0.2, 0.25, 0.02], [d * 0.62, 0.25, 0.02], '#2fb36a', 0.022)); [-0.25, 0, 0.25].forEach((x) => K.arrow(greens, [x, 0.13, 0.02], [x * 1.6, 0.02, 0.02], '#2fb36a', 0.018));
    const wet = K.particles(g, 90, '#3fa2ff', 0.03); wet.im.frustumCulled = false;
    const guy = K.mascot(sc, [0.9, 0.02, 1.75], 1.0); guy.root.rotation.y = -0.3;
    return { valas, saps, bald, baldM, wall, plaster, stain, bub, cracks, reds, greens, wet, guy };
  },
  camera(t, O, Kit) {
    const k = (t, pos, look, fov = 50) => ({ t, pos, look, fov });
    const W = (t) => k(t, [0.5, 1.6, 7.0], [0.1, 1.15, 0], 50), W2 = (t) => k(t, [0.8, 1.7, 6.6], [0.2, 1.15, 0], 50);
    const keys = [
      k(0, [0.3, 1.7, 5.4], [0.0, 1.35, 0], 50), k(C.mancha1 - 0.6, [0.4, 1.6, 4.6], [0.0, 1.3, 0], 50),                 // gancho: parede afundando e rachando
      k(C.mancha1 - 0.57, [0.9, 1.15, 1.9], [0.2, 1.2, 0], 48), k(C.parede2 - 0.2, [0.8, 1.15, 1.7], [0.2, 1.2, 0], 48),   // mancha perto do chão
      W(C.parede2 - 0.17), W2(C.solucao - 0.2),
      k(C.solucao - 0.17, [0.4, 0.75, 3.6], [0, 0.45, 0], 50), k(C.larga - 0.2, [0.3, 0.7, 3.2], [0, 0.45, 0], 50),        // sapatas
      k(C.larga - 0.17, [0.6, 0.5, 1.9], [0, 0.25, 0], 48), k(C.so - 0.2, [0.5, 0.5, 1.7], [0, 0.25, 0], 48),               // espalha o peso
      W(C.so - 0.17), W2(C.liga - 0.2),
      k(C.liga - 0.17, [1.2, 1.2, 3.6], [0.2, 0.95, 0], 50), k(C.ai - 0.2, [1.0, 1.15, 3.3], [0.2, 0.95, 0], 50),           // baldrame
      k(C.ai - 0.17, [0.5, 1.15, 2.6], [0.0, 1.05, 0], 50), k(C.entao - 0.2, [0.4, 1.15, 2.3], [0.0, 1.1, 0], 50),         // umidade sobe
      k(C.entao - 0.17, [1.1, 1.05, 2.4], [0.3, 0.95, 0], 50), k(C.seca - 0.5, [1.0, 1.05, 2.2], [0.3, 0.95, 0], 50),       // impermeabilizante
      W(C.seca - 0.47), W2(DUR),
    ];
    return Kit.camAt(keys, t);
  },
  frame(t, O, K) {
    const { valas, saps, bald, baldM, wall, stain, bub, cracks, reds, greens, wet, guy } = O;
    // parede: gancho afundando; promessa nivelada; afunda de novo; some; volta nos arranques; sobe no baldrame
    let wy = 0, rz = 0, show = true, crk = 0;
    if (t < C.mancha1 - 0.57) { const p = K.ease(K.prog(t, 0, C.rachou + 0.4)); wy = -0.24 * p; rz = 0.035 * p; crk = K.prog(t, 0.6, 1.4); }
    else if (t < C.parede2 - 0.17) { wy = 0; }
    else if (t < C.solucao - 0.17) { const p = K.ease(K.prog(t, C.peso, C.mole + 0.4 - C.peso)); wy = -0.26 * p; rz = 0.03 * p; crk = K.prog(t, C.afunda ?? C.mole - 0.3, 0.8) * 0.6; }
    else if (t < C.so - 0.17) show = false;
    else if (t < C.liga) { wy = 0; crk = K.prog(t, C.diferente + 0.2, 0.8); }
    else { wy = (BT - G) * K.ease(K.prog(t, C.viga, 0.5)); crk = 1 - K.prog(t, C.viga, 0.5); }
    wall.visible = show; wall.position.y = G + wy; wall.rotation.z = -rz; cracks.forEach((c) => c.set(crk));
    // sapatas e valas
    const sp = (i) => K.easeOut(K.prog(t, C.sapata - 0.3 + i * 0.15, 0.45)); const sapOn = t >= C.sapata - 0.3;
    saps.forEach((s, i) => { s.visible = sapOn; s.position.y = (1 - sp(i)) * 1.6 - (i === 1 ? 0.1 * K.ease(K.prog(t, C.diferente, 0.6)) * (1 - K.ease(K.prog(t, C.viga, 0.5))) : 0); });
    valas.forEach((v) => (v.visible = t >= C.solucao && t < C.liga));
    saps.forEach((s) => K.highlight(s, 0.45 * K.glow(t, C.sapata, C.larga + 0.6)));
    // baldrame entra deslizando; vira preto com o impermeabilizante
    const bp = K.ease(K.prog(t, C.liga - 0.1, 0.7)); bald.visible = bp > 0; bald.position.x = (1 - bp) * 4.5;
    K.highlight(bald, 0.45 * K.glow(t, C.viga, C.baldrame + 1.6));
    const ip = K.ease(K.prog(t, C.pinta, 1.2)); bald.material.color.set('#ffffff').lerp(new K.THREE.Color('#2a2a2e'), ip);
    if (t > C.pinta) K.highlight(bald, 0.35 * K.glow(t, C.imp, C.capa + 1.4));
    // umidade: sobe da terra pelo baldrame até a parede (para no baldrame depois do impermeabilizante)
    const wetOn = t >= C.ai - 0.1; const block = ip > 0.6; const top = block ? BB - 0.02 : G + 0.14 + 0.55;
    wet.set((i) => { if (!wetOn || (block && t > C.seca)) return null; const ph = (t * 0.45 + i * 0.0731) % 1; const y = 0.15 + ph * (top - 0.15); return [-1.6 + ((i * 37) % 90) / 90 * 3.2, y, 0.12, 0.9]; });
    // mancha + bolhas (promessa: cheia; umidade: cresce; impermeabilizante: some)
    let st = 0; if (t >= C.mancha1 - 0.57 && t < C.parede2 - 0.17) st = 1; else if (t >= C.sobe) st = K.ease(K.prog(t, C.sobe, C.estufa + 0.6 - C.sobe)) * (1 - K.ease(K.prog(t, C.capa, 1.6)));
    const sh = 0.52 * st; stain.visible = st > 0.01; stain.scale.y = Math.max(sh, 1e-3); stain.position.y = sh / 2;
    bub.children.forEach((b, i) => { const on = st > 0.5 && b.userData.h < sh && t >= (t > C.sobe ? C.estufa - 0.2 : 0); b.visible = on; b.scale.setScalar(on ? K.backOut(K.clamp((st - 0.5) * 2)) : 1e-3); });
    // setas
    reds.visible = (t >= C.peso - 0.1 && t < C.solucao - 0.17); reds.position.y = G + 0.75 - ((t * 1.3) % 1) * 0.2;
    greens.visible = t >= C.espalha - 0.3 && t < C.so - 0.17; greens.position.x = 0;
    // mascote
    const PS = [[0, 'scared'], [C.mancha1 - 0.6, 'shrug'], [C.parede2, 'point'], [C.mole - 0.3, 'scared'], [C.solucao, 'point'], [C.larga, 'thumb'], [C.so, 'think'], [C.racha - 0.3, 'scared'],
      [C.liga, 'point'], [C.baldrame, 'thumb'], [C.ai, 'think'], [C.estufa - 0.2, 'shrug'], [C.entao, 'point'], [C.capa, 'thumb'], [C.seca, 'up']];
    let pose = 'idle'; for (const [tt, p] of PS) if (t >= tt) pose = p; guy.pose(pose, t);
    guy.root.visible = (t >= C.parede2 - 0.17 && t < C.solucao - 0.17) || (t >= C.so - 0.17 && t < C.liga - 0.17) || t >= C.seca - 0.47;
  },
  overlay(t, O, OV, K) {
    const w = (a, b) => (t >= a && t < b ? 1 : 0) * K.prog(t, a, 0.2);
    OV.hook('Por que essa parede *afundou* e rachou?', K.prog(t, 0, 0.15) * (1 - K.prog(t, C.rachou + 0.5, 0.2)), 0.17);
    OV.label([0, 1.0 + 0.55, 0.2], 'MANCHA', w(C.mancha1 - 0.3, C.parede2 - 0.2), '#7a6a4c');
    OV.label([0, 2.9, 0], 'AFUNDA', w(C.afunda1 ?? C.peso + 0.2, C.solucao - 0.2), '#e23b3b');
    OV.label([0, 1.25, 0.3], 'PÉ LARGO', w(C.largo, C.larga - 0.2), '#2fb36a');
    OV.label([0, 0.9, 0.3], 'PESO ESPALHADO', w(C.espalha, C.so - 0.2), '#2fb36a', 64);
    OV.label([0.2, 2.9, 0], 'RACHA', w(C.racha - 0.1, C.liga - 0.2), '#e23b3b');
    OV.label([0, 1.95, 0.2], 'ÁGUA SOBE', w(C.sobe - 0.2, C.entao - 0.2), '#3fa2ff');
    OV.label([0, 2.9, 0], 'PAREDE SECA', w(C.seca - 0.2, DUR - 1.6), '#2fb36a');
    const nm = (txt, sub, a, b) => OV.name(txt, K.prog(t, a - 0.05, 0.35) * (1 - K.prog(t, b, 0.25)), 0.2, sub);
    nm('SAPATA', 'pé largo de concreto', C.sapata, C.larga - 0.3); nm('VIGA BALDRAME', 'viga que amarra as sapatas', C.viga, C.ai - 0.2);
    nm('IMPERMEABILIZANTE', 'capa que a água não passa', C.imp, C.seca - 0.6);
    OV.confetti(t, K.prog(t, DUR - 1.6, 0.3));
    OV.cta('QUAL A PRÓXIMA? 👇', K.prog(t, DUR - 1.5, 0.35));
  },
};
