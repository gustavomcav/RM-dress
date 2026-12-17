# page1.md — Instruções para Geração da Home Page (RM Dress)

> **Objetivo:** Criar a página inicial **estática** (sem necessidade de back-end ou banco de dados por enquanto) da loja de biquínis e resortwear de luxo **RM Dress**, seguindo fielmente a estrutura visual do wireframe fornecido[cite: 2] e as diretrizes de cores e tipografia do `DESIGN.md`.

---

## 1. Requisitos Técnicos
* **Stack sugerida:** Next.js (App Router) + React + TypeScript + Tailwind CSS (ou HTML/Tailwind estático).
* **Interatividade local (Front-end apenas):** usar `useState` apenas para alternar filtros na seção *Destaques*, selecionar cor/tamanho no bloco *Monte seu Conjunto* e simular a abertura/adição na sacola (sem chamadas de API).
* **Imagens:** Como a página é estática, utilize blocos placeholder elegantes na cor areia (`#F6F3EE`) com proporção `3:4` (`aspect-[3/4]`) — prontos para serem substituídos por fotos reais.
* **Ícones:** Usar biblioteca minimalista de linha fina (`lucide-react`, com `strokeWidth={1.25}`).

---

## 2. Estrutura da Página (De Cima para Baixo)

### A. Cabeçalho Flutuante (Header)
* **Formato:** Barra em formato pílula/arredondada (`rounded-full`) flutuando sobre o topo do banner hero, com fundo branco (`#FFFFFF`), padding horizontal confortável e margem superior (`top-4 mx-6`)[cite: 2].
* **Esquerda:** Links de navegação em `11px`, `uppercase`, `tracking-[0.15em]`, cor `#141414`:
  * `NOVIDADES` | `BIQUÍNIS` | `MAIÔS` | `SAÍDAS`[cite: 2]
* **Centro:** Logo **RM Dress** em destaque (combinando tipografia serifada em dourado/preto)[cite: 1, 2].
* **Direita:**
  * Campo/ícone de busca (`BUSCAR`)
  * Ícone de conta/usuário
  * Ícone de sacola de compras com contador circular preto (`0`)[cite: 2]

---

### B. Seção 1: Hero Banner (Full-Bleed)
* **Fundo:** Escuro / Preto absoluto (`#050505`), ocupando `100%` da largura e cerca de `75vh`–`85vh` de altura (pronto para receber foto ou vídeo escuro/ensolarado ao fundo)[cite: 2].
* **Alinhamento do conteúdo:** À esquerda, dentro do container principal (`max-w-[1440px] mx-auto px-12`)[cite: 2].
* **Elementos (em ordem vertical):**
  1. **Eyebrow (subtítulo superior):** `NEW COLLECTION 2027` em `10px`, `uppercase`, tracking amplo, cor dourada (`#CBB87D`) ou cinza claro[cite: 2].
  2. **Título Principal (H1):** `Solar & Atemporal` em fonte serifada (`Cormorant Garamond`), `56px` (desktop) / `38px` (mobile), cor branca (`#FFFFFF`)[cite: 2].
  3. **Descrição curta:** 2 linhas de texto em `#CCCCCC`, `14px`, peso leve (ex.: *"Peças desenhadas para iluminar a silhueta com tecidos tecnológicos e acabamentos banhados a ouro."*).
  4. **Dois botões lado a lado (cantos retos `0px`):**
     * **Primário:** `VER COLEÇÃO` — Fundo branco ou `#CBB87D` e texto preto (`#050505`)[cite: 2].
     * **Secundário (Outline):** `MONTE SEU CONJUNTO` — Fundo transparente, borda `1px solid #FFFFFF`, texto branco (rolagem suave para a seção *Monte seu Conjunto*)[cite: 2].

---

### C. Seção 2: Novidades (Grid de 3 Colunas)
* **Fundo:** Branco (`#FFFFFF`), espaçamento vertical generoso (`py-20`)[cite: 2].
* **Cabeçalho da seção:**
  * Esquerda: Título `Novidades` (`font-serif`, `36px`, `#141414`)[cite: 2].
  * Direita: Link discreto `VER TODAS →` (`11px`, `uppercase`, `tracking-[0.12em]`)[cite: 2].
* **Grid:** **3 colunas** iguais no desktop (`grid-cols-1 md:grid-cols-3 gap-6`)[cite: 2].
* **Estrutura de cada card (placeholder editorial):**
  * Bloco de imagem vertical (`aspect-[3/4]`, fundo `#F6F3EE`, cantos retos `0px`)[cite: 2].
  * Abaixo da imagem, uma linha em `flex justify-between items-center` com:
    * Esquerda: Nome da categoria (`Biquínis`, `Maiôs`, `Saídas de Praia`) em `13px`, `#141414`[cite: 2].
    * Direita: Descrição curta ou contagem (`Cortininha • Asadelta`, `Modelagens exclusivas`, `Linho & Tule leve`) em `11px`, `#666666`[cite: 2].

---

### D. Seção 3: Destaques (Grid de 4 Colunas com Filtros)
* **Fundo:** Areia claro (`#F6F3EE`), `py-20`[cite: 2].
* **Cabeçalho da seção:**
  * Esquerda: Título `Destaques` (`font-serif`, `36px`, `#141414`)[cite: 2].
  * Direita: Botões de filtro em linha (tabs) com cantos retos:
    * `TODOS` (ativo: fundo `#050505`, texto `#FFFFFF`)
    * `BIQUÍNIS` (inativo: fundo transparente, borda `1px solid #E5E0D5`, texto `#141414`)
    * `MAIÔS & SAÍDAS`
    * Abaixo ou ao lado: link `VER TODOS`[cite: 2].
* **Grid:** **4 colunas** no desktop (`grid-cols-2 md:grid-cols-4 gap-6`)[cite: 2].
* **Estrutura de cada Card de Produto:**
  * **Área da foto:** Proporção `aspect-[3/4]`, fundo branco ou `#EDE9E1`, com um **botão de favoritar (coração)** circular branco (`rounded-full`) no canto superior direito[cite: 2].
  * **Informações abaixo da foto:**
    1. Nome do produto (`11px`, `uppercase`, `font-medium`, `#141414`):
       * Ex. 1: `TOP CORTININHA DOURADO`
       * Ex. 2: `CALCINHA LACINHO AREIA`
       * Ex. 3: `MAIÔ RECORTE ASSIMÉTRICO`
       * Ex. 4: `SAÍDA LONGA LINHO BRANCO`[cite: 2]
    2. **Bolinhas de cor (Swatches):** 2 a 3 círculos de `12px` (ex.: `#CBB87D`, `#050505`, `#D8CFC2`) com borda fina no ativo[cite: 2].
    3. **Preço:** `R$ 249,00` (`13px`, `font-medium`, `#141414`)[cite: 2].
    4. **Parcelamento:** `ou 3x de R$ 83,00 sem juros` (`11px`, `#666666`)[cite: 2].

---

### E. Seção 4: Monte seu Conjunto (Interativa no Front-end)
* **Fundo:** Branco (`#FFFFFF`), `py-24`[cite: 2].
* **Cabeçalho da seção:**
  * Título `Monte seu Conjunto` (`font-serif`, `36px`, `#141414`)[cite: 2].
  * Subtítulo: *"Combine seu top e calcinha nos tamanhos que ficam perfeitos no seu corpo."* (`14px`, `#666666`)[cite: 2].
* **Grid Principal:** **2 colunas** lado a lado (`grid-cols-1 md:grid-cols-2 gap-10 mt-10`)[cite: 2]:
  * **Coluna Esquerda — `Selecione o seu Top`:**
    * Imagem grande (`aspect-[3/4]`, fundo `#F6F3EE`)[cite: 2].
    * Linha com nome (`TOP CORTININHA DOURADO`) à esquerda e preço (`R$ 199,00`) à direita[cite: 2].
    * Seletor de tamanho em quadrados retos (`PP`, `P`, `M`, `G`, `GG`): o selecionado fica com fundo `#050505` e texto `#FFFFFF`; os outros com borda `1px solid #E5E0D5`[cite: 2].
  * **Coluna Direita — `Selecione sua Calcinha`:**
    * Imagem grande (`aspect-[3/4]`, fundo `#F6F3EE`)[cite: 2].
    * Linha com nome (`CALCINHA LACINHO AREIA`) à esquerda e preço (`R$ 179,00`) à direita[cite: 2].
    * Seletor de tamanho (`PP`, `P`, `M`, `G`, `GG`) com o mesmo estilo[cite: 2].
* **Barra de Resumo Inferior:**
  * Fundo `#F6F3EE`, `p-6`, `mt-8`, `flex flex-col md:flex-row justify-between items-center`[cite: 2].
  * Esquerda: Texto `"Seu conjunto: Top P + Calcinha M"` e total em destaque (**`R$ 378,00`**)[cite: 2].
  * Direita: Botão primário reto (`0px`): **`ADICIONAR CONJUNTO À SACOLA`** (fundo `#050505`, texto `#FFFFFF`, hover `#CBB87D` com texto preto)[cite: 2].

---

### F. Rodapé (Footer)
* **Fundo:** Preto absoluto (`#050505`), texto branco e cinza (`#999999`), `pt-16 pb-8`[cite: 2].
* **Grid Superior:** **4 colunas** (`grid-cols-1 md:grid-cols-4 gap-10`)[cite: 2]:
  1. **Marca:** Logo **RM Dress** em dourado/branco + breve descrição institucional (*"Resortwear de luxo feito no Brasil com acabamento impecável."*)[cite: 1, 2].
  2. **Institucional:** *Sobre a RM Dress, Trocas e Devoluções, Política de Privacidade, Guia de Medidas, Trabalhe Conosco*[cite: 2].
  3. **Atendimento:** *Fale Conosco, WhatsApp Oficial, Dúvidas Frequentes, Rastreie seu Pedido, Revendedoras*[cite: 2].
  4. **Newsletter:** Título `NEWSLETTER`, texto curto (*"Receba lançamentos exclusivos e 10% off na primeira compra"*), input com **apenas borda inferior** (`border-b border-[#CBB87D] bg-transparent`) e botão `ENVIAR` em dourado (`#CBB87D`)[cite: 1, 2].
* **Barra Inferior (Copyright):**
  * Linha divisória fina (`border-t border-white/10 mt-12 pt-6 flex justify-between text-[11px] text-[#777777]`).
  * Esquerda: `© 2026 RM Dress. Todos os direitos reservados.`[cite: 2]
  * Direita: `PIX • CARTÃO • FRETE PARA TODO O BRASIL`[cite: 2].