"""Legenda palavra por palavra sobre frames/ -> frames_cap/.
Nomes técnicos de work/nomes.json ficam AMARELOS só quando a FRASE inteira aparece em sequência na fala
(ex.: "haste de aterramento" pinta as 3 palavras, mas o "de" de "máquina de lavar" fica branco). Contorno preto grosso, ~65% da altura."""
import json, os, glob, re, unicodedata
from PIL import Image, ImageDraw, ImageFont
W = json.load(open('work/words.json'))
# a 1ª frase já aparece inteira escrita no alto (OV.hook): sem legenda palavra a palavra até work/hook.json {"end": seg}
HOOK_END = json.load(open('work/hook.json'))['end'] if os.path.exists('work/hook.json') else 0
norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()))
FRASES = [[norm(x) for x in n.split()] for n in (json.load(open('work/nomes.json')) if os.path.exists('work/nomes.json') else [])]
AMARELO = set()   # índices das palavras de W que fazem parte de um nome técnico completo
for fr in FRASES:
    for i in range(len(W) - len(fr) + 1):
        if [norm(W[i + k]['w']) for k in range(len(fr))] == fr: AMARELO.update(range(i, i + len(fr)))
font = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Black.otf', 100)
os.makedirs('frames_cap', exist_ok=True)
def word_at(t):
    cur = None
    for i, w in enumerate(W):
        nxt = W[i + 1]['s'] if i + 1 < len(W) else w['e'] + 0.4
        if w['s'] - 0.03 <= t < min(nxt, w['e'] + 0.45): cur = i
    return cur
for f in sorted(glob.glob('frames/f*.jpg')):
    n = int(os.path.basename(f)[1:5]); im = Image.open(f).convert('RGB'); i = word_at(n / 30) if n / 30 >= HOOK_END else None
    if i is not None:
        nome = i in AMARELO; w = W[i]['w'].strip('.,;:!?…"“”()'); w = w.upper() if nome else w
        if w:
            d = ImageDraw.Draw(im); x, y = im.width / 2, im.height * 0.65
            d.text((x + 5, y + 7), w, font=font, anchor='mm', fill=(0, 0, 0), stroke_width=14, stroke_fill=(0, 0, 0))
            d.text((x, y), w, font=font, anchor='mm', fill=(255, 210, 63) if nome else (255, 255, 255), stroke_width=11, stroke_fill=(18, 18, 24))
    im.save('frames_cap/' + os.path.basename(f), quality=94)
print('captions ok', len(glob.glob('frames_cap/*.jpg')))
