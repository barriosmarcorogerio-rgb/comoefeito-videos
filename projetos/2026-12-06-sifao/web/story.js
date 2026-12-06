// "Sifão" (~42 s): ralo fedendo (gancho) → o segredo é um cano torto, cheio de água → ralo direto no esgoto, cano reto →
// água desce e o cheiro sobe pelo mesmo caminho → entorta o cano em U → um pouco de água fica parada (FECHO HÍDRICO, tampa de água) →
// o cheiro bate e não passa → a curva é o SIFÃO → ralo sem uso seca, o cano abre, o fedor volta → copo de água → enche, para de feder.
const WORDS = await (await fetch('words.json')).json();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const cue = (w, n = 1, end = false) => { let k = 0; for (const x of WORDS) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s; throw new Error('cue não achada: ' + w); };
const DUR = WORDS[WORDS.length - 1].e + 1.5;
const C = {};
// banheiro em corte, no 1º andar: laje em FY; ralo em (0, F, RZ); canos embaixo da laje (transparentes p/ ver por dentro)
const FY = 1.3, F = FY + 0.02, RZ = -0.5, PR = 0.04, SX = 1.0, SR = 0.065, HY = 0.7, UB = 0.55, UR = 0.1, LW = 0.66, LOW = 0.4;
const lerp = (a, b, p) => a + (b - a) * p;
// percorre uma polilinha [[x,y],…] pelo comprimento (u em 0..1) → [x,y]
const poly = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const T = L[L.length - 1]; return { T, at(u) { const d = Math.max(0, Math.min(1, u)) * T; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const q = (d - L[i - 1]) / (L[i] - L[i - 1] || 1);
    return [lerp(P[i - 1][0], P[i][0], q), lerp(P[i - 1][1], P[i][1], q)]; }, len: (k) => L[k] / T }; };
const U_PTS = (() => { const a = []; for (let i = 0; i <= 8; i++) { const th = Math.PI * i / 8; a.push([UR - UR * Math.cos(th), UB - UR * Math.sin(th)]); } return a; })(); // (0,UB)→fundo→(2UR,UB)
// cheiro: do esgoto (pilar de esgoto em SX) sobe, passa pelo cano até o ralo e sai no banheiro
const SMELL_STR = poly([[SX, 0.1], [SX, HY], [0, HY], [0, F], [0, F + 1.3]]);
const SMELL_U = poly([[SX, 0.1], [SX, HY], [2 * UR, HY], ...[...U_PTS].reverse(), [0, F], [0, F + 1.3]]);
const WATER_STR = poly([[0, F + 1.6], [0, F], [0, HY], [SX, HY], [SX, -0.1]]);
const WATER_U = poly([[0, F + 1.6], [0, F], ...U_PTS, [2 * UR, HY], [SX, HY], [SX, -0.1]]);

export default {
  fps: 30, total: Math.ceil(DUR * 30),
  build(K, S) {
    const c = (k, w, n = 1) => (C[k] = cue(w, n));
    c('segredo', 'segredo'); c('voce', 'você'); c('liga', 'liga'); c('reto', 'reto'); c('desce1', 'desce', 1); c('cheiro1', 'cheiro', 1); c('sobe', 'sobe');
    c('ai', 'aí'); c('entorta', 'entorta'); c('curva1', 'curva', 1); c('banho', 'banho'); c('fica', 'fica'); c('parada', 'parada'); c('essa1', 'essa', 1);
    c('fecho', 'fecho'); c('tampa', 'tampa'); c('cheiro2', 'cheiro', 2); c('bate', 'bate'); c('nao', 'não'); c('essa2', 'essa', 2); c('sifao1', 'sifão', 1);
    c('cano3', 'cano', 4); c('so', 'só'); c('ninguem', 'ninguém'); c('secando', 'secando'); c('some', 'some'); c('abre', 'abre'); c('fedor', 'fedor');
    c('solucao', 'solução'); c('jogar', 'jogar'); c('copo', 'copo'); c('sifao2', 'sifão', 2); c('enche', 'enche'); c('banheiro2', 'banheiro', 2);
    const Th = K.THREE, sc = S.scene;
    K.neighborhood(sc, { road: false, site: { x0: -2.4, x1: 2.4, z0: -1.8, z1: 1.6 } });
    const g = K.group(sc);
    // azulejo branco com rejunte cinza claro (quadros grandes, sem contraste fino)
    const tileTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d');
      x.fillStyle = '#c3ccd2'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#eef3f5'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) x.fillRect(i * 64 + 3, j * 64 + 3, 58, 58);
      const t = new Th.CanvasTexture(cv); t.wrapS = t.wrapT = Th.RepeatWrapping; t.colorSpace = Th.SRGBColorSpace; t.anisotropy = 8; return t; })();
    const tileM = (rx, ry) => { const t = tileTex.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return K.mat('#ffffff', { map: t, roughness: 0.35 }); };
    // laje + piso + pilares (prédio em corte)
    K.concreteBox(g, [2.6, 0.14, 2.0], [0, FY - 0.07, 0]);
    const floor = K.box(g, [2.6, 0.02, 2.0], tileM(2.6 / 0.6, 2.0 / 0.6), [0, FY + 0.01, 0]);
    for (const [x, z] of [[-1.22, -0.92], [1.22, -0.92], [-1.22, 0.92], [1.22, 0.92]]) K.concreteBox(g, [0.16, FY - 0.14, 0.16], [x, (FY - 0.14) / 2, z]);
    const low = K.mat('#b8c6cf', { roughness: 0.9 });
    K.box(g, [2.28, FY - 0.14, 0.08], low, [0, (FY - 0.14) / 2, -1.0], { cast: false }); K.box(g, [0.08, FY - 0.14, 1.68], low, [-1.24, (FY - 0.14) / 2, -0.1], { cast: false });
    K.box(g, [2.6, 2.0, 0.1], tileM(2.6 / 0.6, 2.0 / 0.6), [0, F + 1.0, -1.05]);
    K.box(g, [0.1, 2.0, 2.1], tileM(2.1 / 0.6, 2.0 / 0.6), [-1.35, F + 1.0, -0.05]);
    // chuveiro na parede do fundo, em cima do ralo
    const chrome = K.mat('#d5d9de', { metalness: 0.85, roughness: 0.25 });
    const arm = K.cyl(g, 0.018, 0.42, chrome, [0, F + 1.82, -0.8]); arm.rotation.x = Math.PI / 2;
    K.cyl(g, 0.09, 0.05, chrome, [0, F + 1.78, RZ], { seg: 28 }); K.cyl(g, 0.075, 0.006, K.mat('#9aa2ab', { metalness: 0.6, roughness: 0.4 }), [0, F + 1.752, RZ], { seg: 28 });
    // ralo: grelha redonda de inox com fendas
    const drain = K.group(g, [0, F + 0.004, RZ]);
    K.cyl(drain, 0.1, 0.008, chrome, [0, 0, 0], { seg: 32 });
    for (let i = -3; i <= 3; i++) K.box(drain, [0.012, 0.004, Math.sqrt(0.075 ** 2 - (i * 0.02) ** 2) * 2], K.mat('#2b2f36'), [i * 0.02, 0.004, 0], { cast: false });
    // pilar de esgoto (cano grosso que desce até o chão)
    const pvc = () => K.mat('#ffffff', { transparent: true, opacity: 0.5, roughness: 0.3, depthWrite: false });
    const stack = K.cyl(g, SR, FY - 0.14 + 0.1, pvc(), [SX, (FY - 0.14 - 0.1) / 2, RZ]);
    K.cyl(g, SR + 0.012, 0.06, K.mat('#e4e2d8', { roughness: 0.4 }), [SX, 0.03, RZ]);
    // cano RETO: desce do ralo e vai de lado até o esgoto
    const str = K.group(g, [0, 0, RZ]);
    const sV = K.cyl(str, PR, F - HY, pvc(), [0, (F + HY) / 2, 0]);
    const sH = K.cyl(str, PR, SX - SR, pvc(), [(SX - SR) / 2, HY, 0]); sH.rotation.z = Math.PI / 2;
    const sE = K.add(str, new Th.SphereGeometry(PR, 16, 12), pvc(), [0, HY, 0]);
    // cano em U (sifão)
    const ug = K.group(g, [0, 0, RZ]);
    const uL = K.cyl(ug, PR, F - UB, pvc(), [0, (F + UB) / 2, 0]);
    const uBot = K.add(ug, new Th.TorusGeometry(UR, PR, 14, 28, Math.PI), pvc(), [UR, UB, 0]); uBot.rotation.z = Math.PI;
    const uR = K.cyl(ug, PR, HY - UB, pvc(), [2 * UR, (HY + UB) / 2, 0]);
    K.add(ug, new Th.SphereGeometry(PR, 16, 12), pvc(), [2 * UR, HY, 0]);
    const uH = K.cyl(ug, PR, SX - SR - 2 * UR, pvc(), [(SX - SR + 2 * UR) / 2, HY, 0]); uH.rotation.z = Math.PI / 2;
    // água parada no U (fecho hídrico)
    const wM = K.mat('#3f9ee8', { roughness: 0.2 });
    const wBotM = K.mat('#3f9ee8', { roughness: 0.2, transparent: true, opacity: 1 });
    const wBot = K.add(ug, new Th.TorusGeometry(UR, PR * 0.82, 12, 28, Math.PI), wBotM, [UR, UB, 0], { cast: false }); wBot.rotation.z = Math.PI;
    const wL = K.cyl(ug, PR * 0.82, 1, wM, [0, UB, 0], { cast: false }), wR = K.cyl(ug, PR * 0.82, 1, wM, [2 * UR, UB, 0], { cast: false });
    // partículas: cheiro (verde), água do banho (azul), vapor (azul claro)
    const smell = K.particles(g, 60, '#8cc63f', 0.032); smell.im.frustumCulled = false;
    const drops = K.particles(g, 50, '#3f9ee8', 0.022); drops.im.frustumCulled = false;
    const vapor = K.particles(g, 24, '#bfe6ff', 0.016); vapor.im.frustumCulled = false;
    // copo de água
    const cup = K.group(g);
    K.cyl(cup, 0.06, 0.15, K.M.glass, [0, 0.075, 0], { r2: 0.07, seg: 24 }); const cw = K.cyl(cup, 0.052, 0.1, wM, [0, 0.055, 0], { r2: 0.06, seg: 24 });
    // seta vermelha (cheiro passa) e X verde (barrado)
    const block = K.group(g, [2 * UR, HY + 0.12, RZ + 0.08]); K.arrow(block, [0.45, 0, 0], [0.08, 0, 0], '#2fb36a', 0.02);
    const guy = K.mascot(sc, [-0.65, F, 0.15], 1.0); guy.root.rotation.y = 0.55;
    return { str, sV, sH, sE, ug, wBot, wBotM, wL, wR, smell, drops, vapor, cup, cw, block, guy, uL, uBot, uR, uH, stack };
  },
  camera(t, O, Kit) {
    const k = (t, pos, look, fov = 50) => ({ t, pos, look, fov });
    const UN = [0.12, 0.66, RZ], RA = [0, F + 0.1, RZ];
    const WIDE = (a, b) => [k(a, [2.7, 2.35, 5.0], [-0.05, 1.5, -0.3], 50), k(b, [2.45, 2.3, 4.7], [-0.05, 1.5, -0.3], 50)];
    const keys = [
      k(0, [0.42, F + 0.62, RZ + 0.75], RA, 50), k(C.segredo - 0.2, [0.34, F + 0.52, RZ + 0.62], RA, 50),                  // gancho: ralo soltando cheiro
      k(C.segredo - 0.17, [0.5, 0.82, RZ + 1.1], UN, 48), k(C.voce - 0.2, [0.35, 0.78, RZ + 0.95], UN, 48),                // promessa: o cano torto com água
      ...WIDE(C.voce - 0.17, C.desce1 - 0.37),                                                                                  // liga o cano reto (mascote aponta)
      k(C.desce1 - 0.34, [0.9, 1.0, RZ + 1.5], [0.45, 0.85, RZ], 50), k(C.sobe - 0.2, [0.75, 0.95, RZ + 1.3], [0.45, 0.85, RZ], 50), // água desce, cheiro sobe
      k(C.sobe - 0.17, [1.7, F + 1.15, RZ + 4.0], [-0.3, F + 0.78, RZ + 0.3], 50), k(C.ai - 0.2, [1.55, F + 1.1, RZ + 3.8], [-0.3, F + 0.78, RZ + 0.3], 50), // cheiro no banheiro
      k(C.ai - 0.17, [0.45, 0.8, RZ + 1.05], UN, 46), k(C.banho - 0.37, [0.3, 0.76, RZ + 0.9], UN, 46),                    // entorta em U
      k(C.banho - 0.34, [0.95, 1.05, RZ + 1.5], [0.4, 0.85, RZ], 50), k(C.fica - 0.2, [0.85, 1.0, RZ + 1.4], [0.4, 0.85, RZ], 50), // água do banho desce
      k(C.fica - 0.17, [0.28, 0.62, RZ + 0.75], [UR, 0.56, RZ], 44), k(C.essa1 - 0.2, [0.2, 0.6, RZ + 0.65], [UR, 0.56, RZ], 44), // fica parada
      k(C.essa1 - 0.17, [-0.25, 0.7, RZ + 0.7], [UR, 0.56, RZ], 44), k(C.cheiro2 - 0.37, [-0.2, 0.66, RZ + 0.6], [UR, 0.56, RZ], 44), // FECHO HÍDRICO
      k(C.cheiro2 - 0.34, [0.8, 0.8, RZ + 1.35], [0.5, 0.6, RZ], 50), k(C.essa2 - 0.2, [0.7, 0.78, RZ + 1.2], [0.5, 0.6, RZ], 50), // cheiro bate e não passa
      k(C.essa2 - 0.17, [0.45, 0.85, RZ + 0.95], [UR, 0.62, RZ], 46), k(C.cano3 - 0.2, [0.05, 0.85, RZ + 0.95], [UR, 0.62, RZ], 46), // SIFÃO (órbita)
      ...WIDE(C.cano3 - 0.17, C.so - 0.05).map((x, i) => (i ? { ...x, t: C.ninguem - 0.2 } : x)),                              // mascote joinha
      k(C.ninguem - 0.17, [0.42, 0.68, RZ + 0.85], [UR, 0.58, RZ], 44), k(C.abre - 0.2, [0.32, 0.65, RZ + 0.72], [UR, 0.58, RZ], 44), // secando
      k(C.abre - 0.17, [0.85, 0.95, RZ + 1.45], [0.4, 0.8, RZ], 50), k(C.fedor - 0.2, [0.75, 0.92, RZ + 1.3], [0.4, 0.8, RZ], 50), // cano abre
      k(C.fedor - 0.17, [1.7, F + 1.15, RZ + 4.0], [-0.3, F + 0.78, RZ + 0.3], 50), k(C.solucao - 0.2, [1.55, F + 1.1, RZ + 3.8], [-0.3, F + 0.78, RZ + 0.3], 50), // fedor volta
      k(C.solucao - 0.17, [0.55, F + 0.75, RZ + 0.95], [0.05, F + 0.25, RZ], 50), k(C.sifao2 - 0.37, [0.45, F + 0.7, RZ + 0.85], [0.05, F + 0.25, RZ], 50), // copo de água
      k(C.sifao2 - 0.34, [0.42, 0.68, RZ + 0.85], [UR, 0.58, RZ], 44), k(C.banheiro2 - 0.37, [0.32, 0.66, RZ + 0.75], [UR, 0.58, RZ], 44), // enche de novo
      ...WIDE(C.banheiro2 - 0.34, DUR),                                                                                         // final com mascote
    ];
    return Kit.camAt(keys, t);
  },
  frame(t, O, K) {
    const { str, sV, sH, sE, ug, wBot, wBotM, wL, wR, smell, drops, vapor, cup, cw, block, guy } = O;
    // fases do cano: U no gancho/promessa e depois do "entorta"; reto entre "você" e "entorta"
    const strPh = t >= C.voce - 0.17 && t < C.entorta + 0.35;
    const out = K.ease(K.prog(t, C.entorta - 0.1, 0.45)), inn = K.ease(K.prog(t, C.entorta + 0.25, 0.55));
    const fade = (grp, a) => grp.traverse((m) => { if (m.material && m.material.transparent && m.material.depthWrite === false) m.material.opacity = 0.5 * a; });
    str.visible = strPh; fade(str, 1 - out);
    ug.visible = !strPh || t >= C.entorta + 0.25; if (t >= C.voce - 0.17 && t < C.entorta + 0.25) ug.visible = false;
    fade(ug, t >= C.voce ? inn : 1);
    // ligar o cano reto: desce do ralo e vai até o esgoto
    if (strPh) { const pv = K.ease(K.prog(t, C.liga - 0.1, 0.8)), ph = K.ease(K.prog(t, C.liga + 0.7, 0.9));
      sV.scale.y = Math.max(pv, 1e-3); sV.position.y = F - (F - HY) * pv / 2; sE.visible = pv > 0.97;
      sH.scale.y = Math.max(ph, 1e-3); sH.position.x = (SX - SR) * ph / 2; sH.visible = ph > 0; }
    // nível da água no U
    let lv = LW;
    if (t >= C.voce) { lv = LOW + (LW - LOW) * K.ease(K.prog(t, C.fica - 0.1, 1.0));
      lv -= (LW - LOW) * K.ease(K.prog(t, C.ninguem, C.abre + 0.2 - C.ninguem));
      lv += (LW - LOW) * K.ease(K.prog(t, C.enche - 0.15, 0.8)); }
    const lg = Math.max(lv - UB, 0); wL.scale.y = wR.scale.y = Math.max(lg, 1e-3); wL.position.y = wR.position.y = UB + lg / 2; wL.visible = wR.visible = lg > 0.002;
    const wo = K.clamp((lv - (UB - UR - PR * 0.2)) / (UR * 0.9), 0, 1); wBot.material.opacity = wo; wBot.visible = wo > 0.02;
    const glowW = Math.max(K.glow(t, C.fecho - 0.15, C.cheiro2 - 0.3), K.glow(t, C.segredo + 0.3, C.voce - 0.3));
    [wL, wR, wBot].forEach((m) => K.highlight(m, glowW * 0.8, '#7fd0ff'));
    const glowU = Math.max(K.glow(t, C.sifao1 - 0.15, C.cano3 + 0.2), K.glow(t, C.curva1 - 0.1, C.banho - 0.4));
    [O.uL, O.uBot, O.uR, O.uH].forEach((m) => K.highlight(m, glowU * 0.7));
    // cheiro: sai do esgoto; passa (reto ou U seco) ou para na água
    const isU = ug.visible, blocked = isU && lv > LW - 0.04 && t >= C.segredo + 0.1;
    const smellOn = t < C.segredo + 0.1 || (t >= C.cheiro1 - 0.1 && t < C.ai + 0.3) || (t >= C.cheiro2 - 0.1 && t < C.essa2 + 0.2) || (t >= C.abre - 0.1 && t < C.solucao + 0.4);
    const path = isU ? SMELL_U : SMELL_STR, stopU = SMELL_U.len(2) - 0.01;
    smell.set((i) => { if (!smellOn) return null; const r1 = (i * 0.618) % 1, r2 = (i * 0.377) % 1;
      let u = (t * 0.22 + r1) % 1; if (t < C.segredo + 0.1) u = 0.62 + ((t * 0.35 + r1) % 1) * 0.38; if (blocked) u = Math.min(u, stopU - r2 * 0.05);
      const [x, y] = path.at(u); const out = Math.max(0, y - F); const sp = out * 0.55;
      return [x + (r2 - 0.5) * (0.04 + sp) + Math.sin(t * 2 + i) * 0.01, y + (blocked ? Math.sin(t * 3 + i) * 0.006 : 0), RZ + (r1 - 0.5) * (0.03 + sp), 0.8 + r2 * 0.6 - out * 0.25]; });
    // água do banho descendo pelo cano (no gancho não)
    const wOn = (t >= C.desce1 - 0.1 && t < C.cheiro1) || (t >= C.banho - 0.3 && t < C.fica + 0.5);
    const wp = isU ? WATER_U : WATER_STR;
    drops.set((i) => { if (!wOn) return null; const r1 = (i * 0.618) % 1, r2 = (i * 0.291) % 1; const u = (t * 0.32 + r1) % 1; const [x, y] = wp.at(u);
      const top = Math.max(0, y - F); return [x + (r2 - 0.5) * (0.03 + top * 0.12), y, RZ + ((i * 0.733) % 1 - 0.5) * (0.03 + top * 0.12), 1]; });
    // vapor saindo da água enquanto seca
    const vOn = t >= C.ninguem && t < C.abre;
    vapor.set((i) => { if (!vOn) return null; const ph = (t * 0.6 + i * 0.618) % 1; const side = i % 2 ? 0 : 2 * UR;
      return [side + ((i * 0.37) % 1 - 0.5) * 0.05, lv + ph * 0.35, RZ + ((i * 0.71) % 1 - 0.5) * 0.05, 1 - ph]; });
    // copo: aparece em cima do ralo e vira
    const cOn = t >= C.jogar - 0.4 && t < C.sifao2 - 0.34; cup.visible = cOn;
    const tilt = K.ease(K.prog(t, C.copo - 0.2, 0.5)); cup.position.set(0.16, F + 0.38, RZ); cup.rotation.z = tilt * 1.9; cw.scale.y = Math.max(1 - K.prog(t, C.copo + 0.2, 0.9), 0.02);
    if (cOn && tilt > 0.6 && t < C.copo + 1.1) drops.set((i) => { const ph = (t * 1.3 + i * 0.618) % 1; return [0.08 - ph * 0.07 + ((i * 0.3) % 1 - 0.5) * 0.02, F + 0.36 - ph * 0.36, RZ + ((i * 0.7) % 1 - 0.5) * 0.03, 1]; });
    block.visible = t >= C.nao - 0.2 && t < C.essa2 - 0.17;
    // mascote (só nos planos abertos)
    const PS = [[0, 'idle'], [C.voce - 0.2, 'point'], [C.sobe - 0.2, 'scared'], [C.cano3 - 0.2, 'thumb'], [C.fedor - 0.2, 'scared'], [C.banheiro2 - 0.4, 'up']];
    let pose = 'idle'; for (const [tt, p] of PS) if (t >= tt) pose = p; guy.pose(pose, t);
    guy.root.visible = (t >= C.voce - 0.17 && t < C.desce1 - 0.37) || (t >= C.sobe - 0.17 && t < C.ai - 0.17) || (t >= C.cano3 - 0.17 && t < C.ninguem - 0.17)
      || (t >= C.fedor - 0.17 && t < C.solucao - 0.17) || t >= C.banheiro2 - 0.34;
  },
  overlay(t, O, OV, K) {
    const w = (a, b) => (t >= a && t < b ? 1 : 0) * K.prog(t, a, 0.2);
    OV.hook('Por que o ralo do banheiro *FEDE*?', K.prog(t, 0, 0.15) * (1 - K.prog(t, C.segredo - 0.45, 0.2)), 0.17);
    OV.label([0.5, 0.95, RZ], 'CANO TORTO', w(C.segredo + 0.6, C.voce - 0.2), '#2fb36a');
    OV.label([0.45, 0.85, RZ], 'CANO RETO', w(C.reto - 0.2, C.desce1 - 0.4), '#8a8f99');
    OV.label([0.4, 1.0, RZ], 'CHEIRO DO ESGOTO', w(C.cheiro1, C.sobe - 0.2), '#7cb342');
    OV.label([-0.1, F + 0.9, RZ + 0.3], 'FEDOR', w(C.sobe, C.ai - 0.2), '#7cb342');
    OV.label([UR, 0.82, RZ], 'CURVA EM U', w(C.curva1, C.banho - 0.4), '#2fb36a');
    OV.label([UR, 0.78, RZ], 'ÁGUA PARADA', w(C.parada - 0.1, C.essa1 - 0.2), '#3f9ee8');
    OV.label([0.55, 0.9, RZ], 'NÃO PASSA', w(C.nao - 0.1, C.essa2 - 0.2), '#2fb36a');
    OV.label([UR, 0.82, RZ], 'SECANDO', w(C.secando - 0.2, C.abre - 0.2), '#ff7a1f');
    OV.label([0.4, 1.0, RZ], 'O CANO ABRIU', w(C.abre - 0.1, C.fedor - 0.2), '#e23b3b');
    OV.label([-0.1, F + 0.9, RZ + 0.3], 'FEDOR DE NOVO', w(C.fedor, C.solucao - 0.2), '#7cb342');
    OV.label([0.1, F + 0.62, RZ], 'UM COPO D\'ÁGUA', w(C.copo - 0.1, C.sifao2 - 0.4), '#3f9ee8');
    OV.label([UR, 0.82, RZ], 'CHEIO DE NOVO', w(C.enche, C.banheiro2 - 0.4), '#2fb36a');
    const nm = (txt, sub, a, b) => OV.name(txt, K.prog(t, a - 0.05, 0.35) * (1 - K.prog(t, b, 0.25)), 0.2, sub);
    nm('FECHO HÍDRICO', 'tampa feita de água', C.fecho, C.cheiro2 - 0.5);
    nm('SIFÃO', 'o cano em U do ralo', C.sifao1, C.so - 0.2);
    OV.confetti(t, K.prog(t, DUR - 1.6, 0.3));
    OV.cta('QUAL A PRÓXIMA? 👇', K.prog(t, DUR - 1.5, 0.35));
  },
};
