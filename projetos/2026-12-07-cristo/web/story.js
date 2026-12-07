// "Cristo Redentor" (~42 s): braços abertos sem nada embaixo (gancho) → estátua de pedra maciça pesaria demais e o braço quebraria no ombro →
// esqueleto oco de CONCRETO ARMADO → cada braço é uma viga presa só no ombro: BALANÇO → o peso puxa a mão, o ferro de cima segura →
// pele de triângulos de PEDRA-SABÃO → para-raios na cabeça e nos braços → 30 m + 8 m de pedestal, 28 m de braço a braço, desde 1931.
// Escala: 1 unidade = 10 m.
const WORDS = await (await fetch('words.json')).json();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const cue = (w, n = 1, end = false) => { let k = 0; for (const x of WORDS) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s; throw new Error('cue não achada: ' + w); };
const DUR = WORDS[WORDS.length - 1].e + 1.5;
const C = {};
const PH = 0.8, SH = 3.42, AT = 1.4, MX = 0.7, MZ = 4.0;   // pedestal, altura do ombro, ponta do braço, mascote no mirante

export default {
  fps: 30, total: Math.ceil(DUR * 30),
  build(K, S) {
    const c = (k, w, n = 1) => (C[k] = cue(w, n));
    c('cada1', 'cada', 1); c('uma1', 'uma', 1); c('macica', 'maciça'); c('pesar', 'pesar'); c('braco_q', 'braços', 2); c('quebrariam', 'quebrariam'); c('solucao', 'solução');
    c('esqueleto', 'esqueleto'); c('concreto1', 'concreto', 1); c('ferro1', 'ferro', 1); c('cada2', 'cada', 2); c('viga', 'viga'); c('balanco', 'balanço'); c('peso', 'peso');
    c('mao', 'mão'); c('ferro2', 'ferro', 2); c('segura', 'segura'); c('por', 'por'); c('pele', 'pele'); c('triangulos', 'triângulos'); c('pedra3', 'pedra-sabão');
    c('como2', 'como', 2); c('raio', 'raio'); c('pararaios', 'para-raios'); c('cabeca', 'cabeça'); c('bracos4', 'braços', 3); c('sao', 'são'); c('estatua2', 'estátua', 2);
    c('pedestal', 'pedestal'); c('b28', '28'); c('abertos', 'abertos'); c('desde', 'desde');
    C.e2 = C.braco_q - 0.35; C.raio2 = C.bracos4;
    const Th = K.THREE, sc = S.scene;
    K.sky(sc);
    const g = K.group(sc);
    // morro (topo plano com mirante), mar e um morro tipo Pão de Açúcar ao longe
    const rockM = K.mat('#7d9b66', { flatShading: true, roughness: 1 });
    K.add(g, new Th.CylinderGeometry(5, 12, 8, 11, 2), rockM, [0, -4, 0], { cast: false, receive: true });
    K.add(g, new Th.CylinderGeometry(12, 16, 3, 11), K.mat('#6c8f58', { flatShading: true }), [0, -9.4, 0], { cast: false });
    const sea = K.add(g, new Th.PlaneGeometry(600, 600), K.mat('#3f8fd0', { roughness: 0.25 }), [0, -9.0, 0], { cast: false }); sea.rotation.x = -Math.PI / 2;
    const loaf = K.add(g, new Th.SphereGeometry(4, 14, 10), K.mat('#7a8f6b', { flatShading: true }), [-16, -8, -34], { cast: false }); loaf.scale.y = 1.7;
    const floorTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = '#b9b3a6'; x.fillRect(0, 0, 256, 256);
      x.fillStyle = '#cfc8b9'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60);
      const t = new Th.CanvasTexture(cv); t.wrapS = t.wrapT = Th.RepeatWrapping; t.repeat.set(10, 10); t.colorSpace = Th.SRGBColorSpace; t.anisotropy = 8; return t; })();
    const pl = K.add(g, new Th.CylinderGeometry(4.98, 4.98, 0.04, 40), K.mat('#ffffff', { map: floorTex, roughness: 0.9 }), [0, 0.0, 0], { cast: false });
    K.add(g, new Th.TorusGeometry(4.97, 0.05, 6, 80), K.mat('#d9d3c4'), [0, 0.03, 0]).rotation.x = Math.PI / 2;   // borda do mirante (baixa)
    // pele de pedra-sabão em triângulos (textura)
    const triTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 512; const x = cv.getContext('2d'); const r = K.rng(3);
      x.fillStyle = '#8e8b7c'; x.fillRect(0, 0, 512, 512); const n = 12, s = 512 / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const up of [0, 1]) { const v = 190 + Math.floor(r() * 30); x.fillStyle = `rgb(${v},${v - 2},${v - 16})`;
        x.beginPath(); if (up) { x.moveTo(i * s + 2, j * s + s - 2); x.lineTo(i * s + s - 2, j * s + s - 2); x.lineTo(i * s + s / 2, j * s + 3); }
        else { x.moveTo(i * s + s / 2 + 2, j * s + 2); x.lineTo(i * s + s + s / 2 - 2, j * s + 2); x.lineTo(i * s + s, j * s + s - 3); } x.fill(); }
      const t = new Th.CanvasTexture(cv); t.wrapS = t.wrapT = Th.RepeatWrapping; t.colorSpace = Th.SRGBColorSpace; t.anisotropy = 8; return t; })();
    const skinM = (rx, ry) => { const t = triTex.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return K.mat('#ffffff', { map: t, roughness: 0.75, transparent: true, opacity: 1 }); };
    const plainStone = K.mat('#d6d1c0', { roughness: 0.8 });
    // pedestal (8 m) em degraus art déco
    K.box(g, [1.15, 0.12, 1.15], plainStone, [0, 0.06, 0]); K.box(g, [0.95, PH - 0.12, 0.95], plainStone, [0, 0.12 + (PH - 0.12) / 2, 0]); K.box(g, [1.05, 0.06, 1.05], plainStone, [0, PH - 0.03, 0]);
    // estátua: pele (some e volta) + esqueleto de concreto armado
    const skin = K.group(g);
    const robe = K.add(skin, new Th.CylinderGeometry(0.29, 0.5, 2.2, 14), skinM(3, 6), [0, PH + 1.1, 0]); robe.scale.z = 0.8;
    const chest = K.add(skin, new Th.CylinderGeometry(0.36, 0.3, 0.6, 14), skinM(2, 1.5), [0, SH - 0.12, 0]); chest.scale.z = 0.72;
    K.add(skin, new Th.CylinderGeometry(0.31, 0.31, 0.07, 14), skinM(2, 0.3), [0, PH + 1.95, 0]).scale.z = 0.82;          // faixa na cintura
    for (const sx of [-1, 1]) K.add(skin, new Th.SphereGeometry(0.15, 14, 10), skinM(1, 1), [sx * 0.33, SH + 0.02, 0]);   // ombros
    K.cyl(skin, 0.085, 0.16, skinM(1, 1), [0, SH + 0.22, 0], { seg: 12 });
    const head = K.add(skin, new Th.SphereGeometry(0.17, 18, 14), skinM(2, 1), [0, SH + 0.42, 0.03]); head.scale.set(0.92, 1.15, 1);
    const hair = K.add(skin, new Th.SphereGeometry(0.185, 18, 14), skinM(2, 1), [0, SH + 0.46, -0.03]); hair.scale.set(1.02, 1.12, 0.95);
    K.add(skin, new Th.SphereGeometry(0.09, 12, 10), skinM(1, 1), [0, SH + 0.31, 0.1]).scale.set(1.1, 0.9, 0.8);          // barba
    K.box(skin, [0.03, 0.06, 0.05], skinM(1, 1), [0, SH + 0.42, 0.2]);
    const armM = skinM(5, 1);
    const arms = [1, -1].map((sx) => { const piv = K.group(skin, [sx * 0.36, SH, 0]);
      K.box(piv, [AT - 0.36, 0.2, 0.22], armM, [sx * (AT - 0.36) / 2, 0, 0]);
      K.box(piv, [AT - 0.62, 0.38, 0.05], armM, [sx * (AT - 0.62) / 2 + sx * 0.05, -0.24, 0.0]);   // manga caída (pano)
      K.box(piv, [0.1, 0.16, 0.16], armM, [sx * (AT - 0.31), 0, 0.02]); K.box(piv, [0.05, 0.06, 0.08], armM, [sx * (AT - 0.3), 0.09, 0.05]);   // mão + polegar
      return piv; });
    const skinMats = []; skin.traverse((m) => { if (m.material && !skinMats.includes(m.material)) skinMats.push(m.material); });
    // trinca no ombro direito (estátua maciça)
    const crk = K.crack(g, [[0.38, SH + 0.11, 0.131], [0.4, SH + 0.05, 0.131], [0.37, SH - 0.0, 0.131], [0.41, SH - 0.06, 0.131], [0.39, SH - 0.11, 0.131]], { r: 0.012, color: '#1e1a17' });
    const sk = K.group(g);
    K.concreteBox(sk, [0.26, SH + 0.3 - PH, 0.26], [0, PH + (SH + 0.3 - PH) / 2, 0]);
    for (let y = PH + 0.3; y < SH - 0.1; y += 0.3) { const r = 0.33 + (0.46 - 0.33) * (1 - (y - PH) / 2.35) - 0.05; K.concreteBox(sk, [r * 1.6, 0.03, r * 1.2], [0, y, 0]); }
    const beam = K.group(sk); K.concreteBox(beam, [2 * AT - 0.12, 0.15, 0.17], [0, SH, 0]);
    const rebar = K.group(sk); const rbM = K.mat('#8a4b2c', { metalness: 0.3, roughness: 0.6 });
    for (const z of [-0.05, 0.05]) { const r = K.cyl(rebar, 0.012, 2 * AT - 0.16, rbM, [0, SH + 0.085, z], { seg: 8 }); r.rotation.z = Math.PI / 2; }
    for (let x = -AT + 0.12; x <= AT - 0.1; x += 0.14) K.box(rebar, [0.012, 0.17, 0.012], rbM, [x, SH, 0.09]);
    // para-raios (pontas metálicas) e raio
    const rodM = K.mat('#cfd3d8', { metalness: 0.85, roughness: 0.25 });
    const rods = [[0, SH + 0.62, 0.02], [AT - 0.3, SH + 0.11, 0.0], [-(AT - 0.3), SH + 0.11, 0.0]].map((p) => { const r = K.cyl(g, 0.008, 0.18, rodM, [p[0], p[1] + 0.09, p[2]], { seg: 8, r2: 0.002 }); return r; });
    const bolt = (to, seed) => { const r = K.rng(seed); const pts = [[to[0] + 1.6, to[1] + 4, to[2] - 1]]; for (let i = 1; i < 7; i++) { const q = i / 7; pts.push([to[0] + 1.6 * (1 - q) + (r() - 0.5) * 0.35, to[1] + 4 * (1 - q), to[2] - (1 - q) + (r() - 0.5) * 0.2]); } pts.push([to[0], to[1] + 0.18, to[2]]);
      const path = new Th.CurvePath(); for (let i = 1; i < pts.length; i++) path.add(new Th.LineCurve3(new Th.Vector3(...pts[i - 1]), new Th.Vector3(...pts[i])));
      return K.add(g, new Th.TubeGeometry(path, 60, 0.025, 6), new Th.MeshBasicMaterial({ color: '#fff7c2' }), [0, 0, 0], { cast: false }); };
    const bolts = [bolt([0, SH + 0.62, 0.02], 7), bolt([AT - 0.3, SH + 0.11, 0], 11)];
    // setas: peso (vermelhas) e o puxão segurado pelo ferro (verdes)
    const heavy = K.group(g); for (const x of [-AT + 0.1, -0.5, 0.5, AT - 0.1]) K.arrow(heavy, [x, SH + 0.55, 0.3], [x, SH + 0.15, 0.3], '#e23b3b', 0.03);
    const pull = K.group(g); K.arrow(pull, [AT - 0.12, SH - 0.1, 0.2], [AT - 0.12, SH - 0.65, 0.2], '#e23b3b', 0.035);
    const hold = K.group(g); K.arrow(hold, [AT - 0.25, SH + 0.2, 0.06], [0.55, SH + 0.2, 0.06], '#2fb36a', 0.028);
    const guy = K.mascot(sc, [MX, 0.02, MZ], 0.42); guy.root.rotation.y = -0.25;
    return { skin, skinMats, arms, crk, sk, beam, rebar, rods, bolts, heavy, pull, hold, guy };
  },
  camera(t, O, Kit) {
    const k = (t, pos, look, fov = 50) => ({ t, pos, look, fov });
    const HERO = (a, b) => [k(a, [1.25, 0.65, 7.2], [0.15, 1.85, 0], 50), k(b, [1.0, 0.6, 6.9], [0.15, 1.85, 0], 50)];
    const RA = [0.62, SH - 0.05, 0];
    const keys = [
      k(0, [1.75, 1.75, 3.0], [0.45, SH, 0], 50), k(C.cada1 - 0.2, [1.55, 1.85, 2.7], [0.45, SH, 0], 50),                         // gancho: braços abertos de baixo
      ...HERO(C.cada1 - 0.17, C.uma1 - 0.2),                                                                                          // braço enorme, nada embaixo (mascote)
      k(C.uma1 - 0.17, [3.9, 1.3, 3.9], [0, 2.1, 0], 50), k(C.e2 - 0.2, [3.6, 1.35, 3.6], [0, 2.1, 0], 50),                          // pedra maciça pesa demais
      k(C.e2 - 0.17, [2.3, 3.0, 2.6], [0.75, SH - 0.1, 0], 46), k(C.solucao - 0.2, [2.05, 3.05, 2.35], [0.75, SH - 0.1, 0], 46),     // braço quebra no ombro
      k(C.solucao - 0.17, [2.7, 2.3, 4.3], [0, 2.3, 0], 50), k(C.cada2 - 0.2, [-1.7, 2.4, 4.5], [0, 2.3, 0], 50),                    // esqueleto de concreto armado (órbita)
      k(C.cada2 - 0.17, [0.75, SH + 0.15, 3.1], RA, 46), k(C.peso - 0.2, [0.62, SH + 0.15, 2.9], RA, 46),                              // BALANÇO
      k(C.peso - 0.17, [1.15, SH + 0.45, 2.75], [0.85, SH - 0.15, 0], 46), k(C.por - 0.2, [1.0, SH + 0.45, 2.6], [0.85, SH - 0.15, 0], 46),                               // peso puxa, ferro segura
      k(C.por - 0.17, [0.7, SH - 0.1, 1.35], [0.45, SH - 0.05, 0], 44), k(C.como2 - 0.2, [0.5, SH - 0.05, 1.15], [0.35, SH - 0.05, 0], 44), // pele de triângulos
      k(C.como2 - 0.17, [2.0, 0.8, 7.2], [0.15, 2.1, 0], 50), k(C.sao - 0.2, [1.8, 0.75, 7.0], [0.15, 2.1, 0], 50),                        // raios (mascote)
      ...HERO(C.sao - 0.17, DUR),                                                                                                     // números + final
    ];
    return Kit.camAt(keys, t);
  },
  frame(t, O, K) {
    const { skin, skinMats, arms, crk, sk, beam, rebar, rods, bolts, heavy, pull, hold, guy } = O;
    // pele: opaca (pedra maciça) → fantasma (mostra o esqueleto) → volta no "pele"
    const ghost = K.ease(K.prog(t, C.solucao + 0.1, 0.6)) * (1 - K.ease(K.prog(t, C.pele - 0.2, 1.4)));
    skinMats.forEach((m) => { m.opacity = 1 - ghost * 0.85; m.depthWrite = ghost < 0.05; });
    sk.visible = ghost > 0.02;
    // braço de pedra quebrando no ombro (só na fase da estátua maciça)
    const brk = t >= C.e2 - 0.17 && t < C.solucao - 0.17 ? K.ease(K.prog(t, C.quebrariam + 0.15, 0.7)) : 0;
    arms[0].rotation.z = -brk * 0.45; crk.set(t >= C.e2 - 0.17 && t < C.solucao - 0.17 ? K.ease(K.prog(t, C.quebrariam - 0.1, 0.35)) : 0);
    heavy.visible = t >= C.pesar - 0.3 && t < C.e2 - 0.17;
    // balanço: braço direito em destaque; peso puxa a mão; o ferro de cima segura
    K.highlight(beam, K.glow(t, C.viga - 0.2, C.peso) * 0.8);
    K.highlight(rebar, K.glow(t, C.ferro2 - 0.2, C.por) * 0.9, '#ff9a3d');
    K.highlight(sk, K.glow(t, C.concreto1 - 0.2, C.cada2 - 0.3) * 0.5);
    pull.visible = t >= C.peso - 0.17 && t < C.por - 0.17; hold.visible = t >= C.ferro2 - 0.1 && t < C.por - 0.17;
    pull.position.y = -0.05 * K.ease(K.prog(t, C.puxa ?? C.peso, 0.6));
    // raios: caem na cabeça e no braço; para-raios brilham
    const hit = (tt) => t >= tt && t < tt + 0.22;
    bolts[0].visible = hit(C.raio + 0.05) || hit(C.cabeca); bolts[1].visible = hit(C.raio2);
    rods.forEach((r, i) => K.highlight(r, Math.max(K.glow(t, C.pararaios - 0.1, C.sao - 0.3), (i === 0 ? (hit(C.raio + 0.05) || hit(C.cabeca)) : hit(C.raio2)) ? 1 : 0), '#fff3a0'));
    // mascote no mirante
    const PS = [[0, 'idle'], [C.cada1 - 0.17, 'pointUp'], [C.como2 - 0.17, 'scared'], [C.sao - 0.2, 'point'], [C.abertos - 0.2, 'thumb'], [C.desde + 0.4, 'up']];
    let pose = 'idle'; for (const [tt, p] of PS) if (t >= tt) pose = p; guy.pose(pose, t);
    guy.root.visible = (t >= C.cada1 - 0.17 && t < C.uma1 - 0.2) || (t >= C.como2 - 0.17 && t < C.sao - 0.2) || t >= C.sao - 0.17;
  },
  overlay(t, O, OV, K) {
    const w = (a, b) => (t >= a && t < b ? 1 : 0) * K.prog(t, a, 0.2);
    OV.hook('Como os braços do *CRISTO* não caem?', K.prog(t, 0, 0.15) * (1 - K.prog(t, C.cada1 - 0.45, 0.2)), 0.17);
    OV.label([0.9, SH - 0.45, 0.15], 'NADA EMBAIXO', w(C.cada1 + 0.6, C.uma1 - 0.2), '#e23b3b');
    OV.label([0, 2.0, 0.45], 'PEDRA MACIÇA', w(C.macica - 0.1, C.pesar - 0.1), '#8a8f99');
    OV.label([0, 2.0, 0.45], 'PESA DEMAIS', w(C.pesar - 0.1, C.e2 - 0.2), '#e23b3b');
    OV.label([0.45, SH + 0.3, 0.15], 'QUEBRA NO OMBRO', w(C.quebrariam, C.solucao - 0.2), '#e23b3b');
    OV.label([AT - 0.12, SH - 0.75, 0.2], 'PESO', w(C.peso, C.por - 0.2), '#e23b3b');
    OV.label([0.9, SH + 0.32, 0.06], 'FERRO SEGURA', w(C.ferro2, C.por - 0.2), '#2fb36a');
    OV.label([0, SH + 0.95, 0], 'PARA-RAIOS', w(C.pararaios - 0.1, C.sao - 0.2), '#f2b705');
    OV.label([0.62, 2.05, 0.3], '30 m DE ESTÁTUA', w(C.sao + 0.2, C.abertos - 0.2), '#2fb36a');
    OV.label([0.62, 0.42, 0.5], '8 m DE PEDESTAL', w(C.pedestal - 0.3, C.abertos - 0.2), '#8a8f99');
    OV.label([0, SH + 0.32, 0.2], '28 m', w(C.b28 - 0.1, C.abertos - 0.2), '#e23b3b');
    OV.label([0, 1.4, 0.45], 'DESDE 1931', w(C.desde - 0.1, DUR - 1.6), '#2fb36a');
    const nm = (txt, sub, a, b) => OV.name(txt, K.prog(t, a - 0.05, 0.35) * (1 - K.prog(t, b, 0.25)), 0.2, sub);
    nm('CONCRETO ARMADO', 'concreto com ferro dentro', C.concreto1, C.cada2 - 0.3);
    nm('BALANÇO', 'viga presa de um lado só', C.balanco, C.peso - 0.25);
    nm('PEDRA-SABÃO', 'pele de triângulos de pedra', C.pedra3, C.como2 - 0.25);
    OV.confetti(t, K.prog(t, DUR - 1.6, 0.3));
    OV.cta('QUAL A PRÓXIMA? 👇', K.prog(t, DUR - 1.5, 0.35));
  },
};
