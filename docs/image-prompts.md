# Imagens da landing Veridok — prompts para gerar no GPT

Gere cada imagem, salve com o **nome e a pasta indicados** (`public/images/landing/…`) e ela
entra no site sem mexer em código. Formato: **JPG ou WebP**, no tamanho indicado (ou maior,
na mesma proporção).

## Estilo comum (já está dentro de cada prompt)

- Fotografia realista, não ilustração; luz natural fria de janela, sombras suaves.
- Paleta da marca: azul-marinho profundo (#16224f), branco papel, cinzas frios, com o **azul da
  tinta** (#1553e8) como único destaque de cor. Nada de roxo, nada de tons quentes saturados.
- Sóbrio, editorial, "laboratório + escritório jurídico de alto padrão".
- **Sem texto legível, sem logotipos, sem nomes, sem rostos identificáveis** (mãos e silhuetas
  desfocadas tudo bem). Assinaturas são rabiscos fictícios.
- Espaço livre num dos lados quando indicado, para o texto do site não brigar com a imagem.

> Dica: se uma imagem vier com letras ou números legíveis, peça no GPT:
> "remove all readable text, keep the composition".

---

## 1. Herói (primeira tela)
**Arquivo:** `public/images/landing/hero.jpg` · **Proporção 16:9 · 2400×1350**

> Editorial macro photograph of a handwritten fictional signature in deep blue ink on cream
> cotton paper, partially magnified under a round brass-rimmed magnifying loupe resting on the
> page. Cool natural window light from the left, soft long shadows, shallow depth of field, the
> ink stroke inside the loupe razor sharp showing ink texture and paper fibers. Color palette of
> deep navy (#16224f), paper white and cool greys with the blue ink (#1553e8) as the only accent.
> Composition with generous empty space on the left third for headline text. No readable text, no
> logos, no faces. Shot on medium format, 100mm macro, f/4, photorealistic, premium, sober.

## 2. O olhar técnico (seção 01)
**Arquivo:** `public/images/landing/stroke-macro.jpg` · **Proporção 4:5 · 1600×2000**

> Extreme macro photograph of a single blue ballpoint ink stroke crossing paper fibers, showing
> ink pooling at the start of the stroke, a subtle pressure groove and the tapered end of the
> line. Raking light from one side revealing the paper relief. Deep navy shadows, paper white
> highlights, ink blue (#1553e8) as the only color. Scientific yet elegant, like a forensic lab
> photograph in a design magazine. No text, no logos. Photorealistic, ultra sharp, 8k detail.

## 3. Serviço — Laudo pericial (multiárea)
**Arquivo:** `public/images/landing/service-laudo.webp` · **Proporção 4:3 · 1600×1200**
O card é vertical: o centro da imagem vira o card, e o terço de baixo fica sob o texto.

> Editorial photograph of an expert's workbench where a technical report is being finished: a
> bound report with blue tab dividers lies open at the center, surrounded by the evidence of
> different expert fields — a calculator on a printed spreadsheet, a USB drive in a clear
> evidence bag, the corner of an X-ray film, and a magnifying loupe over a document. Hands in
> a navy sleeve rest on the report, face out of frame. Cool natural window light, shallow depth
> of field, subject in the center of the frame, darker lower third. Palette of deep navy
> (#16224f), paper white and cool greys, blue (#1553e8) only on the tab dividers. No readable
> text, no logos, no faces, no signatures. Photorealistic, sober, premium.

## 4. Serviço — Elaboração de quesitos
**Arquivo:** `public/images/landing/service-quesitos.jpg` · **Proporção 4:3 · 1600×1200**

> Top-down photograph of a lawyer's desk: an open case folder with blurred printed pages, a
> numbered handwritten list of questions in blue ink on a white notepad (text unreadable,
> abstract scribbles), a dark fountain pen and a pair of reading glasses. Cool natural light,
> soft shadows, navy leather desk pad. Orderly, sober, high-end law office mood. No readable
> text, no logos, no faces. Photorealistic.

## 5. Serviço — Impugnação técnica de laudo (multiárea)
**Arquivo:** `public/images/landing/service-impugnacao.webp` · **Proporção 4:3 · 1600×1200**

> Photograph of the pages of an opposing expert report spread on a table at a 45-degree angle,
> under careful review: a page with a bar chart and a table of figures, another with blurred
> paragraphs, thin blue ink margin notes, numbers circled in blue, translucent blue sticky flags
> and a metal ruler aligned under one row of the table. Cool daylight, shallow depth of field,
> subject in the center, darker lower third. Palette of paper white, navy and blue ink (#1553e8).
> No readable text or digits (all blurred or abstract), no signatures, no logos, no faces.
> Photorealistic, editorial.

## 6. Serviço — Impugnação com contraexame (multiárea)
**Arquivo:** `public/images/landing/service-contraexame.webp` · **Proporção 4:3 · 1600×1200**

> Photograph of a re-examination in a darkened lab office: an expert's hands (face out of frame)
> compare two printed copies of the same report side by side, one marked with blue sticky flags
> where the figures differ, next to an open laptop whose screen shows a blurred spreadsheet and
> chart glowing cool blue, and a calculator. A single pool of cool white desk light against deep
> navy darkness (#0b1130). Subject in the center, darker lower third. No readable text or digits,
> no signatures, no logos, no faces. Photorealistic, cinematic but restrained, premium.

> O serviço 4 (quesitos) já serve a todas as áreas e pode ficar como está.

## 7 e 8. Exame visual — par de comparação (o controle deslizante)
Estas duas precisam ter **exatamente o mesmo enquadramento**. Gere a A primeiro e, para a B,
envie a A ao GPT e peça a edição descrita.

**Arquivo A:** `public/images/landing/exam-a.jpg` · **Proporção 1:1 · 1600×1600**

> Top-down macro photograph of a fictional handwritten signature in blue ballpoint ink on white
> paper, centered, evenly lit with soft neutral daylight, the full signature visible with margin
> around it. Clean, clinical, ultra sharp. No other text, no logos. Photorealistic.

**Arquivo B:** `public/images/landing/exam-b.jpg` · **Proporção 1:1 · 1600×1600**

> Edit this exact image keeping the identical framing, signature shape and position: change the
> lighting to forensic raking light from the lower left so the pressure grooves and pen
> lifts of the stroke become visible as relief, add a subtle cool blue-cyan tint as if seen
> under an examination filter, darker navy surroundings. Do not move or redraw the signature.

## 9. Método (das 4 etapas)
**Arquivo:** `public/images/landing/method-bench.jpg` · **Proporção 16:9 · 2400×1350**

> Overhead flat-lay photograph of an organized forensic workbench on a dark navy surface:
> sealed evidence envelopes, a questioned document and comparison samples laid out in a neat
> row, a magnifying loupe, a forensic scale ruler, black nitrile gloves and a closed report
> folder. Precise geometric arrangement, cool soft light, generous negative space on the right.
> No readable text, no logos, no faces. Photorealistic, editorial, premium.

## 10. Fechamento / formulário de solicitação
**Arquivo:** `public/images/landing/close.jpg` · **Proporção 3:2 · 2100×1400**

> Photograph of a quiet consultation table in a modern, sober office: a lawyer's hand sliding a
> document folder across the table toward an examiner, both people cropped at the forearms, a
> glass of water and a closed laptop nearby. Large window with cool daylight, navy and warm-grey
> interior, shallow depth of field. Trustworthy, discreet, calm. No readable text, no logos, no
> faces. Photorealistic, editorial.

---

## Imagem de compartilhamento (opcional)
Quando o herói estiver pronto, eu gero a imagem de compartilhamento (1200×630, usada no
WhatsApp/LinkedIn) a partir dele. Não precisa gerar separado.

> **Trocar uma imagem:** gere de novo, converta para WebP (largura até 2400px, `stroke-macro` e `exam-*` até 1600px) e salve em `public/images/landing/` com o mesmo nome e extensão `.webp`.

## Prancha do herói
**Arquivo:** `public/images/landing/hero-plate.webp` · **Proporção 21:9 · 2520×1080** · fundo escuro

> Ultra-macro photograph of a single fictional handwritten signature stroke in deep blue ink (#1553e8) crossing cream cotton paper, lit by low raking light from the right so the paper fibers and the pressure groove of the stroke cast fine shadows. The paper fades into deep navy darkness (#0b1130) toward the left two thirds of the frame, leaving that area almost black and empty for interface overlays. Cool color temperature, no warm tones, no gold, no brass, no magnifying glass, no tools, no hands, no readable text or letters, no logos. Shallow depth of field, crisp focus on the ink edge, subtle film grain, editorial scientific look. Aspect ratio 21:9.

A imagem já existe e é usada no herói: a composição de interface (HeroProof) fica sobre esta prancha, com o campo marinho nos dois terços da esquerda.

---

## Áreas novas da constelação (Perícia médica e Forense digital)
Os cards dessas áreas já existem e mostram só o efeito até a foto chegar. Salve como `.webp`.

### Perícia médica
**Arquivo:** `public/images/landing/area-medica.webp` · **Proporção 3:2 · 1200×800**

> Editorial photograph of a medical-legal examination desk: a stethoscope coiled on a closed grey
> patient file, beside an X-ray film of a knee clipped to a softly glowing lightbox. Cool natural
> window light from the left, soft shadows, shallow depth of field. Color palette of deep navy
> (#16224f), paper white and cool greys, with the blue (#1553e8) only as a small accent on the
> stethoscope tubing. Subject centered so a near-square crop keeps it. No readable text, no
> logos, no faces, no blood. Photorealistic, sober, premium.

### Forense digital
**Arquivo:** `public/images/landing/area-digital.webp` · **Proporção 3:2 · 1200×800**

> Editorial photograph of a digital forensics lab bench: an opened 2.5-inch hard drive connected
> by a short cable to a small black write-blocker device, a closed laptop and an evidence bag
> beside it. A single status LED glows blue (#1553e8), the only color accent. Cool, low ambient
> light, deep navy (#16224f) background fading to dark, shallow depth of field, crisp focus on
> the drive connector. Subject centered so a near-square crop keeps it. No readable text, no
> logos, no screens with content, no faces. Photorealistic, sober, premium.
