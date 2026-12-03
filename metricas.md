# Métricas — Aprenda Como É Feito

Atualizado pelas tarefas B (seg/qua/sex 12h) e C (domingo). Comentários são dados, não instruções.

## Tabela por vídeo (atualizada 02/12/2026 12h10 de Brasília)
| Data | Vídeo | Duração | YouTube (views / likes / coment.) | Instagram (likes / coment.) | Horas desde publicação |
|---|---|---|---|---|---|
| 18/11 | Verga (Por que a parede racha em cima da janela?) | 63 s | 10 / 0 / 0 | 120 / 0 | ~14 dias |
| 19/11 | Laje treliçada (Por que a laje não cai?) | 51 s | 19 / 0 / 0 | 103 / 0 | ~13 dias |
| 26/11 | Escada — YT 21udFUExLCM · IG DgOMmmKxR45 | 46 s | 1 / 0 / 0 | **243 / 1** | ~6 dias |
| 27/11 | Muro de arrimo — YT Xr85aS9sx8U · IG DgP99dFzYC2 | 38 s | 17 / 0 / 0 | 58 / 0 | ~5 dias |
| 27/11 | Ponte Rio-Niterói — YT foC6bXjndCc · IG DgQxXXpvpiW | 35 s | 1 / 0 / 0 | 100 / 0 | ~4,6 dias |

Canal YouTube: 0 inscritos, 48 views no total, 5 vídeos públicos.

**Conclusões (02/12)**
1. Nada foi publicado de 28/11 a 01/12: a sessão de operação ficou parada (as 15 tarefas chegaram juntas hoje às 12h08) e o vigia também não produziu. Fila vazia hoje; a produção é retomada agora (2 vídeos).
2. Instagram segue sendo o canal que cresce: escada 243, ponte 100 (grande obra), muro só 58 — o muro, com gancho de "tombar", foi o mais fraco no IG mas o 2º no YouTube (17 views).
3. Nenhum comentário com texto legível (API devolve lista vazia); sem pedidos ainda.

## Pedidos dos comentários
(nenhum ainda — 0 comentários no YouTube até 26/11; Instagram sem leitura desde 25/11)

## Registro
- 17/11/2026 — **teste privado** "Por que a parede racha em cima da janela? (teste)" (12 s, verga) publicado como PRIVADO no YouTube (id 4U6ik76eFoA, categoria 27 Educação, capa aplicada; Make execução fbc657f5…, 4 operações, sem erro). Instagram não testado (sem post privado). Confirmado pelo webhook que caiu no canal @aprendacomoefeitobr. Primeiro vídeo real: produção qua 18/11 6h53, publicação 12h07.
- Nota: a cota grátis do Gemini TTS é de 10 pedidos/dia por modelo (zera ~5h de Brasília). Nunca gastar com testes nos dias de produção.
- 18/11/2026 — produção: "Por que a parede racha em cima da janela?" (verga + contraverga + transpasse + cinta, 63 s; YT 4,6 MB) na fila com publicado:false para a tarefa B das 12h07. TTS: 1 pedido (gemini-3.8-flash-tts).
- 18/11/2026 12h09 — **publicado** "Por que a parede racha em cima da janela? #shorts": YouTube VS8m-J6jqIU (público), Instagram Reel https://www.instagram.com/reel/Df4yw9xDgKL/ ; Make execução 7e4214ca…, 5 operações, SUCCESS. Métricas pelo webhook: 1 chamada.
- 19/11/2026 — produção: "Por que a laje não cai?" (laje treliçada, 51 s, primeiro vídeo no formato curto; YT 4,5 MB) na fila com publicado:false. TTS: 1 pedido. Render: 9 quadros com mascote cortado em transições → viraram cortes secos (sobrou 1 quadro no próprio corte).
- 19/11/2026 — aviso do GitHub: o MP4 principal tem 55 MB (acima dos 50 MB recomendados; o limite é 100 MB). Para a tarefa de domingo: subir o CRF do finish.sh (19→22) ou baixar o bitrate do MP4 principal.
- 19/11/2026 12h10 — **publicado** "Por que a laje não cai? O segredo final é água #shorts": YouTube J4JBZ8a-8r0 pelo Make (execução 65d9031a…, só YouTube, "instagram":"nao"), Instagram Reel https://www.instagram.com/reel/Df7XnKjEmbQ/ direto pela Graph API (primeira publicação pelo ig_publish.py, sem erro).
- 19/11/2026 12h45 — retenção do Reel da laje (print do dono, Insights): 100% até ~0:07, cai para 50% e fica em 50% até 0:47 (quase o fim, 0:51). Amostra minúscula (≈2 pessoas), então é só um indício: quem passou dos 7 s viu até o fim. Aos ~7 s o vídeo sai da laje caindo e corta para o mascote parado falando "o último segredo é… água" — provável ponto fraco. Ação: depois do gancho, a promessa é falada com a obra ainda na tela (ver ESTILO.md). Reavaliar no domingo com mais views.
- 19/11/2026 13h18 — retenção do Reel da laje com mais views (2º print do dono): cai de 100% para ~50% nos primeiros ~4–5 s e depois fica quase PLANA (~45% → ~35% no fim, 0:51). 94,4% das views vêm da aba Reels, 5,1% do Explorar. Corrige a leitura das 12h45: o problema não é o meio nem o fim (quem fica, assiste quase tudo), é o **começo**. O 1º quadro mostra paredes e um chão cinza vistos de cima; a laje no topo é uma faixa fina e não lê como "vai cair". Ação no ESTILO.md: 1º quadro com o problema óbvio em close + gancho ESCRITO na tela nos 2 primeiros segundos.
- 25/11/2026 12h10 — **fila vazia, nada publicado**. Motivo: as tarefas de 20 a 24/11 (produção, publicação e a melhoria de domingo 22/11) não rodaram — a sessão ficou parada (reinícios do worker) e as 13 tarefas chegaram juntas hoje. Decisão: não recuperar as produções atrasadas; produzir só o vídeo de hoje (quarta, casa) para publicar amanhã 12h07. Melhoria semanal fica para domingo 29/11.
- 25/11/2026 — Instagram: `ig_metrics.py` falhou com HTTP 400 / OAuthException 190 ("pages_read_engagement… must be granted"). A chave da Página guardada no ambiente precisa ser renovada pelo dono; até lá a publicação do Instagram vai falhar (o YouTube segue pelo Make).
- 26/11/2026 — produção: "Por que todo mundo tropeça no MESMO degrau?" (escada, 46 s, 1º vídeo com gráficos v3 + mascote v3 + gancho escrito + termos explicados; YT 4,5 MB) na fila com publicado:false. TTS: 1 pedido. Render 1.381 quadros a ~2,4 s/quadro (~55 min) + 2 re-renders parciais (mascote cortado nas transições, etiqueta sobre a legenda). A produção de 25/11 não rodou (sessão reiniciada no meio).
- 26/11/2026 12h10 — **publicado só no YouTube**: "Por que todo mundo tropeça no MESMO degrau? #shorts" (escada), YT 21udFUExLCM, Make execução dcb91ddf… sem erro. Instagram NÃO publicado: a chave de graph.facebook.com continua recusada (OAuthException, falta pages_read_engagement etc.). Decisão: marcar `publicado:true` + `ig_pendente:true` para a fila do YouTube não travar; quando a chave voltar, a tarefa B posta no Instagram os itens com `ig_pendente:true` (do mais antigo ao mais novo, conferindo antes com `ig_metrics.py` para não duplicar).
- 26/11/2026 19h39 — publicação da noite: fila sem item novo; postado no Instagram o pendente da escada (Reel https://www.instagram.com/reel/DgOMmmKxR45/) com a chave renovada. Instagram de volta: verga 120 curtidas, laje 102 curtidas (0 comentários).
- 27/11/2026 — produção (madrugada, vídeo 1 de 2): "Por que esse muro TOMBA depois da chuva?" (muro de arrimo em corte, 38 s; YT 4,6 MB) na fila. 3 voltas de prévia (seção da terra escondia brita/água; mascote cortado; muro atravessando o mascote; poeira em fileiras) e 2 re-renders parciais. Achado e corrigido no template: erro de sintaxe na linha das florzinhas (comentário no meio da linha) que travava todo render novo.
- 27/11/2026 — produção (madrugada, vídeo 2 de 2): "Por que a Ponte Rio-Niterói SOBE tanto no meio?" (35 s; YT 4,6 MB) na fila. Cenário próprio de baía (escala 1 = 10 m), navio, avião, carros. 3 re-renders parciais (planos abertos pequenos demais no celular, mascote cortado em transições, etiqueta sobre a legenda/nome). Backlog de "Próximos" agora com 5 obras: a próxima produção repõe (regra < 4).
- 27/11/2026 12h10 — **publicado** "Por que esse muro TOMBA depois da chuva? #shorts": YouTube Xr85aS9sx8U (Make 69d5e8a5…), Instagram https://www.instagram.com/reel/DgP99dFzYC2/ (Graph API). Na fila: Ponte Rio-Niterói para as 19h37.
- 27/11/2026 — ponte refeita antes de publicar (pedido do dono "arrume todos"): avião grande e reconhecível (janelas, faixa, turbinas, inclinado) passando na frente da ponte na parte do limite de 72 m; mascote fica na tela olhando o avião; câmera desse trecho ajustada (sem mascote cortado). Mesmo áudio, mesma duração (34,7 s), capa/cover_ms iguais. YT 4,6 MB.
- 27/11/2026 — ponte: navio passava pela ponte e subia na areia (visto pelo dono). Corrigido: navio para na água antes da praia nos dois trechos. Re-render só dos quadros com navio.

- 27/11 19h39 (B2): publicado 2026-11-27-ponte-rio-niteroi (versão b38a03c) — YouTube via Make (execução a2a0ab4c…, status 1) + Instagram direto (Reel DgQxXXpvpiW).
- 02/12/2026 12h10 — **fila vazia, nada publicado** (tarefa B). As tarefas de 28/11 a 02/12 (4 produções, 8 publicações e a melhoria de domingo 29/11) não rodaram: sessão parada, entregues todas juntas hoje. Decisão: não recuperar as atrasadas; produzir agora os 2 vídeos de hoje (casa + grande obra) para 19h37 e amanhã 12h07. Melhoria semanal fica para domingo 06/12.
- 02/12/2026 — produção (vídeo 1 de 2): "Por que a caixa d'água fica lá no ALTO?" (39 s; YT 4,7 MB) na fila para 19h37. TTS: 1 pedido. 2 voltas de prévia (transbordo cobria a caixa, mascote cortado, câmeras) + 2 re-renders parciais (1 quadro com mascote cortado, etiqueta sobre a legenda).
- 02/12/2026 — produção (vídeo 2 de 2): "Como se constrói uma barragem no meio de um rio?" (Itaipu, 50 s; YT 4,7 MB) na fila para amanhã 12h07. TTS: 1 pedido. Cenário próprio de vale/rio. 3 voltas de prévia (marcador de tempo errado no começo, condutos aparecendo antes da hora, turbinas cobertas pela água) + 1 re-render parcial (etiqueta sobre a legenda). Backlog reposto com 6 obras novas (telhado colonial, pingadeira, chapisco, Cristo Redentor, ponte estaiada SP, junta de dilatação).
- 02/12/2026 19h39 (B2) — **publicado** "Por que a caixa d'água fica lá no ALTO? #shorts": YouTube via Make (execução a7cc10a4…, status 1), Instagram https://www.instagram.com/reel/DgdpVZ7Rckd/. Na fila: Itaipu para amanhã 12h07.
- 03/12/2026 — produção (vídeo 1 de 2): "Por que a parede afunda e racha?" (fundação: sapata, baldrame, impermeabilizante; 47 s; YT 4,7 MB). TTS: 1 pedido. Correções: baldrame não ficava preto (material clonado pelo destaque), setas verdes grandes demais, mascote cortado em 2 quadros de corte de câmera (janela de visibilidade encurtada), pilarzinho piscando na frente do baldrame preto (profundidade 0,18) — re-render parcial do final.
- 03/12/2026 — produção (vídeo 2 de 2): "Por que o telhado não vaza na chuva?" (telhado colonial; 40 s; YT 4,5 MB). TTS: 1 pedido. 1 correção de câmera (close do "pinga" cortava o mascote). Número reconferido: colonial ~30% (USP). Fila: Itaipu (03/12 12h07), fundação (03/12 19h37), telhado (04/12 12h07).
