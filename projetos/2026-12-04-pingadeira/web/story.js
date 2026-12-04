// "Pingadeira" (~39 s): parede com "bigode" preto embaixo da janela (gancho) → chuva escorre do vidro pela parede, sujeira e mofo nos cantos →
// peitoril de pedra saindo da parede, inclinado → a gota gruda por baixo e volta pra parede → sulco embaixo da ponta (PINGADEIRA) → gota cai longe → parede limpa.
const WORDS = await (await fetch('words.json')).json();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const cue = (w, n = 1, end = false) => { let k = 0; for (const x of WORDS) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s; throw new Error('cue não achada: ' + w); };
const DUR = WORDS[WORDS.length - 1].e + 1.5;
const C = {};
// parede (frente em z = 0.08), vão da janela, peitoril (parte de fora: 0,16 m para fora da parede)
const WW = 3.2, WH = 2.8, T = 0.16, FZ = T / 2, OX = 0.6, OY0 = 1.0, OY1 = 2.2, TH = 0.045, OUT = 0.16, SLOPE = 0.15, GZ0 = 0.095, GZ1 = 0.127;

export default {
  fps: 30, total: Math.ceil(DUR * 30),
  build(K, S) {
    const c = (k, w, n = 1) => (C[k] = cue(w, n));
    c('segredo', 'segredo'); c('chuva', 'chuva', 1); c('vidro', 'vidro'); c('sujeira', 'sujeira'); c('mofo', 'mofo'); c('cada', 'cada'); c('mancha', 'mancha');
    c('entao', 'então'); c('peitoril', 'peitoril'); c('pedra', 'pedra', 1); c('fora', 'fora'); c('ela', 'ela', 1); c('inclinada', 'inclinada'); c('so', 'só');
    c('teimosa', 'teimosa'); c('gruda', 'gruda'); c('volta', 'volta'); c('solucao', 'solução'); c('sulco', 'sulco', 1); c('pingadeira', 'pingadeira');
    c('corta', 'corta'); c('chega', 'chega'); c('cai', 'cai'); c('limpa', 'limpa'); c('bigode2', 'bigode', 2);
    const Th = K.THREE, sc = S.scene;
    K.neighborhood(sc, { roadZ: 13, site: { x0: -2.4, x1: 2.4, z0: -2.4, z1: 2.2 } }); sc.traverse((m) => { if (m.isMesh) m.castShadow = false; });   // sombra de árvore na parede parecia mancha
    const g = K.group(sc);
    // calçada na frente da parede
    K.box(g, [WW + 0.6, 0.04, 1.6], K.mat('#bdb8ae', { roughness: 0.95 }), [0, 0.02, 0.8], { cast: false });
    // parede rebocada (4 blocos em volta do vão) + paredes laterais e beiral de telha
    const paint = K.mat('#f2e7cd', { roughness: 0.9 });
    K.box(g, [WW, OY0 - TH, T], paint, [0, (OY0 - TH) / 2, 0]);
    K.box(g, [WW, WH - OY1, T], paint, [0, (OY1 + WH) / 2, 0]);
    for (const s of [-1, 1]) K.box(g, [(WW / 2 - OX), OY1 - OY0 + TH, T], paint, [s * (OX + (WW / 2 - OX) / 2), (OY0 - TH + OY1) / 2, 0]);
    for (const s of [-1, 1]) K.box(g, [T, WH, 2.2], paint, [s * (WW / 2 - T / 2), WH / 2, -1.1 + FZ]);
    K.box(g, [WW + 0.5, 0.1, 2.9], K.M.tile, [0, WH + 0.05, -0.9]); K.box(g, [WW + 0.5, 0.06, 0.06], K.M.tileDark, [0, WH, 0.52]);
    // reboco "rente" (sem peitoril) que preenche o fundo do vão antes da pedra
    const filler = K.box(g, [2 * OX, TH, T], paint, [0, OY0 - TH / 2, 0]);
    // janela: moldura branca + vidro, no meio da espessura da parede
    const win = K.group(g, [0, (OY0 + OY1) / 2, -0.01]); const fw = 2 * OX - 0.02, fh = OY1 - OY0;
    for (const [w, h, x, y] of [[fw, 0.06, 0, fh / 2 - 0.03], [fw, 0.06, 0, -fh / 2 + 0.03], [0.06, fh, -fw / 2 + 0.03, 0], [0.06, fh, fw / 2 - 0.03, 0], [0.04, fh, 0, 0]]) K.box(win, [w, h, 0.1], K.M.white, [x, y, 0]);
    K.box(win, [fw - 0.08, fh - 0.08, 0.02], K.M.glass, [0, 0, -0.01], { cast: false });
    // mancha "bigode": textura pintada (dois escorridos dos cantos + véu de sujeira + pontinhos de mofo)
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; { const x = cv.getContext('2d'); const r = K.rng(9);
      const px = (m) => (m + 0.85) / 1.7 * 512;
      const gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, 'rgba(70,70,62,.45)'); gr.addColorStop(0.6, 'rgba(70,70,62,.12)'); gr.addColorStop(1, 'rgba(70,70,62,0)');
      x.fillStyle = gr; x.fillRect(px(-OX - 0.05), 0, px(OX + 0.05) - px(-OX - 0.05), 512);
      for (const s of [-1, 1]) for (let k = 0; k < 22; k++) {                       // escorridos finos saindo dos cantos ("bigode")
        const xs = px(s * (OX - 0.3 + r() * 0.36)), len = 160 + r() * 330, wd = 3 + r() * 7; x.strokeStyle = `rgba(28,30,24,${0.35 + r() * 0.45})`; x.lineWidth = wd; x.lineCap = 'round';
        x.beginPath(); x.moveTo(xs, 2); let xx = xs; for (let y = 2; y < len; y += 24) { xx += s * (0.5 + r() * 2.5) + (r() - 0.5) * 3; x.lineTo(xx, y); } x.stroke(); }
      for (let k = 0; k < 120; k++) { const s = r() < 0.5 ? -1 : 1; x.fillStyle = `rgba(25,40,25,${0.45 + r() * 0.45})`; x.beginPath(); x.arc(px(s * (OX - 0.12 + r() * 0.2)), 4 + r() * 110, 2 + r() * 6, 0, 7); x.fill(); }
      const t = document.createElement('canvas'); t.width = t.height = 512; const tg = t.getContext('2d'); tg.filter = 'blur(1.5px)'; tg.drawImage(cv, 0, 0); x.clearRect(0, 0, 512, 512); x.drawImage(t, 0, 0); }
    const stT = new Th.CanvasTexture(cv); stT.colorSpace = Th.SRGBColorSpace;
    const stM = new Th.MeshStandardMaterial({ map: stT, transparent: true, depthWrite: false, roughness: 1, opacity: 1 });
    const stain = K.add(g, new Th.PlaneGeometry(1.7, OY0 - TH - 0.06), stM, [0, (OY0 - TH + 0.06) / 2, FZ + 0.003], { cast: false });
    // peitoril de pedra (granito cinza): parte de dentro (no vão) + parte de fora inclinada com o sulco por baixo
    const gv = document.createElement('canvas'); gv.width = gv.height = 256; { const x = gv.getContext('2d'); const r = K.rng(3); x.fillStyle = '#8e9097'; x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 900; i++) { const v = r(); x.fillStyle = v < 0.45 ? 'rgba(55,56,62,.7)' : v < 0.8 ? 'rgba(200,200,205,.7)' : 'rgba(150,120,110,.6)'; x.beginPath(); x.ellipse(r() * 256, r() * 256, 2 + r() * 4, 1.5 + r() * 3, r() * 3, 0, 7); x.fill(); } }
    const gT = new Th.CanvasTexture(gv); gT.wrapS = gT.wrapT = Th.RepeatWrapping; gT.repeat.set(3, 0.5); gT.colorSpace = Th.SRGBColorSpace;
    const stone = K.mat('#ffffff', { map: gT, roughness: 0.35, metalness: 0.05 });
    const sill = K.group(g, [0, 0, 0]);
    K.box(sill, [2 * OX - 0.004, TH, T], stone, [0, OY0 - TH / 2, 0]);
    const outer = K.group(sill, [0, OY0, FZ]); outer.rotation.x = SLOPE;
    const SW = 2 * OX + 0.2;
    K.box(outer, [SW, 0.028, OUT], stone, [0, -0.014, OUT / 2]);
    K.box(outer, [SW, TH - 0.028, GZ0], stone, [0, -0.028 - (TH - 0.028) / 2, GZ0 / 2]);
    K.box(outer, [SW, TH - 0.028, OUT - GZ1], stone, [0, -0.028 - (TH - 0.028) / 2, (GZ1 + OUT) / 2]);
    const gFill = K.box(outer, [SW, TH - 0.028, GZ1 - GZ0], stone, [0, -0.028 - (TH - 0.028) / 2, (GZ0 + GZ1) / 2]);
    const gDark = K.box(outer, [SW - 0.002, 0.004, GZ1 - GZ0 - 0.002], K.mat('#1c1d22', { roughness: 1 }), [0, -0.03, (GZ0 + GZ1) / 2], { cast: false });
    // gotas da janela, chuva e respingo
    const drops = K.particles(g, 26, '#3fa2ff', 0.026); drops.im.frustumCulled = false;
    const rain = K.particles(g, 170, '#7cc4ff', 0.014); rain.im.frustumCulled = false;
    // setas
    const redA = K.group(g); K.arrow(redA, [0.35, OY0 - 0.12, 0.3], [0.35, OY0 - 0.12, 0.13], '#e23b3b', 0.012);
    const grnA = K.group(g); K.arrow(grnA, [0.35, OY0 + 0.07, 0.1], [0.35, OY0 + 0.04, 0.27], '#2fb36a', 0.012);
    const grnB = K.group(g); K.arrow(grnB, [0.35, OY0 - 0.2, 0.27], [0.35, OY0 - 0.62, 0.27], '#2fb36a', 0.016);
    const guy = K.mascot(sc, [0.55, 0.04, 1.2], 1.0); guy.root.rotation.y = -0.3;
    return { filler, win, stain, stM, sill, outer, gFill, gDark, drops, rain, redA, grnA, grnB, guy };
  },
  camera(t, O, Kit) {
    const k = (t, pos, look, fov = 50) => ({ t, pos, look, fov });
    const W = (t) => k(t, [0.4, 1.3, 5.3], [0.25, 1.1, 0], 50), W2 = (t) => k(t, [-0.1, 1.3, 5.0], [0.25, 1.1, 0], 50);
    const keys = [
      k(0, [0.5, 0.95, 2.3], [0.45, 0.75, 0], 50), k(C.segredo - 0.2, [0.48, 0.95, 1.95], [0.45, 0.77, 0], 50),                         // gancho: bigode em close
      k(C.segredo - 0.17, [0.95, 1.35, 1.35], [0.35, 1.1, 0], 46), k(C.chuva - 0.2, [0.85, 1.3, 1.2], [0.35, 1.08, 0], 46),   // gotas escorrendo do vidro
      W(C.chuva - 0.17), W2(C.sujeira - 0.2),                                                                                 // chuva (geral com mascote)
      k(C.sujeira - 0.17, [0.95, 0.85, 1.25], [0.5, 0.72, 0.05], 48), k(C.cada - 0.2, [0.85, 0.8, 1.1], [0.5, 0.7, 0.05], 48), // sujeira e mofo no canto
      W(C.cada - 0.17), W2(C.entao - 0.2),
      k(C.entao - 0.17, [1.3, 1.45, 1.45], [0.25, 1.0, 0.1], 46), k(C.ela - 0.2, [1.15, 1.4, 1.3], [0.25, 1.0, 0.1], 46),    // peitoril entra
      k(C.ela - 0.17, [1.75, 1.08, 0.42], [0.3, 1.0, 0.14], 42), k(C.so - 0.2, [1.7, 1.06, 0.4], [0.3, 0.99, 0.14], 42),      // de lado: inclinado
      k(C.so - 0.17, [1.25, 0.78, 0.75], [0.4, 0.95, 0.12], 44), k(C.solucao - 0.2, [1.15, 0.76, 0.7], [0.4, 0.94, 0.12], 44), // por baixo: gota volta
      W(C.solucao - 0.17), W2(C.sulco + 0.25),                                                                                // solução (mascote)
      k(C.sulco + 0.28, [1.25, 0.9, 0.5], [0.66, 0.96, 0.18], 36), k(C.chega - 0.2, [1.18, 0.9, 0.46], [0.66, 0.96, 0.18], 36),  // sulco por baixo
      k(C.chega - 0.17, [1.75, 0.95, 0.62], [0.3, 0.72, 0.16], 44), k(C.limpa - 0.6, [1.7, 0.95, 0.6], [0.3, 0.72, 0.16], 44), // de lado: cai longe
      W(C.limpa - 0.57), W2(DUR),
    ];
    return Kit.camAt(keys, t);
  },
  frame(t, O, K) {
    const { filler, stain, stM, sill, outer, gFill, gDark, drops, rain, redA, grnA, grnB, guy } = O;
    // peitoril desliza de frente; sulco aparece (é "cortado") na hora do "sulco"
    const sp = K.ease(K.prog(t, C.peitoril - 0.15, 0.6)); sill.visible = sp > 0; sill.position.z = (1 - sp) * 1.4; filler.visible = sp <= 0;
    K.highlight(sill, 0.45 * K.glow(t, C.peitoril, C.ela));
    const groove = t >= C.sulco; gFill.visible = !groove; gDark.visible = groove; K.highlight(gDark, 0.8 * K.glow(t, C.sulco, C.chega), '#ffd23f');
    // mancha: cheia no gancho; some na "chuva" e cresce de novo; continua com peitoril sem sulco; some no fim
    let st = 1; if (t >= C.chuva - 0.17) st = K.ease(K.prog(t, C.vidro, C.mancha + 0.4 - C.vidro)); if (t >= C.cai) st *= 1 - K.ease(K.prog(t, C.limpa - 0.6, 1.2));
    stM.opacity = st; stain.visible = st > 0.01;
    // gotas: caminho em 3 modos (sem peitoril / peitoril sem sulco / com sulco)
    const mode = sp < 1 ? 0 : groove ? 2 : 1; const cS = Math.cos(SLOPE), sS = Math.sin(SLOPE);
    const loc = (x, y, z) => [x, OY0 + y * cS - z * sS, FZ + y * sS + z * cS];   // ponto no peitoril de fora (inclinado) → mundo
    const L = (a, b, k) => a.map((v, j) => v + (b[j] - v) * k);
    drops.set((i) => {
      if (t < 0.0 || (mode === 0 && t >= C.peitoril - 0.2 && t < C.peitoril + 0.5)) return null;
      const ph = (t * 0.36 + i / 26) % 1; const u = (i * 0.381) % 1; const x0 = (u < 0.5 ? -0.5 + u * 0.88 : 0.06 + (u - 0.5) * 0.88); const R = 0.026;
      const pg = [x0, OY1 - 0.15, 0.018], pb = [x0, OY0 + 0.12, 0.018];
      if (ph < 0.35) return L(pg, pb, ph / 0.35);                                  // desce o vidro
      if (mode === 0) { const s = Math.sign(x0) || 1, xe = s * (OX - 0.03);
        if (ph < 0.4) return L(pb, [x0, OY0 + 0.12, FZ + R + 0.005], (ph - 0.35) / 0.05);
        return L([x0, OY0 + 0.12, FZ + R + 0.005], [xe + s * 0.05, 0.08, FZ + R + 0.005], (ph - 0.4) / 0.6); }     // escorre pra o canto e desce a parede
      if (ph < 0.39) return L(pb, [x0, OY0 + 0.12, 0.075], (ph - 0.35) / 0.04);
      if (ph < 0.42) return L([x0, OY0 + 0.12, 0.075], [x0, OY0 + R + 0.005, 0.075], (ph - 0.39) / 0.03);
      if (ph < 0.6) return L([x0, OY0 + R + 0.005, 0.075], loc(x0, R + 0.004, OUT - 0.01), (ph - 0.42) / 0.18);   // corre pra frente em cima da pedra
      const bot = -TH - R - 0.003;
      if (ph < 0.66) { const a = (ph - 0.6) / 0.06 * Math.PI; return loc(x0, (R + 0.004 + bot) / 2 + Math.cos(a) * (R + 0.004 - bot) / 2, OUT + Math.sin(a) * (R + 0.01)); }  // dobra a ponta
      if (mode === 1) {
        if (ph < 0.82) return loc(x0, bot, OUT - (ph - 0.66) / 0.16 * (OUT - R - 0.004));                         // gruda e volta por baixo
        const p0 = loc(x0, bot, R + 0.004); return L(p0, [x0, 0.08, p0[2]], (ph - 0.82) / 0.18);                 // desce a parede
      }
      const zg = GZ1 + 0.012; if (ph < 0.72) return loc(x0, bot, OUT - (ph - 0.66) / 0.06 * (OUT - zg));          // chega no sulco
      const p0 = loc(x0, bot, zg); const f = (ph - 0.72) / 0.28; if (f > 0.97) return null; return [x0, p0[1] - f * f * (p0[1] - 0.07), p0[2]];   // cai longe
    });
    rain.set((i) => { const ph = (t * 1.6 + i * 0.618) % 1; return [-2.6 + ((i * 0.737) % 1) * 5.2, 3.6 - ph * 3.6, 2.0 + ((i * 0.291) % 1) * 2.4]; });
    // setas: verde em cima da pedra (água corre pra frente), vermelha embaixo (gota volta), verde cai longe
    grnA.visible = t >= C.inclinada - 0.1 && t < C.so - 0.17; redA.visible = t >= C.gruda - 0.1 && t < C.solucao - 0.17; grnB.visible = t >= C.cai - 0.4 && t < C.limpa - 0.57;
    // mascote
    const PS = [[0, 'scared'], [C.chuva - 0.2, 'shrug'], [C.cada - 0.2, 'scared'], [C.entao, 'point'], [C.solucao - 0.2, 'think'], [C.sulco, 'point'], [C.limpa - 0.6, 'up']];
    let pose = 'idle'; for (const [tt, p] of PS) if (t >= tt) pose = p; guy.pose(pose, t);
    guy.root.visible = (t >= C.chuva - 0.17 && t < C.sujeira - 0.2) || (t >= C.cada - 0.17 && t < C.entao - 0.2) || (t >= C.solucao - 0.17 && t < C.sulco + 0.25) || t >= C.limpa - 0.57;
  },
  overlay(t, O, OV, K) {
    const w = (a, b) => (t >= a && t < b ? 1 : 0) * K.prog(t, a, 0.2);
    OV.hook('Por que essa parede fica com um *BIGODE* preto?', K.prog(t, 0, 0.15) * (1 - K.prog(t, C.segredo - 0.1, 0.2)), 0.17);
    OV.label([0, 1.5, 0.3], 'MOFO', w(C.mofo, C.cada - 0.2), '#3a5a3a');
    OV.label([0.3, 1.6, 0.3], 'INCLINADA', w(C.inclinada, C.so - 0.2), '#2fb36a');
    OV.label([0.3, 1.4, 0.3], 'VOLTA PRA PAREDE', w(C.volta - 0.1, C.solucao - 0.2), '#e23b3b', 64);
    OV.label([0.3, 1.35, 0.3], 'CAI LONGE', w(C.cai - 0.1, C.limpa - 0.6), '#2fb36a');
    OV.label([0, 2.55, 0.3], 'PAREDE LIMPA', w(C.limpa - 0.2, DUR - 1.6), '#2fb36a');
    const nm = (txt, sub, a, b) => OV.name(txt, K.prog(t, a - 0.05, 0.35) * (1 - K.prog(t, b, 0.25)), 0.2, sub);
    nm('PEITORIL', 'pedra embaixo da janela', C.peitoril, C.ela - 0.3); nm('PINGADEIRA', 'sulco que corta a gota', C.pingadeira, C.chega - 0.3);
    OV.confetti(t, K.prog(t, DUR - 1.6, 0.3));
    OV.cta('QUAL A PRÓXIMA? 👇', K.prog(t, DUR - 1.5, 0.35));
  },
};
