# DESIGN.md — RM Dress (Luxury Swimwear & Resortwear)

> **Conceito Visual:** *Resortwear de Luxo & Alta Moda Praia*. A energia mistura o frescor do sol, areia e mar com a sofisticação de um resort exclusivo (estética editorial inspirada em Le Lis, adaptada para swimwear). O layout privilegia **fotografia ensolarada e imersiva**, **espaço em branco respirável**, **linhas finas** e o contraste refinado entre o **branco/areia quente**, o **preto absoluto** e o **dourado champanhe** da marca[cite: 1].

---

## 1. Paleta de Cores

A interface mantém a base clara e quente (que lembra luz natural e areia) para valorizar os tons da pele, estampas e texturas dos biquínis, reservando o preto e o dourado da logo[cite: 1] para o cabeçalho institucional, rodapé, tipografia de alto contraste e detalhes metálicos.

### Cores Principais (Brand)
| Token CSS | Hex | Uso Recomendado |
| :--- | :--- | :--- |
| `--color-brand-gold` | `#CBB87D` | Detalhes finos, ícones de destaque, bordas ativas e acentos sobre fundo preto (remete a metais de biquíni e sol)[cite: 1] |
| `--color-brand-gold-dark` | `#9E8B52` | Textos dourados pequenos ou hover sobre fundo claro (garante leitura e contraste) |
| `--color-brand-black` | `#050505` | Barra de anúncio superior, rodapé, logo em destaque e botões primários[cite: 1] |

### Neutros (Base Solar & Editorial)
| Token CSS | Hex | Uso Recomendado |
| :--- | :--- | :--- |
| `--color-bg-primary` | `#FFFFFF` | Fundo principal da página, modais e área de texto |
| `--color-bg-secondary` | `#F6F3EE` | Fundo *off-white areia* para seções alternadas, lookbooks e fundo das fotos de biquínis |
| `--color-border-subtle` | `#E5E0D5` | Linhas divisórias finas (1px), inputs e seletores de tamanho/cor |
| `--color-text-primary` | `#141414` | Títulos, nomes dos modelos, preços e navegação principal |
| `--color-text-secondary` | `#666666` | Descrições de tecido/proteção UV, guia de medidas e textos auxiliares |
| `--color-text-muted` | `#999999` | Placeholders de formulário e informações legais no rodapé |

### Semânticas (Status)
| Token CSS | Hex | Uso Recomendado |
| :--- | :--- | :--- |
| `--color-success` | `#2E5E4E` | Confirmação de pedido, "Em estoque", desconto no Pix |
| `--color-error` | `#8C2D2D` | Erros de validação, "Esgotado" |
| `--color-warning` | `#B07D3B` | Avisos de "Últimas unidades" ou "Edição limitada" |

---

## 2. Tipografia

Seguindo o contraste da logo — que une uma **serifada fina de alto contraste** a uma **caligrafia fluida**[cite: 1] — a tipografia transmite leveza de verão com elegância de boutique.

### Famílias de Fontes (Google Fonts)
* **Títulos / Editorial (`--font-serif`):** `Cormorant Garamond` ou `Playfair Display` (Pesos: `400`, `500`, `600`, incluindo *Italic* para nomes de coleções e frases de campanha como *"Golden Hour"* ou *"Verão 2027"*).
* **Corpo / UI / Preços (`--font-sans`):** `Montserrat` ou `Inter` (Pesos: `300`, `400`, `500`, `600`).
* **Acento Assinatura (Opcional, para detalhes):** `Alex Brush` ou `Great Vibes` — usar **com muita moderação**, apenas em selos editoriais ou títulos de campanha em destaque, nunca em menus ou textos corridos.

### Escala Tipográfica
| Elemento | Fonte | Tamanho (Desktop / Mobile) | Peso | Tracking / Line-height |
| :--- | :--- | :--- | :--- | :--- |
| **Hero Title (H1)** | `--font-serif` | `58px` / `38px` | `400` | `-0.01em` / `1.08` |
| **Título de Seção (H2)** | `--font-serif` | `36px` / `28px` | `400` | `0.02em` / `1.2` |
| **Nome da Peça (H3)** | `--font-sans` | `12px` / `11px` | `500` | `0.08em` / `1.4` (`uppercase`) |
| **Menu de Navegação** | `--font-sans` | `11px` | `500` | `0.15em` / `1.0` (`uppercase`) |
| **Corpo de Texto** | `--font-sans` | `14px` / `14px` | `300` | `0.02em` / `1.6` |
| **Preço / Parcelas** | `--font-sans` | `14px` / `13px` | `500` | `0.04em` / `1.2` |
| **Botões (CTAs)** | `--font-sans` | `11px` | `500` | `0.18em` / `1.0` (`uppercase`) |

---

## 3. Regras de Layout & Direção de Arte (Swimwear)

* **Largura Máxima:** Banners hero ocupam `100vw` (full-bleed), preferencialmente com **fotos/vídeos leves de água em movimento, sol na pele e texturas de tecido**. Conteúdos e vitrines seguem container máximo de `1440px` com padding lateral de `48px` (desktop) e `16px` (mobile).
* **Grid de Produtos:**
  * Desktop: **4 colunas** (vitrine geral) ou **3 colunas** (destaques / conjuntos).
  * Mobile: **2 colunas**, com `gap: 12px`.
* **Proporção das Fotos:** Sempre vertical **`3:4`** (`aspect-[3/4]`) ou **`2:3`**, com `object-cover` e `object-center`/`object-top` para valorizar tanto o caimento do biquíni quanto o enquadramento.
* **Raio de Borda (`border-radius`):** **`0px` (cantos retos)** em cards, botões, inputs e banners, mantendo a leitura sofisticada e editorial.
* **Seções Específicas de Biquínis:** Prever blocos visuais para **"Monte seu Conjunto"** (combinar Top + Calcinha de tamanhos diferentes), **Seleção de Estampas/Cores** (swatches circulares pequenos de `14px` no card) e **Guia de Medidas**.
* **Sombras:** Evitar `box-shadow`. A leveza vem do **espaço em branco**, da cor areia (`#F6F3EE`) e de **linhas finas de `1px`**.

---

## 4. Componentes-Chave

### Cabeçalho (Header)
1. **Top Bar (Anúncio):** Fundo `#050505`[cite: 1], texto branco `#FFFFFF` em `10px`, `uppercase`, tracking `0.15em` (ex.: *FRETE GRÁTIS ACIMA DE R$ 499 • TROCA FÁCIL*).
2. **Navbar Principal:** Começa transparente sobre o banner hero (texto branco/dourado) e ganha fundo `#FFFFFF` sólido ao rolar a página. Logo **RM Dress** centralizada, categorias enxutas à esquerda (*Novidades, Biquínis, Maiôs, Saídas, Monte seu Conjunto*) e ícones finos (*stroke 1.25px*) à direita (Busca, Conta, Sacola).

### Botões
* **Primário (Comprar / Adicionar à Sacola):** Fundo `#050505`, texto `#FFFFFF`, cantos retos (`0px`), padding `14px 32px`. No hover, transição suave (`0.3s ease`) para `#CBB87D`[cite: 1] com texto `#050505`.
* **Secundário / Outline:** Fundo transparente, borda `1px solid #141414` (ou `#FFFFFF` sobre fotos escuras), texto na mesma cor. No hover, preenche com a cor da borda.

### Card de Produto (Biquínis)
* Sem bordas e sem fundo colorido ao redor do texto.
* **Imagem:** Proporção `3:4` com fundo `#F6F3EE`. No *hover* (desktop), troca suavemente (`0.4s ease`) para a segunda foto (costas da peça, detalhe da amarração ou textura do tecido).
* **Abaixo da foto:**
  1. Nome da peça em `12px` (`#141414`, `uppercase`, tracking `0.06em`) — ex.: *TOP CORTININHA DOURADO*.
  2. Bolinhas de cor (`12px`–`14px`, borda fina ativa) logo abaixo do nome.
  3. Preço (`R$ 249,00`) e parcelamento sutil em `#666666`.
* **Compra rápida no hover:** Seletor minimalista de tamanho (`PP`, `P`, `M`, `G`, `GG`) e aviso discreto se for *Top* ou *Calcinha avulsa*.

### Rodapé (Footer)
* Fundo `#050505`[cite: 1] com a logo **RM Dress** em dourado/branco.
* Links limpos em `#FFFFFF` / `#999999`, newsletter minimalista (*apenas linha inferior `1px solid #CBB87D`*)[cite: 1] e selos de pagamento/segurança discretos.

---

## 5. Diretriz Rápida para Tailwind CSS (`tailwind.config.ts`)

```ts
theme: {
  extend: {
    colors: {
      brand: {
        gold: '#CBB87D',
        goldDark: '#9E8B52',
        black: '#050505',
      },
      surface: {
        DEFAULT: '#FFFFFF',
        sand: '#F6F3EE',
        border: '#E5E0D5',
      },
    },
    fontFamily: {
      serif: ['var(--font-cormorant)', 'serif'],
      sans: ['var(--font-montserrat)', 'sans-serif'],
      script: ['var(--font-alex-brush)', 'cursive'],
    },
  },
}