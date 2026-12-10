// "Caixa de gordura" (~39 s): pia enchendo e não desce (gancho) → culpado sai do prato → gordura quente desce pelo cano →
// lá embaixo esfria e vira pasta → gruda camada por camada → água não passa → caixa no caminho antes do esgoto (CAIXA DE GORDURA) →
// gordura boia → água sai por baixo pelo cano mergulhado → gordura presa em cima → abre a tampa e tira a crosta → pia nunca mais entope.
const WORDS = await (await fetch('words.json')).json();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const cue = (w, n = 1, end = false) => { let k = 0; for (const x of WORDS) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s; throw new Error('cue não achada: ' + w); };
const DUR = WORDS[WORDS.length - 1].e + 1.5;
const C = {};
// cozinha em corte num piso elevado (laje em FY); cano desce da pia até PY e corre para a direita até o esgoto (EX)
const FY = 1.35, CT = 0.72, ST = FY + CT, SB = ST - 0.2, SX = -0.8, RZ = -0.55, PR = 0.055, PY = 0.5, EX = 1.55;
const BX = 0.7, BW = 0.5, BD = 0.42, BH = 0.72, DX = BX + 0.13, DB = 0.16;   // caixa: centro BX, cano mergulhado em DX até DB
const lerp = (a, b, p) => a + (b - a) * p;
const poly = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const T = L[L.length - 1]; return { T, at(u) { const d = Math.max(0, Math.min(1, u)) * T; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const q = (d - L[i - 1]) / (L[i] - L[i - 1] || 1);
    return [lerp(P[i - 1][0], P[i][0], q), lerp(P[i - 1][1], P[i][1], q)]; } }; };
const HOT = poly([[SX + 0.12, ST + 0.25], [SX, SB], [SX, PY], [0.3, PY]]);              // gordura quente: panela → pia → cano
const WAT = poly([[SX - 0.1, ST + 0.42], [SX, SB], [SX, PY], [EX, PY]]);                // água da torneira até o esgoto
const BOXW = poly([[SX - 0.1, ST + 0.42], [SX, SB], [SX, PY], [BX - BW / 2 + 0.02, PY], [BX - 0.05, 0.3], [DX, DB + 0.02], [DX, PY], [EX, PY]]);
const CLOG0 = -0.62, CLOG1 = 0.35;                                                      // trecho que entope (cano deitado)

export default {
  fps: 30, total: Math.ceil(DUR * 30),
  build(K, S) {
    const c = (k, w, n = 1) => (C[k] = cue(w, n));
    c('e1', 'e', 1); c('culpado', 'culpado'); c('voce1', 'você', 1); c('lava', 'lava'); c('quente', 'quente'); c('desce', 'desce'); c('la', 'lá');
    c('esfria', 'esfria'); c('vira', 'vira'); c('pasta', 'pasta'); c('gruda', 'gruda'); c('camada1', 'camada', 1); c('camada2', 'camada', 2);
    c('ate', 'até'); c('passa', 'passa'); c('solucao', 'solução'); c('caixa1', 'caixa', 1); c('antes', 'antes'); c('esgoto', 'esgoto'); c('essa', 'essa');
    c('caixa2', 'caixa', 2); c('caixinha', 'caixinha'); c('separa', 'separa'); c('a5', 'a', 8); c('leve', 'leve'); c('boia', 'boia');
    c('agua4', 'água', 4); c('baixo', 'baixo'); c('mergulhado', 'mergulhado'); c('presa', 'presa'); c('longe', 'longe'); c('de', 'de', 2);
    c('abre', 'abre'); c('tampa', 'tampa'); c('tira', 'tira'); c('crosta', 'crosta'); c('pia2', 'pia', 2); c('entope', 'entope');
    C.eFim = cue('e', 6);                                   // "E a pia nunca mais entope"
    const Th = K.THREE, sc = S.scene;
    K.neighborhood(sc, { road: false, site: { x0: -2.2, x1: 2.4, z0: -1.4, z1: 1.4 } });
    const g = K.group(sc);
    const tileTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d');
      x.fillStyle = '#c3ccd2'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#eef3f5'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) x.fillRect(i * 64 + 3, j * 64 + 3, 58, 58);
      const t = new Th.CanvasTexture(cv); t.wrapS = t.wrapT = Th.RepeatWrapping; t.colorSpace = Th.SRGBColorSpace; t.anisotropy = 8; return t; })();
    const tileM = (rx, ry) => { const t = tileTex.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return K.mat('#ffffff', { map: t, roughness: 0.35 }); };
    // piso da cozinha (laje) + pilares + fundo liso embaixo
    const X0 = -1.7, X1 = 0.15, XC = (X0 + X1) / 2, XW = X1 - X0;
    K.concreteBox(g, [XW, 0.14, 1.7], [XC, FY - 0.07, -0.15]);
    K.box(g, [XW, 0.02, 1.7], tileM(XW / 0.5, 1.7 / 0.5), [XC, FY + 0.01, -0.15]);
    for (const [x, z] of [[X0 + 0.08, -0.92], [X1 - 0.08, -0.92], [X0 + 0.08, 0.62], [X1 - 0.08, 0.62]]) K.concreteBox(g, [0.14, FY - 0.14, 0.14], [x, (FY - 0.14) / 2, z]);
    const low = K.mat('#b8c6cf', { roughness: 0.9 });
    K.box(g, [XW - 0.16, FY - 0.14, 0.08], low, [XC, (FY - 0.14) / 2, -0.95], { cast: false });
    K.box(g, [XW, 1.5, 0.1], tileM(XW / 0.5, 1.5 / 0.5), [XC, FY + 0.75, -1.0]);
    K.box(g, [0.1, 1.5, 1.7], tileM(1.7 / 0.5, 1.5 / 0.5), [X0 - 0.05, FY + 0.75, -0.15]);
    // quintal: barranco de terra em corte atrás do cano (fundo liso de outra cor)
    const soil = K.mat('#9a7350', { roughness: 1 });
    K.box(g, [EX + 0.25 - X1, 0.9, 0.12], soil, [(EX + 0.25 + X1) / 2, 0.45, -0.95], { cast: false });
    K.box(g, [EX + 0.25 - X1, 0.06, 0.4], K.mat('#6fb84f'), [(EX + 0.25 + X1) / 2, 0.93, -1.08], { cast: false });
    // esgoto: tubo de manilha entrando no barranco
    K.cyl(g, PR + 0.035, 0.22, K.mat('#8d8a84', { roughness: 0.8 }), [EX, PY, RZ], { seg: 20 }).rotation.z = Math.PI / 2;
    // armário + bancada de granito com a cuba de inox
    const cab = K.mat('#e9e2d6', { roughness: 0.6 }), gran = K.mat('#3b3d42', { roughness: 0.35 });
    const CW0 = SX - 0.65, CW1 = SX + 0.55, CZ = RZ, CD = 0.6;
    K.box(g, [CW1 - CW0, SB - FY, CD], cab, [(CW0 + CW1) / 2, FY + (SB - FY) / 2, CZ]);
    for (const s of [-1, 1]) K.box(g, [0.02, ST - SB - 0.05, CD], cab, [s > 0 ? CW1 - 0.01 : CW0 + 0.01, SB + (ST - SB - 0.05) / 2, CZ]);
    K.box(g, [CW1 - CW0, ST - SB - 0.05, 0.02], cab, [(CW0 + CW1) / 2, SB + (ST - SB - 0.05) / 2, CZ + CD / 2 - 0.01]);
    for (const x of [SX - 0.33, SX + 0.27]) K.box(g, [0.5, 0.5, 0.02], K.mat('#d9d0c0'), [x, FY + 0.33, CZ + CD / 2 + 0.01], { cast: false });
    const SW = 0.46, SD = 0.34;
    K.box(g, [SX - SW / 2 - CW0, 0.05, CD + 0.04], gran, [(CW0 + SX - SW / 2) / 2, ST - 0.025, CZ]);
    K.box(g, [CW1 - SX - SW / 2, 0.05, CD + 0.04], gran, [(CW1 + SX + SW / 2) / 2, ST - 0.025, CZ]);
    K.box(g, [SW, 0.05, (CD + 0.04 - SD) / 2], gran, [SX, ST - 0.025, CZ - SD / 2 - (CD + 0.04 - SD) / 4]);
    K.box(g, [SW, 0.05, (CD + 0.04 - SD) / 2], gran, [SX, ST - 0.025, CZ + SD / 2 + (CD + 0.04 - SD) / 4]);
    const inox = K.mat('#cfd4da', { metalness: 0.8, roughness: 0.3 });
    K.box(g, [SW, 0.01, SD], inox, [SX, SB, CZ]);
    for (const s of [-1, 1]) { K.box(g, [0.01, 0.2, SD], inox, [SX + s * SW / 2, SB + 0.1, CZ]); K.box(g, [SW, 0.2, 0.01], inox, [SX, SB + 0.1, CZ + s * SD / 2]); }
    K.cyl(g, 0.04, 0.006, K.mat('#2b2f36'), [SX, SB + 0.007, CZ], { seg: 20 });
    // torneira
    const chrome = K.mat('#d5d9de', { metalness: 0.85, roughness: 0.25 });
    K.cyl(g, 0.02, 0.3, chrome, [SX - 0.1, ST + 0.15, CZ - 0.24]);
    const sp = K.cyl(g, 0.016, 0.22, chrome, [SX - 0.1, ST + 0.3, CZ - 0.14]); sp.rotation.x = Math.PI / 2;
    // água na cuba (sobe quando entope)
    const wM = K.mat('#2f86d6', { roughness: 0.85 });
    const sinkW = K.box(g, [SW - 0.02, 1, SD - 0.02], wM, [SX, SB, CZ], { cast: false });
    const sinkG = K.particles(g, 14, '#f2c94c', 0.018); sinkG.im.frustumCulled = false;
    // panela com gordura
    const pan = K.group(g, [SX + 0.18, ST + 0.32, CZ]);
    K.cyl(pan, 0.15, 0.06, K.mat('#2a2c31', { roughness: 0.4 }), [0, 0, 0], { seg: 28 });
    K.box(pan, [0.26, 0.025, 0.04], K.mat('#3a2a1e'), [0.27, 0.02, 0]);
    const panG = K.cyl(pan, 0.13, 0.012, K.mat('#f0a530', { roughness: 0.2, emissive: '#f0a530', emissiveIntensity: 0.25 }), [0, 0.027, 0], { seg: 28 });
    // canos (PVC branco meio transparente)
    const pvc = () => K.mat('#ffffff', { transparent: true, opacity: 0.5, roughness: 0.3, depthWrite: false });
    K.cyl(g, PR, SB - PY, pvc(), [SX, (SB + PY) / 2, RZ]);
    K.add(g, new Th.SphereGeometry(PR, 16, 12), pvc(), [SX, PY, RZ]);
    const pipeA = K.cyl(g, PR, BX - BW / 2 - SX, pvc(), [(SX + BX - BW / 2) / 2, PY, RZ]); pipeA.rotation.z = Math.PI / 2;
    const pipeM = K.cyl(g, PR, BW, pvc(), [BX, PY, RZ]); pipeM.rotation.z = Math.PI / 2;     // some quando entra a caixa
    const pipeB = K.cyl(g, PR, EX - (BX + BW / 2), pvc(), [(EX + BX + BW / 2) / 2, PY, RZ]); pipeB.rotation.z = Math.PI / 2;
    // crosta de gordura dentro do cano deitado (gomos irregulares que engrossam)
    const crustM = K.mat('#e8c25a', { roughness: 0.7 });
    const crust = []; const NC = 12;
    for (let i = 0; i < NC; i++) { const x0 = lerp(CLOG0, CLOG1, i / NC), x1 = lerp(CLOG0, CLOG1, (i + 1) / NC);
      const m = K.cyl(g, PR * 0.92, x1 - x0 + 0.004, crustM, [(x0 + x1) / 2, PY, RZ], { seg: 14, cast: false }); m.rotation.z = Math.PI / 2; crust.push(m); }
    const crustV = K.cyl(g, PR * 0.92, 0.25, crustM, [SX, PY + 0.12, RZ], { seg: 14, cast: false });
    // CAIXA DE GORDURA: concreto, sem a parede da frente (corte), com tampa
    const box = K.group(g, [BX, 0, RZ]);
    const bwall = [K.concreteBox(box, [BW, 0.06, BD], [0, 0.03, 0]), K.concreteBox(box, [BW, BH, 0.06], [0, BH / 2, -BD / 2 + 0.03]),
      K.concreteBox(box, [0.06, BH, BD], [-BW / 2 + 0.03, BH / 2, 0]), K.concreteBox(box, [0.06, BH, BD], [BW / 2 - 0.03, BH / 2, 0])];
    const lid = K.group(box, [0, BH + 0.025, 0]);
    const lidM = K.concreteBox(lid, [BW + 0.04, 0.05, BD + 0.04], [0, 0, 0]);
    const hd = K.add(lid, new Th.TorusGeometry(0.045, 0.01, 8, 18, Math.PI), K.mat('#6c7077', { metalness: 0.7, roughness: 0.4 }), [0, 0.025, 0]);
    const bWat = K.box(box, [BW - 0.12, 1, BD - 0.1], K.mat('#3f9ee8', { roughness: 0.2, transparent: true, opacity: 0.8, depthWrite: false }), [0, 0.06, 0], { cast: false });
    const bFat = K.box(box, [BW - 0.12, 1, BD - 0.1], K.mat('#f2c94c', { roughness: 0.6 }), [0, PY, 0], { cast: false });
    // cano mergulhado (sai pela parede direita, desce dentro da água)
    const dip = K.group(g);
    const dH = K.cyl(dip, PR, BX + BW / 2 - DX, pvc(), [(DX + BX + BW / 2) / 2, PY, RZ]); dH.rotation.z = Math.PI / 2;
    const dV = K.cyl(dip, PR, PY - DB, pvc(), [DX, (PY + DB) / 2, RZ]);
    K.add(dip, new Th.SphereGeometry(PR, 16, 12), pvc(), [DX, PY, RZ]);
    // partículas
    const hot = K.particles(g, 40, '#f08a24', 0.02); hot.im.frustumCulled = false;
    const cold = K.particles(g, 40, '#f2c94c', 0.022); cold.im.frustumCulled = false;
    const drops = K.particles(g, 50, '#3f9ee8', 0.018); drops.im.frustumCulled = false;
    const up = K.group(g, [BX - 0.08, 0.2, RZ + 0.25]); K.arrow(up, [0, 0, 0], [0, 0.25, 0], '#2fb36a', 0.016);
    const down = K.group(g, [DX - 0.1, PY - 0.05, RZ + 0.25]); K.arrow(down, [0, 0, 0], [0.05, -0.25, 0], '#3f9ee8', 0.016);
    const guy = K.mascot(sc, [-0.1, FY, 0.3], 0.8);
    return { sinkW, sinkG, pan, panG, pipeM, crust, crustV, box, bwall, lid, bWat, bFat, dip, hot, cold, drops, up, down, guy };
  },
  camera(t, O, Kit) {
    const k = (t, pos, look, fov = 50) => ({ t, pos, look, fov });
    const SK = [SX, SB + 0.05, RZ], CL = [-0.15, PY, RZ], BXL = [BX, 0.4, RZ];
    const WIDE = [[0.2, 1.85, RZ + 6.8], [0.1, 1.05, RZ]], WIDE2 = [[0.3, 1.75, RZ + 6.4], [0.15, 1.0, RZ]];
    const keys = [
      k(0, [SX + 0.3, ST + 0.62, RZ + 0.62], SK, 50), k(C.e1 - 0.2, [SX + 0.22, ST + 0.52, RZ + 0.52], SK, 50),                  // gancho: pia cheia
      k(C.e1 - 0.17, [SX - 0.25, ST + 0.45, RZ + 3.9], [SX - 0.2, ST - 0.3, RZ], 50), k(C.voce1 - 0.2, [SX - 0.25, ST + 0.4, RZ + 3.7], [SX - 0.2, ST - 0.3, RZ], 50), // culpado (mascote aponta)
      k(C.voce1 - 0.17, [SX + 0.45, ST + 0.55, RZ + 0.85], [SX + 0.05, ST + 0.05, RZ], 48), k(C.desce - 0.2, [SX + 0.35, ST + 0.5, RZ + 0.75], [SX + 0.05, ST + 0.05, RZ], 48), // panela vira
      k(C.desce - 0.17, [SX + 1.0, 1.25, RZ + 2.1], [SX + 0.1, 1.05, RZ], 50), k(C.la - 0.2, [SX + 0.9, 1.0, RZ + 1.9], [SX + 0.15, 0.8, RZ], 50), // desce pelo cano
      k(C.la - 0.17, [-0.05, 0.72, RZ + 1.15], CL, 46), k(C.vira - 0.2, [-0.25, 0.7, RZ + 1.0], CL, 46),                          // esfria
      k(C.vira - 0.17, [-0.35, 0.62, RZ + 0.7], [-0.3, PY, RZ], 44), k(C.gruda - 0.2, [-0.25, 0.6, RZ + 0.62], [-0.3, PY, RZ], 44), // pasta dura
      k(C.gruda - 0.17, [0.15, 0.66, RZ + 0.75], [-0.2, PY, RZ], 44), k(C.camada1 - 0.2, [0.05, 0.64, RZ + 0.7], [-0.2, PY, RZ], 44),
      k(C.camada1 - 0.17, [-0.5, 0.64, RZ + 0.72], [-0.15, PY, RZ], 44), k(C.ate - 0.2, [-0.4, 0.62, RZ + 0.66], [-0.15, PY, RZ], 44), // camada por camada
      k(C.ate - 0.17, ...WIDE, 50), k(C.solucao - 0.2, WIDE2[0], WIDE2[1], 50),                                                  // não passa (mascote assustado)
      k(C.solucao - 0.17, [0.95, 1.25, RZ + 4.3], [0.9, 0.6, RZ + 0.2], 50), k(C.essa - 0.2, [0.9, 1.2, RZ + 4.1], [0.9, 0.6, RZ + 0.2], 50), // caixa no caminho
      k(C.essa - 0.17, [BX + 0.3, 0.95, RZ + 1.35], BXL, 46), k(C.caixinha - 0.2, [BX + 0.15, 0.92, RZ + 1.25], BXL, 46),          // CAIXA DE GORDURA
      k(C.caixinha - 0.17, [BX - 0.35, 0.85, RZ + 1.2], BXL, 46), k(C.a5 - 0.2, [BX - 0.25, 0.82, RZ + 1.1], BXL, 46),
      k(C.a5 - 0.17, [BX + 0.05, 0.62, RZ + 0.95], [BX, 0.42, RZ], 44), k(C.agua4 - 0.2, [BX - 0.05, 0.6, RZ + 0.9], [BX, 0.42, RZ], 44), // boia
      k(C.agua4 - 0.17, [DX + 0.3, 0.5, RZ + 0.85], [DX, 0.33, RZ], 44), k(C.presa - 0.37, [DX + 0.2, 0.48, RZ + 0.78], [DX, 0.33, RZ], 44), // cano mergulhado
      k(C.presa - 0.34, [BX - 0.2, 0.75, RZ + 1.0], [BX, 0.48, RZ], 46), k(C.de - 0.2, [BX - 0.1, 0.72, RZ + 0.95], [BX, 0.48, RZ], 46), // gordura presa em cima
      k(C.de - 0.17, [1.1, 1.35, RZ + 3.6], [0.95, 0.7, RZ + 0.2], 50), k(C.eFim - 0.2, [1.0, 1.3, RZ + 3.4], [0.95, 0.7, RZ + 0.2], 50), // abre a tampa
      k(C.eFim - 0.17, ...WIDE2, 50), k(DUR, ...WIDE, 50),                                                                         // final
    ];
    return Kit.camAt(keys, t);
  },
  frame(t, O, K) {
    const { sinkW, sinkG, pan, panG, pipeM, crust, crustV, box, bwall, lid, bWat, bFat, dip, hot, cold, drops, up, down, guy } = O;
    const boxPh = t >= C.caixa1 - 0.3;
    // crosta: cresce de "vira" até "ate"; no gancho já está entupido; some quando entra a caixa
    let cg = 0.25 + 0.15 * K.ease(K.prog(t, C.vira, 0.8)) + 0.2 * K.ease(K.prog(t, C.gruda, 0.6)) + 0.2 * K.ease(K.prog(t, C.camada1, 0.5)) + 0.2 * K.ease(K.prog(t, C.camada2, 0.5));
    if (t < C.e1 - 0.17) cg = 1; else if (t < C.la - 0.17) cg = 0;
    cg *= 1 - K.ease(K.prog(t, C.solucao + 0.2, 0.5));
    crust.forEach((m, i) => { const lump = 0.75 + 0.25 * Math.abs(Math.sin(i * 2.3 + 0.7)); const loc = Math.min(1, 0.55 + 0.45 * Math.sin(Math.PI * (i + 0.5) / crust.length));
      const r = Math.min(1, cg * lump * loc + (cg > 0.98 ? 0.15 : 0)); m.visible = r > 0.03; m.scale.x = m.scale.z = Math.max(r, 0.03); });
    crustV.visible = cg > 0.5; crustV.scale.x = crustV.scale.z = Math.max(0.03, (cg - 0.5) * 1.6);
    const clogged = cg > 0.9;
    K.highlight(crust[6], 0);
    // água na cuba: cheia no gancho, enche no "até", esvazia com a caixa
    let lv = 0.03;
    if (t < C.e1 - 0.17) lv = 0.12 + 0.06 * K.prog(t, 0, C.e1);
    else if (t >= C.ate - 0.17) lv = 0.05 + 0.13 * K.ease(K.prog(t, C.ate, 2.0)) - 0.17 * K.ease(K.prog(t, C.solucao + 0.2, 1.2));
    if (t >= C.eFim - 0.17) lv = 0.03 * (1 - K.prog(t, C.eFim, 1.0));
    lv = Math.max(lv, 0.002); sinkW.scale.y = lv; sinkW.position.y = SB + lv / 2; sinkW.visible = lv > 0.004;
    sinkG.set((i) => (lv > 0.05 ? [SX + (((i * 0.618) % 1) - 0.5) * 0.36, SB + lv + 0.004, RZ + (((i * 0.37) % 1) - 0.5) * 0.24, 0.8 + ((i * 0.29) % 1) * 0.6] : null));
    // panela: aparece no "culpado", vira no "lava"
    pan.visible = t >= C.e1 - 0.17 && t < C.la - 0.17;
    const tilt = K.ease(K.prog(t, C.lava, 0.6)); pan.rotation.z = tilt * 1.2; panG.scale.y = 1; panG.visible = t < C.desce + 0.3;
    // gordura quente descendo (laranja) e gordura fria (amarela) parando no cano
    const hotOn = t >= C.lava + 0.3 && t < C.la + 0.2;
    hot.set((i) => { if (!hotOn) return null; const r1 = (i * 0.618) % 1; const u = (t * 0.35 + r1) % 1; const [x, y] = HOT.at(u);
      return [x + (((i * 0.37) % 1) - 0.5) * 0.03, y, RZ + (((i * 0.71) % 1) - 0.5) * 0.03, 1]; });
    const coldOn = t >= C.la - 0.17 && t < C.ate - 0.17;
    cold.set((i) => { if (!coldOn) return null; const r1 = (i * 0.618) % 1;
      if (i < 20) { const u = 0.55 + ((t * 0.3 + r1) % 1) * 0.45; const [x, y] = HOT.at(u); const cool = K.prog(t, C.esfria, 0.6);
        return [Math.min(x, lerp(0.3, CLOG0 + 0.1 + r1 * 0.8, cool)), y + (((i * 0.29) % 1) - 0.5) * 0.06 * cool, RZ + (((i * 0.71) % 1) - 0.5) * 0.06, 1]; }
      return [lerp(CLOG0, CLOG1, r1), PY + (((i * 0.37) % 1) - 0.5) * 0.08, RZ + (((i * 0.53) % 1) - 0.5) * 0.08, 0.8 * K.prog(t, C.pasta, 0.5)]; });
    // água da torneira: no gancho e no "até" para na crosta; com a caixa passa por ela
    const wOn = t < C.e1 - 0.17 || (t >= C.ate - 0.17 && t < C.solucao - 0.17) || (t >= C.essa && t < C.de - 0.17) || t >= C.eFim - 0.17;
    const path = boxPh ? BOXW : WAT;
    drops.set((i) => { if (!wOn) return null; const r1 = (i * 0.618) % 1; let u = (t * 0.3 + r1) % 1;
      if (!boxPh && clogged) u = Math.min(u, 0.34 + ((i * 0.29) % 1) * 0.03);
      if (boxPh && t < C.agua4 - 0.17) u = Math.min(u, 0.62);                  // antes do "sai por baixo" a água só enche a caixa
      const [x, y] = path.at(u); const inBox = boxPh && x > BX - BW / 2 && x < DX && y < PY - 0.03;
      return [x + (((i * 0.37) % 1) - 0.5) * (inBox ? 0.25 : 0.03), y, RZ + (((i * 0.71) % 1) - 0.5) * (inBox ? 0.2 : 0.03), 1]; });
    // caixa: desce do alto e encaixa; parte do cano some
    const drop = K.ease(K.prog(t, C.caixa1 - 0.2, 0.7)); box.visible = boxPh; box.position.y = (1 - drop) * 1.6; pipeM.visible = !boxPh || drop < 0.9;
    dip.visible = boxPh && drop > 0.9;
    const bwl = K.ease(K.prog(t, C.essa, 1.4)) * (PY - 0.06); bWat.scale.y = Math.max(bwl, 0.001); bWat.position.y = 0.06 + bwl / 2; bWat.visible = bwl > 0.003;
    let fat = 0.01 + 0.05 * K.ease(K.prog(t, C.leve, 1.2)) + 0.04 * K.ease(K.prog(t, C.presa, 1.0));
    const lift = K.ease(K.prog(t, C.tira, 0.8)); fat *= 1 - K.ease(K.prog(t, C.crosta + 0.2, 0.4));
    bFat.visible = t >= C.separa && fat > 0.004; bFat.scale.y = Math.max(fat, 0.001); bFat.position.y = PY + fat / 2 + lift * 0.9;
    lid.position.y = BH + 0.025 + K.ease(K.prog(t, C.abre - 0.1, 0.5)) * 0.5 - K.ease(K.prog(t, C.pia2 - 0.2, 0.5)) * 0.5;
    lid.position.x = K.ease(K.prog(t, C.abre - 0.1, 0.5)) * 0.15 * (1 - K.prog(t, C.pia2 - 0.2, 0.5));
    // gordura que chega na caixa sobe e boia
    if (boxPh && t >= C.separa && t < C.de - 0.17) cold.set((i) => { const r1 = (i * 0.618) % 1, ph = (t * 0.4 + r1) % 1;
      const x0 = BX - BW / 2 + 0.06, x = lerp(x0, BX + (((i * 0.37) % 1) - 0.5) * 0.3, ph), y = lerp(PY - 0.03, PY + 0.01, Math.min(1, ph * 2)) - (1 - ph) * 0.12 * Math.sin(ph * Math.PI);
      return [x, y, RZ + (((i * 0.71) % 1) - 0.5) * 0.24, 1]; });
    [...bwall].forEach((m) => K.highlight(m, K.glow(t, C.caixa2 - 0.1, C.caixinha + 0.3) * 0.6));
    K.highlight(bFat, K.glow(t, C.boia - 0.2, C.agua4 - 0.2) * 0.7, '#fff2a8');
    dip.children.forEach((m) => K.highlight(m, K.glow(t, C.mergulhado - 0.3, C.presa - 0.4) * 0.7));
    up.visible = t >= C.leve && t < C.agua4 - 0.17; down.visible = t >= C.baixo - 0.2 && t < C.presa - 0.34;
    // mascote: na cozinha no começo, depois no quintal ao lado da caixa
    const yard = t >= C.ate - 0.17;
    guy.root.position.set(yard ? 1.28 : -1.38, yard ? 0 : FY, yard ? RZ + 0.6 : 0.2); guy.root.rotation.y = yard ? -0.3 : 0.25;
    const PS = [[0, 'shrug'], [C.ate - 0.2, 'scared'], [C.solucao + 0.3, 'point'], [C.de - 0.2, 'think'], [C.tira - 0.1, 'thumb'], [C.eFim - 0.2, 'up']];
    let pose = 'idle'; for (const [tt, p] of PS) if (t >= tt) pose = p; guy.pose(pose, t);
    guy.root.visible = (t >= C.e1 - 0.17 && t < C.voce1 - 0.2) || (t >= C.ate - 0.17 && t < C.essa - 0.2) || t >= C.de - 0.17;
  },
  overlay(t, O, OV, K) {
    const w = (a, b) => (t >= a && t < b ? 1 : 0) * K.prog(t, a, 0.2);
    OV.hook('Por que a pia da cozinha *ENTOPE* do nada?', K.prog(t, 0, 0.15) * (1 - K.prog(t, C.e1 - 0.45, 0.2)), 0.17);
    OV.label([SX + 0.18, ST + 0.5, RZ], 'GORDURA', w(C.culpado - 0.1, C.voce1 - 0.2), '#f08a24');
    OV.label([SX + 0.2, 1.1, RZ], 'GORDURA QUENTE', w(C.quente - 0.1, C.la - 0.2), '#f08a24');
    OV.label([-0.2, 0.75, RZ], 'ESFRIA', w(C.esfria - 0.1, C.vira - 0.2), '#3f9ee8');
    OV.label([-0.3, 0.68, RZ], 'PASTA DURA', w(C.pasta - 0.1, C.gruda - 0.2), '#e2a72e');
    OV.label([-0.2, 0.7, RZ], 'CAMADA POR CAMADA', w(C.camada1 - 0.05, C.ate - 0.2), '#e2a72e');
    OV.label([SX, ST + 0.4, RZ], 'ENTUPIU', w(C.passa - 0.2, C.solucao - 0.2), '#e23b3b');
    OV.label([EX - 0.05, 0.85, RZ], 'ESGOTO', w(C.esgoto - 0.15, C.essa - 0.2), '#8a8f99');
    OV.label([BX, 0.75, RZ], 'GORDURA BOIA', w(C.boia - 0.15, C.agua4 - 0.2), '#e2a72e');
    OV.label([DX, 0.62, RZ], 'CANO MERGULHADO', w(C.mergulhado - 0.2, C.presa - 0.37), '#3f9ee8');
    OV.label([BX, 0.8, RZ], 'GORDURA PRESA', w(C.presa - 0.1, C.de - 0.2), '#2fb36a');
    OV.label([BX, 1.45, RZ], 'TIRA A CROSTA', w(C.tira - 0.1, C.eFim - 0.2), '#2fb36a');
    OV.name('CAIXA DE GORDURA', K.prog(t, C.caixa2 - 0.05, 0.35) * (1 - K.prog(t, C.a5 - 0.2, 0.25)), 0.2, 'separa a gordura da água');
    OV.confetti(t, K.prog(t, DUR - 1.6, 0.3));
    OV.cta('JÁ VIU ISSO\nNA SUA CASA? 👇', K.prog(t, DUR - 1.5, 0.35));
  },
};
