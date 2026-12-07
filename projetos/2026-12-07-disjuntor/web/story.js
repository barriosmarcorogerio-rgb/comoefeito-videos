// "Disjuntor" (~37 s): disjuntor desarmando (gancho) → ele está salvando a casa → fritadeira, chaleira e micro-ondas na mesma tomada →
// muita corrente no mesmo fio → fio esquenta, capa derrete, FOGO → chave que sente o fio esquentando: DISJUNTOR (vigia) →
// passou do limite, desarma, corrente para → fio da tomada mais grosso que o da lâmpada (2,5 × 1,5 mm²) → desarmou? salvou a casa.
const WORDS = await (await fetch('words.json')).json();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const cue = (w, n = 1, end = false) => { let k = 0; for (const x of WORDS) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s; throw new Error('cue não achada: ' + w); };
const DUR = WORDS[WORDS.length - 1].e + 1.5;
const C = {};
// cozinha: parede do fundo em z = WZ, bancada encostada; tomada com benjamim; eletroduto aparente até o quadro
const WZ = -1.0, TOP = 0.94, OX = 0.35, OY = 1.15, PX = 1.45, PY = 1.55, CY = 2.3, DX = 3.6;
const poly3 = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]));
  const T = L[L.length - 1]; return (u) => { const d = Math.max(0, Math.min(1, u)) * T; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const q = (d - L[i - 1]) / (L[i] - L[i - 1] || 1);
    return [0, 1, 2].map((k) => P[i - 1][k] + (P[i][k] - P[i - 1][k]) * q); }; };
const CZ = WZ + 0.035;   // eixo do eletroduto (encostado na parede)
const DUCT = [[PX, PY + 0.23, CZ], [PX, CY, CZ], [OX, CY, CZ], [OX, OY + 0.06, CZ]];
const APP = [[-1.35, 0.15], [-0.85, 0.12], [-0.2, 0.15]];   // x do aparelho e altura do ponto do cabo
const cordPts = (k) => [[OX - 0.02 + k * 0.02, OY - 0.03, WZ + 0.08], [OX - 0.05 + k * 0.02, TOP + 0.012, WZ + 0.12], [APP[k][0] + 0.1, TOP + 0.012, WZ + 0.14], [APP[k][0], TOP + APP[k][1], WZ + 0.2]];
const AMP = [0, 1, 2].map((k) => poly3([...DUCT, ...cordPts(k)]));

export default {
  fps: 30, total: Math.ceil(DUR * 30),
  build(K, S) {
    const c = (k, w, n = 1) => (C[k] = cue(w, n));
    c('ele1', 'ele', 1); c('voce', 'você'); c('fritadeira', 'fritadeira'); c('chaleira', 'chaleira'); c('micro', 'micro-ondas'); c('tomada1', 'tomada', 1); c('passa', 'passa');
    c('fio2', 'fio', 2); c('esquenta', 'esquenta'); c('capa', 'capa'); c('derrete', 'derrete'); c('pega', 'pega'); c('fogo', 'fogo'); c('solucao', 'solução'); c('chave', 'chave');
    c('sente', 'sente'); c('esse', 'esse'); c('disjuntor2', 'disjuntor', 2); c('vigia', 'vigia'); c('passou', 'passou'); c('limite', 'limite'); c('desarma2', 'desarma', 2);
    c('para', 'para'); c('fio4', 'fio', 4); c('tomada2', 'tomada', 2); c('grosso1', 'grosso', 1); c('lampada', 'lâmpada'); c('grosso2', 'grosso', 2); c('esquentar', 'esquentar');
    c('entao', 'então'); c('desarmou', 'desarmou'); c('salvou', 'salvou');
    C.k1 = C.ele1 - 0.15; C.k8 = C.fio4 - 0.45;
    const Th = K.THREE, sc = S.scene;
    K.neighborhood(sc, { road: false, site: { x0: -2.4, x1: 4.6, z0: -1.4, z1: 1.6 } });
    const g = K.group(sc);
    // piso de cerâmica e paredes pintadas (com rodapé)
    const tileTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d');
      x.fillStyle = '#b9b0a3'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#e8dfd2'; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) x.fillRect(i * 128 + 3, j * 128 + 3, 122, 122);
      const t = new Th.CanvasTexture(cv); t.wrapS = t.wrapT = Th.RepeatWrapping; t.colorSpace = Th.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(6, 4); return t; })();
    K.box(g, [4.4, 0.04, 2.6], K.mat('#ffffff', { map: tileTex, roughness: 0.5 }), [0, 0.02, -0.15], { cast: false });
    const paint = K.mat('#f2e3c6', { roughness: 0.9 });
    K.box(g, [4.4, 2.7, 0.12], paint, [0, 1.35, WZ - 0.06]); K.box(g, [0.12, 2.7, 2.6], paint, [-2.2, 1.35, -0.15]);
    K.box(g, [4.4, 0.08, 0.02], K.mat('#9b7f5e'), [0, 0.08, WZ + 0.01]);
    // bancada: armário branco + tampo de madeira + azulejo atrás
    K.box(g, [2.2, 0.88, 0.6], K.mat('#f4f2ec', { roughness: 0.6 }), [-0.6, 0.48, WZ + 0.32]);
    for (const x of [-1.25, -0.6, 0.05]) { K.box(g, [0.62, 0.78, 0.01], K.mat('#e9e6de', { roughness: 0.6 }), [x, 0.48, WZ + 0.625]); K.box(g, [0.12, 0.02, 0.02], K.mat('#9aa3ad', { metalness: 0.6 }), [x, 0.78, WZ + 0.64]); }
    K.box(g, [2.24, 0.04, 0.64], K.mat('#b07a45', { roughness: 0.6 }), [-0.6, TOP - 0.02, WZ + 0.32]);
    // aparelhos (aparecem quando falados)
    const dark = K.mat('#2a2c31', { roughness: 0.5 });
    const fry = K.group(g, [APP[0][0], TOP, WZ + 0.32]);
    K.cyl(fry, 0.14, 0.3, dark, [0, 0.15, 0], { seg: 28, r2: 0.12 }); K.cyl(fry, 0.12, 0.03, K.mat('#3c3f46'), [0, 0.315, 0], { seg: 28 });
    K.box(fry, [0.16, 0.12, 0.03], K.mat('#3c3f46'), [0, 0.1, 0.135]); K.box(fry, [0.1, 0.025, 0.05], K.mat('#9aa3ad', { metalness: 0.5 }), [0, 0.1, 0.165]);
    K.cyl(fry, 0.02, 0.01, K.mat('#f28a1c'), [0.06, 0.24, 0.12], { seg: 12 }).rotation.x = Math.PI / 2;
    const steel = K.mat('#cfd3d8', { metalness: 0.75, roughness: 0.3 });
    const ket = K.group(g, [APP[1][0], TOP, WZ + 0.32]);
    K.cyl(ket, 0.1, 0.02, dark, [0, 0.01, 0], { seg: 28 }); K.cyl(ket, 0.085, 0.2, steel, [0, 0.12, 0], { seg: 28, r2: 0.095 }); K.cyl(ket, 0.06, 0.03, dark, [0, 0.235, 0], { seg: 24 });
    const hdl = K.add(ket, new Th.TorusGeometry(0.07, 0.014, 10, 20, Math.PI), dark, [-0.09, 0.13, 0]); hdl.rotation.z = Math.PI / 2;
    const sp = K.cyl(ket, 0.018, 0.08, steel, [0.105, 0.17, 0], { r2: 0.01 }); sp.rotation.z = -0.9;
    const mic = K.group(g, [APP[2][0], TOP, WZ + 0.32]);
    K.box(mic, [0.5, 0.3, 0.36], K.mat('#e9e9e6', { roughness: 0.45 }), [0, 0.15, 0]);
    K.box(mic, [0.3, 0.2, 0.01], K.mat('#2b3a46', { roughness: 0.15 }), [-0.07, 0.15, 0.181]); K.box(mic, [0.09, 0.22, 0.01], K.mat('#3c3f46'), [0.18, 0.15, 0.181]);
    for (let i = 0; i < 3; i++) K.box(mic, [0.05, 0.025, 0.01], K.mat('#9aa3ad'), [0.18, 0.21 - i * 0.045, 0.188]);
    const apps = [fry, ket, mic];
    // tomada + benjamim (adaptador em T) + cabos
    K.box(g, [0.09, 0.13, 0.016], K.mat('#f7f7f4', { roughness: 0.4 }), [OX, OY, WZ + 0.008]);
    const benj = K.group(g, [OX, OY, WZ + 0.05]);
    K.box(benj, [0.1, 0.09, 0.06], K.mat('#f1f0ea', { roughness: 0.45 }), [0, 0, 0]);
    const cordM = K.mat('#26282d', { roughness: 0.7 });
    const cords = [0, 1, 2].map((k) => K.add(g, new Th.TubeGeometry(new Th.CatmullRomCurve3(cordPts(k).map((p) => new Th.Vector3(...p))), 40, 0.008, 8), cordM));
    // eletroduto transparente + fio vermelho dentro
    const ductM = K.mat('#d9dde2', { transparent: true, opacity: 0.45, roughness: 0.3, depthWrite: false });
    const dPath = new Th.CurvePath(); for (let i = 1; i < DUCT.length; i++) dPath.add(new Th.LineCurve3(new Th.Vector3(...DUCT[i - 1]), new Th.Vector3(...DUCT[i])));
    K.add(g, new Th.TubeGeometry(dPath, 120, 0.028, 12), ductM, [0, 0, 0], { cast: false });
    const wireM = K.mat('#c0392b', { roughness: 0.5 });
    const wire = K.add(g, new Th.TubeGeometry(dPath, 120, 0.011, 8), wireM);
    for (const p of [[PX, CY, CZ], [OX, CY, CZ]]) K.add(g, new Th.SphereGeometry(0.03, 14, 10), ductM, p, { cast: false });
    // quadro de luz com 4 disjuntores (o 3º é o da cozinha)
    const pan = K.group(g, [PX, PY, WZ]);
    K.box(pan, [0.42, 0.46, 0.08], K.mat('#b8bcc2', { metalness: 0.3, roughness: 0.5 }), [0, 0, 0.04]);
    K.box(pan, [0.36, 0.2, 0.02], K.mat('#3a3e45'), [0, 0, 0.085]);
    const brk = [-0.12, -0.04, 0.04, 0.12].map((x) => { const b = K.group(pan, [x, 0, 0.1]); K.box(b, [0.07, 0.15, 0.05], K.mat('#f4f3ee', { roughness: 0.4 }), [0, 0, 0]);
      const lv = K.group(b, [0, 0, 0.03]); K.box(lv, [0.026, 0.05, 0.03], K.mat('#2b2f36'), [0, 0.025, 0.01]); lv.rotation.x = -0.5; return { b, lv }; });
    const kb = brk[2];
    // bancada de mostruário: 2 fios em corte, enormes (tomada 2,5 mm² × lâmpada 1,5 mm²)
    K.box(g, [1.4, 0.04, 0.8], K.mat('#f4f2ec'), [DX, 0.9, 0]); K.box(g, [1.4, 0.88, 0.8], K.mat('#e2ddd2'), [DX, 0.44, 0]);
    K.box(g, [1.6, 1.4, 0.06], K.mat('#3a6ea5', { roughness: 0.9 }), [DX, 1.6, -0.45]);
    const cu = K.mat('#d9843b', { metalness: 0.75, roughness: 0.3 });
    const mkW = (x, r, col) => { const w = K.group(g, [x, 0.92 + r * 1.35, 0]);
      const ins = K.cyl(w, r * 1.35, 0.6, K.mat(col, { roughness: 0.5 }), [0, 0, -0.08], { seg: 32 }); ins.rotation.x = Math.PI / 2;
      const core = K.cyl(w, r, 0.7, cu.clone(), [0, 0, -0.03], { seg: 32 }); core.rotation.x = Math.PI / 2; return { w, core }; };
    const thick = mkW(DX - 0.32, 0.1, '#c0392b'), thin = mkW(DX + 0.3, 0.1 / Math.sqrt(2.5 / 1.5), '#2f80ed');
    // partículas: corrente (amarelo), fumaça (cinza), fogo (laranja), faísca (branca)
    const amp = K.particles(g, 90, '#ffd23f', 0.012); amp.im.frustumCulled = false;
    const smoke = K.particles(g, 40, '#8d8f94', 0.03); smoke.im.frustumCulled = false;
    const fire = K.particles(g, 60, '#ff7a1f', 0.026); fire.im.frustumCulled = false;
    const spark = K.particles(g, 24, '#fff3a0', 0.006); spark.im.frustumCulled = false;
    const amp2 = K.particles(g, 60, '#ffd23f', 0.02); amp2.im.frustumCulled = false;
    const guy = K.mascot(sc, [0.72, 0, -0.3], 1.0); guy.root.rotation.y = -0.2;
    return { apps, cords, wire, kb, brk, thick, thin, amp, smoke, fire, spark, amp2, guy };
  },
  camera(t, O, Kit) {
    const k = (t, pos, look, fov = 50) => ({ t, pos, look, fov });
    const PAN = [PX, PY, WZ];
    const W = (a, b) => [k(a, [0.75, 1.65, 4.9], [0.15, 1.25, -0.6], 50), k(b, [0.55, 1.6, 4.6], [0.15, 1.25, -0.6], 50)];
    const keys = [
      k(0, [PX + 0.22, PY + 0.12, WZ + 1.0], PAN, 40), k(C.k1 - 0.03, [PX + 0.12, PY + 0.08, WZ + 0.85], PAN, 40),                  // gancho: disjuntor desarma
      ...W(C.k1, C.voce - 0.2),                                                                                                     // salvando a casa (mascote)
      k(C.voce - 0.17, [-0.55, 1.6, 2.6], [-0.55, 1.05, WZ + 0.3], 50), k(C.passa - 0.2, [-0.6, 1.55, 2.4], [-0.55, 1.05, WZ + 0.3], 50), // aparelhos na mesma tomada
      k(C.passa - 0.17, [0.95, 1.7, 1.75], [0.9, 1.75, WZ], 50), k(C.fio2 - 0.2, [0.9, 1.75, 1.55], [0.9, 1.75, WZ], 50),             // muita corrente no fio
      k(C.fio2 - 0.17, [0.7, 2.05, WZ + 0.55], [0.75, 2.28, WZ], 44), k(C.pega - 0.2, [0.62, 2.1, WZ + 0.45], [0.75, 2.28, WZ], 44),   // fio esquenta, capa derrete
      ...W(C.pega - 0.17, C.chave - 0.2),                                                                                           // FOGO (mascote assustado / pensa)
      k(C.chave - 0.17, [PX + 0.3, PY + 0.12, WZ + 1.0], PAN, 40), k(C.passou - 0.2, [PX - 0.18, PY + 0.08, WZ + 0.95], PAN, 40),   // DISJUNTOR (órbita)
      k(C.passou - 0.17, [1.6, 1.6, 3.6], [1.05, 1.35, -0.7], 50), k(C.k8 - 0.2, [1.5, 1.6, 3.4], [1.05, 1.35, -0.7], 50),           // passou do limite: desarma
      k(C.k8 - 0.17, [DX + 0.12, 1.5, 2.0], [DX, 1.05, 0], 46), k(C.entao - 0.2, [DX + 0.04, 1.45, 1.8], [DX, 1.05, 0], 46),          // fios em corte
      ...W(C.entao - 0.17, DUR),                                                                                                    // final
    ];
    return Kit.camAt(keys, t);
  },
  frame(t, O, K) {
    const { apps, cords, wire, kb, brk, thick, thin, amp, smoke, fire, spark, amp2, guy } = O;
    // disjuntor da cozinha: desarma no gancho; religado no "você"; desarma de novo no "desarma"
    const off = (t < C.voce - 0.17 && t >= 0.8) || t >= C.desarma2;
    const flip = t < C.voce ? K.ease(K.prog(t, 0.8, 0.18)) : K.ease(K.prog(t, C.desarma2, 0.18));
    kb.lv.rotation.x = off ? -0.5 + flip * 1.0 : -0.5;
    K.highlight(kb.b, Math.max(K.glow(t, C.sente - 0.1, C.passou - 0.3), K.glow(t, 0.3, C.k1)) * 0.8);
    // aparelhos: aparecem quando falados (pulo curto) — no gancho e no começo ficam fora
    const at = [C.fritadeira, C.chaleira, C.micro];
    apps.forEach((a, i) => { const p = K.ease(K.prog(t, at[i] - 0.1, 0.3)); a.visible = p > 0; a.scale.setScalar(Math.max(p, 1e-3)); });
    cords.forEach((cd, i) => (cd.visible = t >= at[i] + 0.15));
    // fio esquentando (vermelho → laranja → amarelo) e voltando
    const heat = Math.max(K.ease(K.prog(t, C.esquenta - 0.1, 1.5)) * (1 - K.ease(K.prog(t, C.chave - 0.2, 0.6))), K.ease(K.prog(t, C.limite - 0.2, 0.6)) * (1 - K.ease(K.prog(t, C.desarma2 + 0.2, 0.8))) * 0.6);
    wire.material.emissive.set(heat > 0.6 ? '#ffb020' : '#ff4a1a'); wire.material.emissiveIntensity = heat * 0.9;
    // corrente correndo: muita e rápida; para na hora do desarme
    const ampOn = (t >= C.passa - 0.17 && t < C.pega + 0.6) || (t >= C.passou - 0.17 && t < C.desarma2 + 0.05);
    amp.set((i) => { if (!ampOn) return null; const r1 = (i * 0.618) % 1; const u = (t * 0.45 + r1) % 1; const p = AMP[i % 3](u); return [p[0], p[1] + ((i * 0.37) % 1 - 0.5) * 0.008, p[2], 1]; });
    // fumaça e fogo no canto de cima do eletroduto
    const smk = t >= C.capa - 0.1 && t < C.chave;
    smoke.set((i) => { if (!smk) return null; const ph = (t * 0.5 + i * 0.618) % 1; const x0 = OX + 0.1 + ((i * 0.37) % 1) * 0.8;
      return [x0 + Math.sin(t + i) * 0.05 * ph, CY + 0.03 + ph * 0.5, CZ + ((i * 0.71) % 1 - 0.3) * 0.1 * ph, 0.6 + ph * 1.2]; });
    const fOn = t >= C.pega - 0.05 && t < C.chave;
    fire.set((i) => { if (!fOn) return null; const ph = (t * 1.6 + i * 0.618) % 1; const x0 = OX + 0.15 + ((i * 0.37) % 1) * 0.6;
      return [x0 + Math.sin(t * 7 + i) * 0.015, CY + 0.02 + ph * 0.22, CZ + ((i * 0.71) % 1 - 0.5) * 0.04, (1 - ph) * 1.4]; });
    const spOn = (t >= 0.8 && t < 1.15) || (t >= C.desarma2 && t < C.desarma2 + 0.35);
    spark.set((i) => { if (!spOn) return null; const r = K.rng(i * 5 + Math.floor(t * 20)); return [PX + 0.04 + (r() - 0.5) * 0.08, PY + 0.06 + (r() - 0.5) * 0.08, WZ + 0.16 + r() * 0.05, 1]; });
    // fios em corte: corrente passando (no fino, apertada e esquentando)
    const tOn = t >= C.k8 - 0.17;
    const thinHot = K.ease(K.prog(t, C.grosso2 - 0.1, 1.2));
    thin.core.material.emissive && (thin.core.material.emissive.set('#ff5a1a'), thin.core.material.emissiveIntensity = thinHot * 0.7);
    amp2.set((i) => { if (!tOn || t < C.grosso2 - 0.3) return null; const w = i % 2 ? thick : thin; const r = i % 2 ? 0.1 : 0.077;
      const a = (i * 2.39996) % (Math.PI * 2), rr = Math.sqrt(((i * 0.618) % 1)) * r * 0.85; const u = (t * 0.6 + (i * 0.37) % 1) % 1;
      return [w.w.position.x + Math.cos(a) * rr, w.w.position.y + Math.sin(a) * rr, -0.35 + u * 0.7, 1]; });
    // mascote
    const PS = [[0, 'idle'], [C.k1, 'thumb'], [C.pega - 0.2, 'scared'], [C.solucao - 0.1, 'think'], [C.passou - 0.2, 'pointUp'], [C.desarma2, 'thumb'], [C.entao - 0.2, 'shrug'], [C.salvou - 0.2, 'up']];
    let pose = 'idle'; for (const [tt, p] of PS) if (t >= tt) pose = p; guy.pose(pose, t);
    guy.root.visible = (t >= C.k1 && t < C.voce - 0.2) || (t >= C.pega - 0.17 && t < C.chave - 0.2) || (t >= C.passou - 0.17 && t < C.k8 - 0.2) || t >= C.entao - 0.17;
  },
  overlay(t, O, OV, K) {
    const w = (a, b) => (t >= a && t < b ? 1 : 0) * K.prog(t, a, 0.2);
    OV.hook('Por que o disjuntor *DESARMA* sozinho?', K.prog(t, 0, 0.15) * (1 - K.prog(t, C.k1 - 0.3, 0.2)), 0.17);
    OV.label([OX, OY + 0.15, WZ + 0.06], 'MESMA TOMADA', w(C.tomada1 - 0.1, C.passa - 0.2), '#e23b3b');
    OV.label([0.9, CY + 0.12, CZ], 'MUITA CORRENTE', w(C.passa, C.fio2 - 0.2), '#f2b705');
    OV.label([0.75, CY + 0.1, CZ], 'ESQUENTA', w(C.esquenta, C.capa - 0.1), '#ff7a1f');
    OV.label([0.75, CY + 0.1, CZ], 'DERRETE', w(C.capa, C.pega - 0.2), '#e23b3b');
    OV.label([0.7, CY + 0.35, CZ], 'FOGO!', w(C.fogo - 0.1, C.chave - 0.2), '#e23b3b');
    OV.label([PX + 0.04, PY + 0.16, WZ + 0.12], 'SENTE O CALOR', w(C.sente - 0.1, C.esse - 0.1), '#2fb36a');
    OV.label([PX + 0.04, PY + 0.32, WZ + 0.12], 'DESARMOU', w(C.desarma2 + 0.05, C.k8 - 0.2), '#2fb36a');
    OV.label([DX - 0.32, 1.32, 0], 'TOMADA • 2,5 mm²', w(C.tomada2 - 0.1, C.entao - 0.2), '#c0392b');
    OV.label([DX + 0.3, 1.2, 0], 'LÂMPADA • 1,5 mm²', w(C.lampada - 0.1, C.entao - 0.2), '#2f80ed');
    OV.label([DX - 0.32, 0.8, 0.2], 'SEM ESQUENTAR', w(C.esquentar - 0.2, C.entao - 0.2), '#2fb36a');
    const nm = (txt, sub, a, b) => OV.name(txt, K.prog(t, a - 0.05, 0.35) * (1 - K.prog(t, b, 0.25)), 0.2, sub);
    nm('DISJUNTOR', 'vigia que desliga sozinho', C.disjuntor2, C.passou - 0.3);
    OV.confetti(t, K.prog(t, DUR - 1.6, 0.3));
    OV.cta('JÁ VIU ISSO\nNA SUA CASA? 👇', K.prog(t, DUR - 1.5, 0.35));
  },
};
