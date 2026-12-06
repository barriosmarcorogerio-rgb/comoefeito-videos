// "Fio terra" (~37 s): tomada de três buracos (gancho) → o terceiro salva a vida → máquina de lavar com carcaça de metal →
// fio descasca e encosta na lata → máquina eletrificada → encostou a mão: corrente passa por você até o chão, CHOQUE →
// fio a mais preso na carcaça → desce até a HASTE DE ATERRAMENTO (barra enterrada) → FIO TERRA, caminho fácil → é o terceiro buraco →
// agora a corrente foge pelo fio terra e não passa por você.
const WORDS = await (await fetch('words.json')).json();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const cue = (w, n = 1, end = false) => { let k = 0; for (const x of WORDS) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s; throw new Error('cue não achada: ' + w); };
const DUR = WORDS[WORDS.length - 1].e + 1.5;
const C = {};
// maquete em corte: bloco de terra (y 0..1), piso de concreto (topo FL), parede de azulejo no fundo
const FL = 1.1, ZF = 0.55, WZ = -0.94, OX = 0.45, OY = FL + 0.45, MX = -0.35, MZ = -0.6, RX = -1.2;
const poly3 = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]));
  const T = L[L.length - 1]; return (u) => { const d = Math.max(0, Math.min(1, u)) * T; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const q = (d - L[i - 1]) / (L[i] - L[i - 1] || 1);
    return [0, 1, 2].map((k) => P[i - 1][k] + (P[i][k] - P[i - 1][k]) * q); }; };
// fio terra: da tomada desce a parede, corre atrás da máquina, vem para a frente e desce pela terra até a haste
const GW = [[OX, OY - 0.05, WZ + 0.012], [OX, FL + 0.015, WZ + 0.012], [RX, FL + 0.015, WZ + 0.012], [RX, FL + 0.015, ZF + 0.012], [RX, FL - 0.1, ZF + 0.012], [RX, 0.96, ZF + 0.012]];
// cabo da máquina até o plugue
const CORD = [[-0.045, FL + 0.62, -0.84], [0.02, FL + 0.4, -0.88], [0.2, FL + 0.18, -0.9], [0.42, FL + 0.28, -0.87], [OX, FL + 0.38, -0.865], [OX, OY - 0.03, -0.875]];
// caminho da corrente: (choque) máquina → mão → corpo → pés → chão → terra ; (com terra) máquina → cabo → tomada → fio terra → haste → terra
const P_SHOCK = poly3([[-0.04, FL + 0.62, -0.42], [0.12, FL + 0.9, -0.33], [0.36, FL + 0.92, -0.33], [0.42, FL + 0.5, -0.33], [0.42, FL + 0.02, -0.3], [0.42, FL + 0.02, ZF], [0.42, 0.25, ZF]]);
const P_SAFE = poly3([[-0.045, FL + 0.62, -0.84], [0.02, FL + 0.4, -0.88], [0.2, FL + 0.18, -0.9], [0.42, FL + 0.28, -0.87], [OX, OY, -0.9], ...GW.slice(0), [RX, 0.15, ZF]]);

export default {
  fps: 30, total: Math.ceil(DUR * 30),
  build(K, S) {
    const c = (k, w, n = 1) => (C[k] = cue(w, n));
    c('terceiro1', 'terceiro', 1); c('salvar', 'salvar'); c('maquina1', 'máquina', 1); c('carcaca1', 'carcaça', 1); c('dia', 'dia'); c('descasca', 'descasca'); c('encosta', 'encosta');
    c('maquina2', 'máquina', 2); c('eletrificada', 'eletrificada'); c('percebe', 'percebe'); c('encostou', 'encostou'); c('mao', 'mão'); c('corrente1', 'corrente', 1); c('chao1', 'chão', 1);
    c('choque', 'choque'); c('solucao', 'solução'); c('carcaca2', 'carcaça', 2); c('ele1', 'ele', 1); c('haste', 'haste'); c('uma', 'uma'); c('esse', 'esse'); c('fio_t', 'fio', 3);
    c('caminho', 'caminho'); C.e2 = cue('ele', 2) - 0.28; c('terceiro2', 'terceiro', 2); c('agora', 'agora'); c('foge', 'foge'); c('nao', 'não'); c('voce3', 'você', 3);
    const Th = K.THREE, sc = S.scene;
    K.neighborhood(sc, { road: false, site: { x0: -2.4, x1: 2.4, z0: -1.6, z1: 1.4 } });
    const g = K.group(sc);
    // bloco de terra em corte (faixas de cor) + piso de concreto
    const dirtA = K.mat('#9b7653', { roughness: 1 }), dirtB = K.mat('#86654a', { roughness: 1 }), dirtC = K.mat('#a9845e', { roughness: 1 });
    K.box(g, [3.2, 0.34, 1.6], dirtB, [0, 0.17, -0.25]); K.box(g, [3.2, 0.36, 1.6], dirtA, [0, 0.52, -0.25]); K.box(g, [3.2, 0.3, 1.6], dirtC, [0, 0.85, -0.25]);
    for (let i = 0; i < 18; i++) { const r = K.rng(i + 3); K.add(g, new Th.IcosahedronGeometry(0.03 + r() * 0.03, 0), K.mat('#8f8a80'), [-1.5 + r() * 3, 0.1 + r() * 0.8, ZF - 0.01], { cast: false }); }
    K.concreteBox(g, [3.2, 0.1, 1.6], [0, FL - 0.05, -0.25]);
    // azulejo
    const tileTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d');
      x.fillStyle = '#c3ccd2'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#eef3f5'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) x.fillRect(i * 64 + 3, j * 64 + 3, 58, 58);
      const t = new Th.CanvasTexture(cv); t.wrapS = t.wrapT = Th.RepeatWrapping; t.colorSpace = Th.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(3.2 / 0.6, 2.2 / 0.6); return t; })();
    K.box(g, [3.2, 2.2, 0.12], K.mat('#ffffff', { map: tileTex, roughness: 0.35 }), [0, FL + 1.1, WZ - 0.06]);
    // tomada: espelho branco, rebaixo redondo e 3 furos (o do meio é o terra)
    const out = K.group(g, [OX, OY, WZ]);
    K.box(out, [0.09, 0.13, 0.016], K.mat('#f7f7f4', { roughness: 0.4 }), [0, 0, 0.008]);
    const face = K.cyl(out, 0.03, 0.006, K.mat('#e8e8e4', { roughness: 0.5 }), [0, 0, 0.017], { seg: 28 }); face.rotation.x = Math.PI / 2;
    const holeM = K.mat('#1d1f24'); const holes = [[-0.0095, -0.003], [0.0095, -0.003], [0, 0.009]].map(([x, y]) => { const h = K.cyl(out, 0.0045, 0.004, holeM.clone(), [x, y, 0.019], { seg: 12 }); h.rotation.x = Math.PI / 2; return h; });
    // plugue de 3 pinos no fim do cabo
    const plug = K.group(g, [OX, OY, -0.905]);
    { const pb = K.cyl(plug, 0.026, 0.04, K.mat('#e4e3de', { roughness: 0.5 }), [0, 0, 0], { seg: 24 }); pb.rotation.x = Math.PI / 2; K.cyl(plug, 0.012, 0.03, K.mat('#e4e3de', { roughness: 0.5 }), [0, -0.03, 0.01], { seg: 12 }); }
    const pinM = K.mat('#cfd3d8', { metalness: 0.8, roughness: 0.3 });
    const pins = [[-0.0095, -0.003], [0.0095, -0.003], [0, 0.009]].map(([x, y]) => { const p = K.cyl(plug, 0.0035, 0.024, pinM, [x, y, -0.032], { seg: 10 }); p.rotation.x = Math.PI / 2; return p; });
    const cordGeo = new Th.TubeGeometry(new Th.CatmullRomCurve3(CORD.map((p) => new Th.Vector3(...p))), 60, 0.009, 8);
    const cord = K.add(g, cordGeo, K.mat('#26282d', { roughness: 0.7 }));
    // máquina de lavar (carcaça de metal branca) — lateral direita pode ficar transparente
    const mac = K.group(g, [MX, FL, MZ]);
    const metal = K.mat('#eceff2', { metalness: 0.35, roughness: 0.35 });
    const body = K.group(mac);
    K.box(body, [0.6, 0.85, 0.02], metal, [0, 0.425, -0.29]); K.box(body, [0.02, 0.85, 0.6], metal, [-0.29, 0.425, 0]); K.box(body, [0.6, 0.02, 0.6], metal, [0, 0.84, 0]);
    K.box(body, [0.6, 0.85, 0.02], metal, [0, 0.425, 0.29]); K.box(body, [0.6, 0.03, 0.6], K.mat('#9aa3ad'), [0, 0.015, 0]);
    const sideM = K.mat('#eceff2', { metalness: 0.35, roughness: 0.35, transparent: true, opacity: 1 });
    const side = K.box(body, [0.02, 0.85, 0.6], sideM, [0.29, 0.425, 0]);
    K.box(mac, [0.6, 0.12, 0.08], K.mat('#d7dde3'), [0, 0.79, 0.26]);
    for (const [x, col] of [[-0.18, '#3a8ee6'], [0.12, '#f28a1c'], [0.2, '#2fb36a']]) { const b = K.cyl(mac, 0.022, 0.02, K.mat(col), [x, 0.79, 0.31], { seg: 16 }); b.rotation.x = Math.PI / 2; }
    const ring = K.add(mac, new Th.TorusGeometry(0.17, 0.025, 12, 32), K.mat('#c9ccd2', { metalness: 0.8, roughness: 0.3 }), [0, 0.38, 0.3]);
    K.cyl(mac, 0.155, 0.01, K.mat('#2b4a66', { roughness: 0.1, transparent: true, opacity: 0.8 }), [0, 0.38, 0.3], { seg: 32 }).rotation.x = Math.PI / 2;
    // fio vivo dentro (vermelho), ponta descascada (cobre) encostando na lateral
    const live = K.group(mac);
    const lw = K.cyl(live, 0.008, 0.36, K.mat('#d23a2a'), [0.2, 0.62, -0.1]); lw.rotation.x = Math.PI / 2;
    const lw2 = K.cyl(live, 0.008, 0.075, K.mat('#d23a2a'), [0.237, 0.62, 0.08]); lw2.rotation.z = Math.PI / 2;
    const sleeve = K.cyl(live, 0.0095, 0.045, K.mat('#d23a2a'), [0.255, 0.62, 0.08]); sleeve.rotation.z = Math.PI / 2;
    const copper = K.cyl(live, 0.006, 0.05, K.mat('#d9843b', { metalness: 0.7, roughness: 0.35 }), [0.255, 0.62, 0.08]); copper.rotation.z = Math.PI / 2;
    // fio terra (verde) preso na carcaça com parafuso e indo pro cabo
    const gM = K.mat('#2fb36a', { roughness: 0.5 });
    const gShort = K.add(g, new Th.TubeGeometry(new Th.CatmullRomCurve3([[MX + 0.302, FL + 0.72, MZ - 0.12], [MX + 0.31, FL + 0.68, MZ - 0.2], [-0.045, FL + 0.62, -0.83]].map((p) => new Th.Vector3(...p))), 20, 0.006, 8), gM);
    const screw = K.cyl(g, 0.012, 0.01, K.mat('#cfd3d8', { metalness: 0.8, roughness: 0.3 }), [MX + 0.302, FL + 0.72, MZ - 0.12], { seg: 12 }); screw.rotation.z = Math.PI / 2;
    const gwPath = new Th.CurvePath(); for (let i = 1; i < GW.length; i++) gwPath.add(new Th.LineCurve3(new Th.Vector3(...GW[i - 1]), new Th.Vector3(...GW[i])));
    const gwGeo = new Th.TubeGeometry(gwPath, 240, 0.013, 8); const gw = K.add(g, gwGeo, gM.clone());
    // haste de aterramento (cobre) cravada na terra, na face do corte
    const rod = K.group(g, [RX, 0, ZF]);
    K.cyl(rod, 0.018, 0.85, K.mat('#c8773a', { metalness: 0.75, roughness: 0.3 }), [0, 0.525, 0], { seg: 14 });
    K.cyl(rod, 0.03, 0.04, K.mat('#9aa3ad', { metalness: 0.7, roughness: 0.3 }), [0, 0.94, 0], { seg: 14 });
    // corrente (bolinhas amarelas) e faíscas
    const amp = K.particles(g, 70, '#ffd23f', 0.016); amp.im.frustumCulled = false;
    const spark = K.particles(g, 30, '#fff3a0', 0.006); spark.im.frustumCulled = false;
    const guy = K.mascot(sc, [0.42, FL, -0.33], 1.0); guy.root.rotation.y = 0.15;
    return { holes, plug, pins, cord, mac, body, side, sideM, live, sleeve, copper, gShort, screw, gw, gwGeo, rod, amp, spark, guy };
  },
  camera(t, O, Kit) {
    const k = (t, pos, look, fov = 50) => ({ t, pos, look, fov });
    const OUT = [OX, OY, WZ];
    const W = (a, b) => [k(a, [1.9, FL + 1.5, 3.6], [-0.05, FL + 0.78, -0.45], 50), k(b, [1.7, FL + 1.45, 3.35], [-0.05, FL + 0.78, -0.45], 50)];
    const W2 = (a, b) => [k(a, [2.0, FL + 1.0, 4.4], [-0.35, FL + 0.25, -0.2], 52), k(b, [1.8, FL + 0.95, 4.15], [-0.35, FL + 0.25, -0.2], 52)];
    const keys = [
      k(0, [OX + 0.09, OY + 0.05, WZ + 0.34], OUT, 40), k(C.terceiro1 - 0.2, [OX + 0.06, OY + 0.03, WZ + 0.27], OUT, 40),     // gancho: tomada de 3 furos
      k(C.terceiro1 - 0.17, [OX + 0.03, OY + 0.02, WZ + 0.2], OUT, 38), k(C.salvar + 0.1, [OX + 0.02, OY + 0.015, WZ + 0.17], OUT, 38), // o terceiro
      ...W(C.salvar + 0.13, C.dia - 0.2),                                                                                       // máquina de metal (mascote)
      k(C.dia - 0.17, [0.85, FL + 0.85, 0.15], [MX + 0.2, FL + 0.5, MZ], 46), k(C.maquina2 - 0.2, [0.7, FL + 0.8, 0.0], [MX + 0.2, FL + 0.5, MZ], 46), // fio descasca por dentro
      ...W(C.maquina2 - 0.17, C.encostou - 0.2),                                                                                // eletrificada
      ...W2(C.encostou - 0.17, C.solucao - 0.2),                                                                                // choque
      k(C.solucao - 0.17, [0.6, FL + 0.95, -0.15], [-0.05, FL + 0.6, -0.78], 46), k(C.ele1 - 0.2, [0.5, FL + 0.9, -0.25], [-0.05, FL + 0.6, -0.78], 46), // fio a mais na carcaça
      ...W2(C.ele1 - 0.17, C.esse - 0.2),                                                                                       // desce até a haste
      k(C.esse - 0.17, [RX + 0.75, 0.85, ZF + 0.95], [RX, 0.75, ZF], 48), k(C.e2 - 0.2, [RX + 0.6, 1.05, ZF + 0.8], [RX, 0.9, ZF], 48), // FIO TERRA
      k(C.e2 - 0.17, [OX + 0.08, OY + 0.05, WZ + 0.3], OUT, 40), k(C.agora - 0.2, [OX + 0.05, OY + 0.03, WZ + 0.26], OUT, 40), // terceiro buraco
      ...W2(C.agora - 0.17, C.nao - 0.2),                                                                                       // corrente foge pelo terra
      ...W(C.nao - 0.17, DUR),                                                                                                  // final
    ];
    return Kit.camAt(keys, t);
  },
  frame(t, O, K) {
    const { holes, plug, pins, cord, mac, body, side, live, sleeve, copper, gShort, screw, gw, gwGeo, rod, amp, spark, guy } = O;
    // plugue: entra no gancho; sai no "é ele que vai no terceiro buraco" e volta
    const pin = K.ease(K.prog(t, 0.25, 0.9)), outP = K.ease(K.prog(t, C.e2 - 0.1, 0.4)) * (1 - K.ease(K.prog(t, C.agora - 0.6, 0.4)));
    plug.position.z = -0.905 + outP * 0.09; plug.visible = cord.visible = t >= C.salvar + 0.13;
    K.highlight(holes[2], Math.max(K.glow(t, C.terceiro1 - 0.1, C.salvar + 0.13), K.glow(t, C.terceiro2 - 0.1, C.agora - 0.4)), '#2fb36a');
    K.highlight(pins[2], Math.max(K.glow(t, C.terceiro1 - 0.1, C.salvar + 0.13), K.glow(t, C.terceiro2 - 0.1, C.agora - 0.4)), '#2fb36a');
    // lateral transparente só no close do fio descascando
    const inside = t >= C.dia - 0.17 && t < C.maquina2 - 0.17;
    side.material.opacity = inside ? 0.22 : 1; side.material.depthWrite = !inside; live.visible = inside;
    sleeve.visible = t < C.descasca + 0.1; copper.visible = t >= C.descasca - 0.05;
    copper.position.x = 0.255 + K.ease(K.prog(t, C.encosta - 0.1, 0.35)) * 0.008;
    // máquina eletrificada (brilho amarelo) depois do "encosta" até a solução; volta no "agora"
    const hot = Math.max(K.glow(t, C.eletrificada - 0.1, C.solucao - 0.2), K.glow(t, C.agora + 0.3, C.nao));
    K.highlight(body, hot * 0.8, '#ffd23f'); K.highlight(mac, K.glow(t, C.carcaca1 - 0.2, C.dia - 0.2) * 0.6, '#7fb2ff');
    // fio terra: o curto aparece no "fio a mais"; o longo cresce da tomada até a haste; a haste é cravada
    const gOn = t >= C.solucao + 0.3;
    gShort.visible = screw.visible = gOn;
    const grow = K.ease(K.prog(t, C.ele1, C.haste + 0.3 - C.ele1));
    gw.visible = grow > 0.002; gwGeo.setDrawRange(0, Math.floor(grow * gwGeo.index.count / 3) * 3);
    const rdrop = K.ease(K.prog(t, C.haste - 0.4, 0.6)); rod.visible = rdrop > 0; rod.position.y = (1 - rdrop) * 1.4;
    K.highlight(gw, Math.max(K.glow(t, C.fio_t - 0.15, C.e2), K.glow(t, C.foge - 0.1, C.nao)) * 0.8, '#7dff9a'); K.highlight(gShort, K.glow(t, C.carcaca2 - 0.3, C.ele1) * 0.8, '#7dff9a');
    K.highlight(rod, K.glow(t, C.haste - 0.1, C.esse) * 0.6);
    // corrente: choque passa pelo mascote; depois foge pelo fio terra
    const shock = t >= C.corrente1 - 0.1 && t < C.solucao - 0.17, safe = (t >= C.foge - 0.3 && t < DUR - 1.5) || (t >= C.fio_t && t < C.e2 - 0.17);
    const path = shock ? P_SHOCK : P_SAFE, spd = shock ? 0.5 : 0.28;
    amp.set((i) => { if (!(shock || safe)) return null; const r1 = (i * 0.618) % 1, r2 = (i * 0.377) % 1; const u = (t * spd + r1) % 1; const p = path(u);
      const deep = p[1] < 0.95 && u > 0.8 ? (u - 0.8) * 5 : 0; return [p[0] + (r2 - 0.5) * (0.02 + deep * 0.5), p[1], p[2] + ((i * 0.71) % 1 - 0.5) * (0.02 + deep * 0.2), 1]; });
    const spOn = (t >= C.encosta && t < C.maquina2 - 0.17) || (hot > 0.2 && !inside);
    spark.set((i) => { if (!spOn) return null; const r = K.rng(i * 7 + Math.floor(t * 12)); if (r() < 0.4) return null;
      if (inside) return [MX + 0.275 + (r() - 0.5) * 0.03, FL + 0.62 + (r() - 0.5) * 0.06, MZ + 0.08 + (r() - 0.5) * 0.06, 1.2];
      return [MX + (r() - 0.5) * 0.62, FL + 0.05 + r() * 0.8, MZ + 0.31, 1]; });
    // mascote
    const PS = [[0, 'idle'], [C.salvar, 'thumb'], [C.dia - 0.2, 'idle'], [C.mao - 0.25, 'point'], [C.choque - 0.25, 'scared'], [C.ele1 - 0.2, 'idle'], [C.foge - 0.4, 'point'], [C.nao, 'thumb'], [C.voce3 + 0.2, 'up']];
    let pose = 'idle'; for (const [tt, p] of PS) if (t >= tt) pose = p; guy.pose(pose, t);
    const shake = t >= C.corrente1 && t < C.solucao - 0.3 ? 0.012 * Math.sin(t * 90) : 0; guy.root.position.x = 0.42 + shake;
    guy.root.visible = !(t < C.salvar + 0.13 || (t >= C.dia - 0.17 && t < C.maquina2 - 0.17) || (t >= C.solucao - 0.17 && t < C.ele1 - 0.17) || (t >= C.esse - 0.17 && t < C.agora - 0.17));
  },
  overlay(t, O, OV, K) {
    const w = (a, b) => (t >= a && t < b ? 1 : 0) * K.prog(t, a, 0.2);
    OV.hook('Por que a tomada tem *TRÊS* buracos?', K.prog(t, 0, 0.15) * (1 - K.prog(t, C.terceiro1 - 0.45, 0.2)), 0.17);
    OV.label([OX, OY + 0.035, WZ + 0.02], 'O TERCEIRO', w(C.terceiro1, C.salvar + 0.1), '#2fb36a');
    OV.label([MX, FL + 1.0, MZ], 'CARCAÇA DE METAL', w(C.carcaca1 - 0.1, C.dia - 0.2), '#8a8f99');
    OV.label([MX + 0.27, FL + 0.7, MZ + 0.08], 'FIO DESCASCADO', w(C.descasca, C.maquina2 - 0.2), '#e23b3b');
    OV.label([MX, FL + 1.0, MZ], 'ELETRIFICADA', w(C.eletrificada, C.encostou - 0.2), '#f2b705');
    OV.label([0.42, FL + 1.75, -0.33], 'CHOQUE!', w(C.choque - 0.05, C.solucao - 0.2), '#e23b3b');
    OV.label([MX + 0.2, FL + 0.8, MZ - 0.3], 'FIO A MAIS', w(C.carcaca2 - 0.3, C.ele1 - 0.2), '#2fb36a');
    OV.label([OX, OY + 0.035, WZ + 0.02], 'TERCEIRO BURACO', w(C.terceiro2 - 0.1, C.agora - 0.2), '#2fb36a');
    OV.label([RX + 0.1, FL + 0.35, ZF], 'FOGE PELO FIO TERRA', w(C.foge - 0.2, C.nao - 0.2), '#2fb36a');
    const nm = (txt, sub, a, b) => OV.name(txt, K.prog(t, a - 0.05, 0.35) * (1 - K.prog(t, b, 0.25)), 0.2, sub);
    nm('HASTE DE ATERRAMENTO', 'barra de metal enterrada', C.haste, C.esse - 0.25);
    nm('FIO TERRA', 'caminho fácil pra corrente', C.fio_t, C.e2 - 0.2);
    OV.confetti(t, K.prog(t, DUR - 1.6, 0.3));
    OV.cta('QUAL A PRÓXIMA? 👇', K.prog(t, DUR - 1.5, 0.35));
  },
};
