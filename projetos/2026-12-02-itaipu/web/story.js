// "Itaipu" (~50 s): concreto no rio é levado → canal de desvio (2 km na rocha) → ensecadeiras secam o leito → barragem sobe em blocos →
// água empurra / o peso segura (196 m) → comportas fecham, lago enche → condutos forçados → 20 turbinas → metade 50 Hz (Paraguai), metade 60 Hz (Brasil).
const WORDS = await (await fetch('words.json')).json();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const cue = (w, n = 1, end = false) => { let k = 0; for (const x of WORDS) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s; throw new Error('cue não achada: ' + w); };
const DUR = WORDS[WORDS.length - 1].e + 1.5;

const C = {};
const BED = -2.4, WL = -0.8, RZ = 6, TOPD = 3.0;           // fundo do rio, nível do rio, meia-largura do rio, topo da barragem
const CH = { z0: 8.5, z1: 11.5, x0: -9, x1: 9 };           // canal de desvio na margem direita
const PH = { x0: 3.4, x1: 5.4, top: 0.3 };                 // casa de força (pé da barragem, lado de baixo)

export default {
  fps: 30, total: Math.ceil(DUR * 30),
  build(K, S) {
    const c = (k, w, n = 1) => (C[k] = cue(w, n));
    c('rio1', 'rio?'); c('se', 'se', 2); c('joga', 'joga'); c('leva', 'leva'); c('desvia', 'desvia'); c('canal1', 'canal', 1); c('rocha', 'rocha'); c('esse', 'esse'); c('desvio', 'desvio');
    c('leito', 'leito'); c('sobe', 'sobe'); c('so', 'só'); c('empurrar', 'empurrar'); c('quem', 'quem'); c('peso', 'peso'); c('parede', 'parede'); c('metros', 'metros');
    c('comportas', 'comportas'); c('lago', 'lago'); c('desce', 'desce'); c('condutos', 'condutos'); c('canos', 'canos'); c('gira', 'gira', 1); c('turbinas', 'turbinas'); c('vinte', 'vinte');
    c('segredo', 'segredo', 2); c('metade', 'metade', 1); c('paraguai', 'paraguai'); c('cinquenta', 'cinquenta'); c('outra', 'outra'); c('brasil', 'brasil'); c('sessenta', 'sessenta');
    const T = K.THREE, sc = S.scene, w = K.group(sc); K.sky(w, K.rng(9));
    // texturas: rocha (basalto) e água que corre
    const tex = (draw, rep) => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; draw(cv.getContext('2d'), K.rng(5)); const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    const rockT = tex((g, r) => { g.fillStyle = '#7d5c4a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? 'rgba(95,68,55,.6)' : 'rgba(140,105,85,.45)'; g.fillRect(0, i * 52 + r() * 12, 256, 16 + r() * 14); }
      for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(${90 + r() * 50 | 0},${65 + r() * 35 | 0},${50 + r() * 30 | 0},.8)`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 4 + r() * 8, 3 + r() * 5, r() * 3, 0, 7); g.fill(); } }, [6, 2]);
    const rockM = K.mat('#ffffff', { map: rockT, roughness: 1 });
    const mkWaterT = () => tex((g, r) => { g.fillStyle = '#3d8fd1'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(255,255,255,${0.1 + r() * 0.12})`; g.lineWidth = 3; g.beginPath(); const x = r() * 256, y = r() * 256; g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 5, x + 30, y); g.stroke(); } }, [8, 3]);
    const wT = mkWaterT(), cT = mkWaterT(); cT.repeat.set(4, 1);
    const waterM = K.mat('#ffffff', { map: wT, roughness: 0.45 }), chanM = K.mat('#ffffff', { map: cT, roughness: 0.45 });
    const lakeT = mkWaterT(); lakeT.repeat.set(10, 10); const lakeM = K.mat('#ffffff', { map: lakeT, roughness: 0.4 });
    // terreno: fundo do vale, margens de rocha com grama em cima
    const bank = (x0, x1, z0, z1) => { const g = K.group(w); K.box(g, [x1 - x0, -BED, z1 - z0], rockM, [(x0 + x1) / 2, BED / 2, (z0 + z1) / 2]); K.box(g, [x1 - x0, 0.06, z1 - z0], K.M.grass, [(x0 + x1) / 2, 0.03, (z0 + z1) / 2], { cast: false }); return g; };
    K.box(w, [120, 2, 90], rockM, [0, BED - 1, 0]);
    bank(-60, 60, -45, -RZ); bank(-60, 60, CH.z1, 45); bank(-60, CH.x0, RZ, CH.z1); bank(CH.x1, 60, RZ, CH.z1); bank(-6.5, 6.5, RZ, CH.z0);
    const digs = [bank(CH.x0, CH.x1, CH.z0, CH.z1), bank(CH.x0, -6.5, RZ, CH.z0), bank(6.5, CH.x1, RZ, CH.z0)];
    for (let i = 0; i < 18; i++) { const r = K.rng(30 + i); K.tree(w, [-40 + r() * 26, 0, (i % 2 ? -1 : 1) * (14 + r() * 14)], 1.6 + r() * 0.8); }
    // água: rio (3 trechos), canal, lago
    const wbox = (m, x0, x1, z0, z1) => K.box(w, [x1 - x0, 1, z1 - z0], m, [(x0 + x1) / 2, 0, (z0 + z1) / 2], { cast: false });
    const up = wbox(waterM, -60, -4.5, -RZ, RZ), mid = wbox(waterM, -4.5, 4.5, -RZ, RZ), dn = wbox(waterM, PH.x1 + 0.12, 60, -RZ, RZ);
    const chan = [wbox(chanM, CH.x0, CH.x1, CH.z0, CH.z1), wbox(chanM, CH.x0, -6.5, RZ, CH.z0), wbox(chanM, 6.5, CH.x1, RZ, CH.z0)];
    const lake = wbox(lakeM, -60, -0.85, -45, 45);
    const setW = (m, top) => { const h = Math.max(1e-3, top - BED); m.scale.y = h; m.position.y = BED + h / 2; m.visible = top > BED + 0.01; };
    // ensecadeiras (montes de terra que secam o trecho da obra)
    const dirtM = K.mat('#9b7653'); const coffer = [-4.5, 4.5].map((x) => { const g = K.group(w, [x, 0, 0]); const m = K.add(g, new T.CylinderGeometry(0.7, 1.3, 1, 6, 1), dirtM, [0, 0, 0]); m.rotation.x = Math.PI / 2; m.scale.set(1, 2 * RZ, 1.9); return g; });
    // barragem de gravidade: perfil (face de cima reta, face de baixo inclinada), em blocos que sobem
    const prof = new T.Shape(); prof.moveTo(-0.85, BED); prof.lineTo(3.4, BED); prof.lineTo(0.9, TOPD - 0.3); prof.lineTo(0.9, TOPD); prof.lineTo(-0.85, TOPD); prof.closePath();
    const concM = K.concreteBox(w, [1, 1, 1], [0, -99, 0]).material; concM.map.repeat.set(0.6, 0.6);
    const blockGeo = (d) => { const g = new T.ExtrudeGeometry(prof, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };
    const blocks = []; for (let i = 0; i < 6; i++) { const m = K.add(w, blockGeo(2.0), concM, [0, 0, -RZ + 1 + i * 2]); blocks.push(m); }
    const wings = [[-30, -RZ], [RZ, CH.z0], [CH.z1, 30]].map(([z0, z1]) => K.add(w, blockGeo(z1 - z0), concM, [0, 0, (z0 + z1) / 2]));
    const joints = K.group(w); for (let i = 0; i <= 6; i++) K.box(joints, [0.02, TOPD - BED, 0.04], K.mat('#7f7c76'), [-0.86, (TOPD + BED) / 2, -RZ + i * 2], { cast: false });
    // comportas (aço) fechando o canal
    const gate = K.group(w, [0, 0, (CH.z0 + CH.z1) / 2]); K.box(gate, [0.5, TOPD - BED, CH.z1 - CH.z0], K.mat('#5f7f99', { metalness: 0.6, roughness: 0.35 }), [0, (TOPD + BED) / 2, 0]);
    for (let k = 0; k < 5; k++) K.box(gate, [0.56, 0.08, CH.z1 - CH.z0], K.mat('#47637a', { metalness: 0.6 }), [0, BED + 0.6 + k * 1.05, 0]);
    // condutos forçados (tubos de aço na face de baixo) e casa de força com 20 turbinas
    const pipeM = K.mat('#6d8aa0', { metalness: 0.55, roughness: 0.35 }), pipes = K.group(w); const PZS = [-4.5, -1.5, 1.5, 4.5];
    for (const z of PZS) { const A = new T.Vector3(1.0, TOPD - 0.6, z), B = new T.Vector3(PH.x0 + 0.1, -0.9, z); const m = K.add(pipes, new T.CylinderGeometry(0.32, 0.32, A.distanceTo(B), 24), pipeM); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); }
    const ph = K.group(w); const phM = K.mat('#e9e4d8'); K.box(ph, [PH.x1 - PH.x0, PH.top - BED, 0.2], phM, [(PH.x0 + PH.x1) / 2, (PH.top + BED) / 2, -RZ]); K.box(ph, [PH.x1 - PH.x0, PH.top - BED, 0.2], phM, [(PH.x0 + PH.x1) / 2, (PH.top + BED) / 2, RZ]);
    K.box(ph, [0.2, PH.top - BED, 2 * RZ], phM, [PH.x0, (PH.top + BED) / 2, 0]); const back = K.box(ph, [0.2, PH.top - BED, 2 * RZ], phM, [PH.x1, (PH.top + BED) / 2, 0]);
    const roof = K.box(ph, [PH.x1 - PH.x0 + 0.2, 0.2, 2 * RZ + 0.2], K.mat('#c9c3b6'), [(PH.x0 + PH.x1) / 2, PH.top + 0.1, 0]);
    
    const runners = [], gens = []; const runnerGeo = (() => { const g = new T.Group(); return g; })();
    for (let i = 0; i < 20; i++) { const z = -RZ + 0.3 + i * 0.6; const g = K.group(ph, [(PH.x0 + PH.x1) / 2, -1.55, z]); K.cyl(g, 0.08, 0.5, K.mat('#9aa0a6', { metalness: 0.6 }), [0, 0.15, 0]);
      for (let b = 0; b < 8; b++) { const bl = K.box(g, [0.22, 0.12, 0.03], K.mat('#d2a640', { metalness: 0.6, roughness: 0.3 }), [Math.cos(b / 8 * 6.283) * 0.13, 0, Math.sin(b / 8 * 6.283) * 0.13]); bl.rotation.y = -b / 8 * 6.283; bl.rotation.x = 0.5; }
      runners.push(g); const gen = K.cyl(ph, 0.13, 0.22, K.mat('#9aa0a6', { roughness: 0.5 }), [(PH.x0 + PH.x1) / 2, -0.95, z]); gens.push(gen); }
    // blocos de concreto jogados no rio (o rio leva)
    const cubes = [0, 1, 2, 3].map((i) => K.concreteBox(w, [1.2, 1.2, 1.2], [0, -99, 0]));
    // setas: empurrão da água (vermelhas), peso (verdes), sentido da água no canal (azuis)
    const reds = K.group(w); [-0.2, 1.0, 2.2].forEach((y) => [-3, 0, 3].forEach((z) => K.arrow(reds, [-3.2, y, z], [-1.0, y, z], '#e23b3b', 0.1)));
    const greens = K.group(w); [-3, 0, 3].forEach((z) => K.arrow(greens, [0.2, TOPD + 2.0, z], [0.2, TOPD + 0.2, z], '#2fb36a', 0.12));
    const flows = K.group(w); [-6, -1, 4].forEach((x) => K.arrow(flows, [x - 1.6, 0.4, 10], [x + 1.6, 0.4, 10], '#3fa2ff', 0.14));
    const P = (n, col, s) => { const p = K.particles(w, n, col, s); p.im.frustumCulled = false; return p; };
    const dust = P(70, '#b89a7e', 0.16), splash = P(40, '#bfe6ff', 0.1), pdrops = P(60, '#3fa2ff', 0.12), outflow = P(60, '#bfe6ff', 0.1);
    const guy = K.mascot(sc, [7.2, 0.06, -7.6], 1.0); guy.root.rotation.y = 1.05;
    return { back, digs, up, mid, dn, chan, lake, setW, coffer, blocks, wings, joints, gate, pipes, ph, roof, runners, gens, cubes, reds, greens, flows, dust, splash, pdrops, outflow, wT, cT, lakeT, concM, guy };
  },
  camera(t, O, Kit) {
    const k = (t, pos, look, fov = 50) => ({ t, pos, look, fov });
    const keys = [
      k(0, [9.5, 1.6, -7.5], [2.5, -0.2, 0], 50), k(C.rio1 + 0.45, [10.0, 1.8, -8.0], [2.7, -0.2, 0], 50),                         // gancho: blocos levados
      k(C.rio1 + 0.48, [17, 11, 12], [0, -1.2, 2], 55), k(C.joga - 0.3, [15, 9.5, 10.5], [0, -1.2, 1], 55),                             // vale inteiro
      k(C.joga - 0.27, [9.5, 1.6, -7.5], [2.5, -0.2, 0], 50), k(C.desvia - 0.2, [10.0, 1.9, -8.0], [2.8, -0.2, 0], 50),
      k(C.desvia - 0.17, [9, 15, 22], [0, -1.5, 9], 52), k(C.esse - 0.2, [8, 14, 21], [0, -1.5, 9.5], 52),                       // escavação do canal
      k(C.esse - 0.17, [15, 9, 13], [0, -1.6, 3], 55), k(C.leito - 0.2, [14, 8.5, 12], [0, -1.6, 3], 55),                         // ensecadeiras, leito seco
      k(C.leito - 0.17, [11, 4.5, -5], [0, 0, 1], 50), k(C.so - 0.2, [10, 5, -4], [0, 0.5, 1], 50),                                // barragem sobe
      k(C.so - 0.17, [-11, 4.5, 7], [0, 0.6, 0], 50), k(C.quem - 0.2, [-10, 4.2, 6], [0, 0.6, 0], 50),                             // empurrão da água (lado de cima)
      k(C.quem - 0.17, [12.5, 4.2, -12], [3.0, 0.7, -5.5], 52), k(C.comportas - 0.25, [12, 4.4, -11], [2.5, 0.8, -4.5], 52),     // peso + 196 m + mascote
      k(C.comportas - 0.22, [14, 15, 20], [-3, 0, 4], 55), k(C.desce - 0.25, [12, 14, 18], [-3, 0.5, 4], 55),                       // comportas + lago
      k(C.desce - 0.22, [9.5, 4.0, 6.5], [2.4, 0.3, 1.0], 50), k(C.gira - 0.25, [9.0, 3.6, 5.5], [2.6, 0.0, 1.0], 50),              // condutos
      k(C.gira - 0.22, [5.9, 2.4, 2.4], [4.4, -1.5, 0.3], 46), k(C.segredo - 0.2, [5.8, 2.3, 1.9], [4.4, -1.5, 0.0], 46),          // turbinas de perto
      k(C.segredo - 0.17, [7.8, 4.6, -8.5], [4.4, -1.3, -0.3], 50), k(C.sessenta + 0.6, [8.1, 4.8, -9.0], [4.4, -1.3, -0.3], 50),   // metade e metade
      k(C.sessenta + 0.63, [11.5, 2.2, -4.5], [7.2, 1.0, -7.6], 48), k(DUR, [12, 2.4, -4.0], [7.2, 1.0, -7.6], 48),
    ];
    return Kit.camAt(keys, t);
  },
  frame(t, O, K) {
    const { digs, up, mid, dn, chan, lake, setW, coffer, blocks, wings, joints, gate, pipes, ph, roof, runners, gens, cubes, reds, greens, flows, dust, splash, pdrops, outflow, wT, cT, lakeT, guy } = O;
    wT.offset.x = -t * 0.25; cT.offset.x = -t * 0.35; lakeT.offset.x = -t * 0.02;
    // escavação do canal (a rocha "desce")
    const dg = K.ease(K.prog(t, C.desvia, C.rocha + 0.4 - C.desvia)); digs.forEach((d) => { d.position.y = -dg * (-BED) - (dg > 0.999 ? 5 : 0); });
    const hp = (i) => Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1);
    dust.set((i) => { const p = K.prog(t, C.desvia + (i % 7) * 0.4, 1.0); if (p <= 0 || p >= 1 || t > C.rocha + 0.8) return null; return [CH.x0 + hp(i) * (CH.x1 - CH.x0), -dg * 2.0 + p * 1.6, CH.z0 + hp(i + 3) * 3, 1 - p]; });
    // canal enche depois de cavado; seca quando as comportas fecham
    const chFill = K.ease(K.prog(t, C.rocha, 0.8)) * (1 - K.ease(K.prog(t, C.comportas + 0.4, 1.2)));
    chan.forEach((m) => setW(m, BED + chFill * (WL - BED))); flows.visible = chFill > 0.5 && t < C.leito; flows.position.x = ((t * 1.5) % 1) * 1.5;
    // ensecadeiras e trecho seco
    const cf = K.easeOut(K.prog(t, C.esse, 0.6)); coffer.forEach((g, i) => { g.visible = cf > 0 && t < C.comportas + 0.2; g.position.y = BED + (WL + 0.4 - BED) / 2 - (1 - cf) * 3; g.children[0].scale.y = 2 * RZ; });
    const dry = K.ease(K.prog(t, C.desvio, 1.2)); setW(mid, WL - dry * (WL - BED)); setW(up, WL); setW(dn, WL);
    // barragem sobe em blocos (e as alas nas margens)
    const rise = (i) => K.easeOut(K.prog(t, C.leito + i * 0.22, 0.8)); blocks.forEach((b, i) => { b.position.y = -(1 - rise(i)) * (TOPD - BED + 0.2); });
    wings.forEach((b, i) => { b.position.y = -(1 - rise(i === 1 ? 6 : 2 + i)) * (TOPD + 0.3); }); joints.visible = rise(5) > 0.99;
    blocks.forEach((b) => K.highlight(b, 0.4 * K.glow(t, C.quem, C.metros + 0.9))); wings.forEach((b) => K.highlight(b, 0.4 * K.glow(t, C.quem, C.metros + 0.9)));
    // comportas fecham o canal, lago enche
    const gp = K.ease(K.prog(t, C.comportas, 0.6)); gate.position.y = (1 - gp) * 6; gate.visible = gp > 0;
    const lk = K.ease(K.prog(t, C.lago - 0.3, 1.6)); setW(lake, WL + lk * (TOPD - 0.5 - WL)); lake.visible = lk > 0.01;
    // empurrão e peso
    reds.visible = t >= C.empurrar - 0.3 && t < C.quem + 0.6; reds.position.x = ((t * 1.4) % 1) * 0.5;
    greens.visible = t >= C.peso - 0.3 && t < C.comportas - 0.2; greens.position.y = -((t * 1.3) % 1) * 0.5;
    // blocos de concreto jogados no rio são levados
    const throwOn = t < C.se - 0.4 || (t >= C.joga - 0.3 && t < C.desvia);
    cubes.forEach((m, i) => { if (!throwOn) { m.visible = false; return; } const t0 = t < C.se ? 0 : C.joga - 0.3; const ph = ((t - t0) * 0.55 + i * 0.25) % 1; m.visible = true;
      const fall = Math.min(1, ph * 4); const x = 0.5 + Math.max(0, ph - 0.25) * 9, y = 2.5 - fall * fall * (2.5 - (WL - 0.2)) - Math.max(0, ph - 0.25) * 0.6; m.position.set(x, y, -2.4 + i * 1.6); m.rotation.set(ph * 4 + i, ph * 2, ph * 3); });
    splash.set((i) => { if (!throwOn) return null; const t0 = t < C.se ? 0 : C.joga - 0.3; const j = i % 4, ph = ((t - t0) * 0.55 + j * 0.25) % 1; const q = (ph - 0.25) / 0.15; if (q < 0 || q > 1) return null; const a = i * 1.7;
      return [0.5 + Math.cos(a) * q * 0.9, WL + Math.sin(q * Math.PI) * 0.8, -2.4 + j * 1.6 + Math.sin(a) * q * 0.9, 1 - q]; });
    // água descendo nos condutos (gotas na frente do tubo) e saindo da casa de força
    const flowOn = t >= C.desce - 0.2;
    pdrops.set((i) => { if (!flowOn) return null; const z = [-4.5, -1.5, 1.5, 4.5][i % 4], ph = (t * 0.9 + i * 0.061) % 1; return [1.0 + ph * (PH.x0 - 1.0), TOPD - 0.6 - ph * (TOPD + 0.3), z + 0.34, 1]; });
    outflow.set((i) => { if (!flowOn) return null; const ph = (t * 1.2 + i * 0.077) % 1; return [PH.x1 + 0.1 + ph * 2.5, WL + 0.05 + Math.sin(ph * 3) * 0.15, -RZ + 0.5 + (i % 12) * 0.95, 1 - ph]; });
    // casa de força: sem telhado na hora das turbinas; turbinas giram (50 Hz mais devagar, 60 Hz mais rápido)
    roof.visible = t < C.gira - 0.22; O.back.visible = roof.visible; ph.visible = t >= C.leito + 1.0; pipes.visible = t >= C.leito + 1.4;
    runners.forEach((r, i) => { r.rotation.y = t * (flowOn ? (i < 10 ? 5 : 6) : 0); });
    const half = t >= C.metade - 0.1; gens.forEach((g, i) => { if (half) g.material.color.set(i < 10 ? '#d64545' : '#2fb36a'); g.material.emissive.set(i < 10 ? '#ff4040' : '#3cff8a'); g.material.emissiveIntensity = half ? 0.35 * K.ease(K.prog(t, i < 10 ? C.metade : C.outra, 0.5)) : 0; });
    runners.forEach((r) => K.highlight(r, 0.35 * K.glow(t, C.turbinas, C.vinte + 1.0)));
    K.highlight(O.pipes, 0.4 * K.glow(t, C.condutos, C.canos + 2.0));
    // mascote (margem esquerda, ao lado da barragem)
    const PS = [[0, 'scared'], [C.se - 0.4, 'think'], [C.leva - 0.2, 'scared'], [C.desvia, 'point'], [C.sobe, 'thumb'], [C.so, 'shrug'], [C.quem, 'pointUp'], [C.comportas, 'point'],
      [C.desce, 'think'], [C.turbinas, 'thumb'], [C.segredo, 'think'], [C.paraguai, 'point'], [C.sessenta, 'up']];
    let pose = 'idle'; for (const [tt, p] of PS) if (t >= tt) pose = p; guy.pose(pose, t);
    guy.root.visible = (t >= C.rio1 + 0.48 && t < C.joga - 0.27) || (t >= C.quem - 0.17 && t < C.comportas - 0.22) || t >= C.sessenta + 0.63;
  },
  overlay(t, O, OV, K) {
    const w = (a, b) => (t >= a && t < b ? 1 : 0) * K.prog(t, a, 0.2);
    OV.hook('Como se constrói uma *barragem* no meio de um rio?', K.prog(t, 0, 0.15) * (1 - K.prog(t, C.rio1 + 0.35, 0.2)), 0.17);
    OV.label([5.0, 0.8, 0], 'O RIO LEVA', w(C.leva - 0.2, C.desvia - 0.2), '#e23b3b');
    OV.label([0, 0.6, 10], '2 KM NA ROCHA', w(C.canal1, C.esse - 0.2), '#7d5c4a', 64);
    OV.label([2.0, 2.6, 0], 'LEITO SECO', w(C.leito - 0.15, C.so - 0.2), '#e2cf9a');
    OV.label([-2.4, 3.4, 0], 'FORÇA GIGANTE', w(C.empurrar, C.quem - 0.2), '#e23b3b', 64);
    OV.label([0.5, TOPD + 0.6, -3], '196 METROS', w(C.parede, C.comportas - 0.25), '#2fb36a');
    OV.label([0, TOPD + 0.4, 10], 'COMPORTAS', w(C.comportas, C.lago - 0.1), '#5f7f99', 64);
    OV.label([-12, TOPD, 4], 'O LAGO ENCHE', w(C.lago, C.desce - 0.25), '#3fa2ff', 64);
    OV.label([4.4, 0.6, 0.6], 'SÃO 20', w(C.vinte - 0.1, C.segredo - 0.2), '#d2a640');
    OV.label([4.4, 0.8, -4.2], 'PARAGUAI · 50 Hz', w(C.paraguai - 0.1, DUR - 1.6), '#d64545', 60);
    OV.label([4.4, 0.8, 3.0], 'BRASIL · 60 Hz', w(C.brasil - 0.2, DUR - 1.6), '#2fb36a', 60);
    const nm = (txt, sub, a, b) => OV.name(txt, K.prog(t, a - 0.05, 0.35) * (1 - K.prog(t, b, 0.25)), 0.2, sub);
    nm('CANAL DE DESVIO', 'um caminho novo pro rio', C.esse + 0.4, C.leito - 0.2); nm('CONDUTOS FORÇADOS', 'canos que levam a água', C.condutos, C.gira - 0.3);
    nm('TURBINAS', 'rodas que fazem a energia', C.turbinas, C.vinte - 0.15);
    OV.confetti(t, K.prog(t, DUR - 1.6, 0.3));
    OV.cta('QUAL A PRÓXIMA? 👇', K.prog(t, DUR - 1.5, 0.35));
  },
};
