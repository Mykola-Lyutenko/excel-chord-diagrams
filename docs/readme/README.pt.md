# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Português** | [Todos os 85 idiomas](../../README.md)

Um suplemento do Microsoft Excel que converte cifras de acordes, progressões e marcas de forma musical em **diagramas de acordes incorporados diretamente dentro das células** — com um **Estúdio PDF vetorial multi-intervalo 100% vetorial** independente (zero rasterização, zero artefatos JPEG, sem servidor), uma guia **Áudio** integrada para reprodução realista e exportação em **WAV / MP3 / MIDI**, **85 idiomas de interface** e **atualização automática**.

---

## Recursos

- **Incorporado diretamente nas células**: os diagramas substituem o texto dentro das células (`LocalImage` / *Colocar na Célula*) com fallback OOXML automático.
- **Bidirecional Cifra ⇄ Diagrama**: texto original, voicings selecionados, travas, instrumento e afinação ficam gravados no `altText` da imagem — reverta para texto, transponha diagramas diretamente ou troque voicings a qualquer momento.
- **15 instrumentos + afinações personalizadas**: violões/guitarras de 6/7/8 cordas, guitalele, ukulele, bandolim, banjo de 4/5 cordas, baixo de 4/5 cordas, domra, balalaica e piano de 2 oitavas. Edite cada corda individualmente ou desloque toda a afinação em ±½ tom.
- **Otimização global de transições (algoritmo de Viterbi)**: escolhe a sequência de digitações mais suave em todo o intervalo selecionado, na ordem de leitura do idioma ativo da interface (LTR / RTL), incluindo o acorde inicial.
- **Polegar (`0`) na 6ª corda**: opcional (ativado por padrão), posicionamento do polegar por cima do braço na 6ª corda para voicings ergonômicos em violão/guitarra de 6 cordas (por exemplo, `D/F#`: `6→0`, `5–4` soltas, `3→1`, `2→3`, `1→2`).
- **Nota de baixo estrita para acordes com barra (slash)**: em `C/G`, `D/F#`, `Am/F#`, a nota do baixo é garantidamente a mais grave.
- **Ritornelos, voltas, codas e segno**: marcas vetoriais nítidas (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Linhas com marcas superiores expandem-se automaticamente e os acordes vizinhos recebem preenchimento superior transparente para manter todas as grades com o mesmo tamanho.
- **Reprodução e exportação de áudio (guia Áudio)**: reproduz as células selecionadas do Excel (`1 cell = 1 measure`) respeitando todas as repetições e saltos, com 10 bancos integrados de samples de estúdio de 48 kHz, estilos de execução para instrumentos com trastes (*batida/strum*, *dedilhado/fingerpicking*, *toque único*, *arpejo*), estilos de piano (*acorde*, *arpejo*, *acorde quebrado* uma vez ou repetindo), fórmulas de compasso e durações de acordes configuráveis, 3 modos de taxa de amostragem e exportação offline para **WAV (16/24-bit)**, **MP3** e **MIDI**.
- **Estúdio PDF vetorial 100% (multi-intervalo)**: pré-visualização página a página ao vivo, 0% ruído raster/JPEG, adicione **múltiplos intervalos do Excel** na mesma folha ou em folhas separadas, **alinhe intervalos entre si** ou às margens da página, todos os formatos ISO / US / ANSI / ARCH, tamanho ajustado à seleção, formatos personalizados e combinados, margens nos 4 lados e bordas de células.
- **85 idiomas de interface**: segue automaticamente o **idioma do Excel**, o **idioma do sistema** ou escolha **manual** (fallback automático para inglês em idiomas não suportados).
- **Atualização automática**: verifica `version.json` em segundo plano e aplica atualizações com um clique (ou direciona para o instalador mais recente quando o manifesto muda).
- **Desfazer integrado**: histórico de 15 etapas que restaura conteúdo das células, alturas das linhas e larguras das colunas.

---

## Instalação

Baixe o instalador para seu sistema operacional em [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Não requer Node.js, servidor local nem privilégios de administrador.

### Windows (Excel Desktop)

1. Baixe **`ExcelChordDiagrams-Setup-win.exe`**.
2. Execute o instalador (se o Windows SmartScreen avisar sobre arquivo não assinado: *Mais informações → Executar assim mesmo*).
3. Reinicie o Microsoft Excel.
4. Clique em **Chord Diagrams** na guia **Página Inicial** (ou *Inserir → Suplementos → Suplementos de Desenvolvedor*).

**Desinstalar**: *Configurações do Windows → Aplicativos → Excel Chord Diagrams (Excel Add-in) → Desinstalar*.

### macOS (Excel Desktop)

1. Baixe **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Abra o `.dmg`, clique com o botão direito em **`Install Excel Chord Diagrams.app`** → **Abrir**.
3. Reinicie o Microsoft Excel.
4. Abra **Inserir → Suplementos → Meus Suplementos** (ou **Página Inicial → Chord Diagrams**).

**Desinstalar**: abra o `.dmg` e execute **`Uninstall Excel Chord Diagrams.app`** (ou remova `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) e reinicie o Excel.

### Excel para a Web / Linux

1. Baixe **`manifest.xml`** da versão mais recente (ou diretamente em `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Abra uma pasta de trabalho no Excel para a Web.
3. Vá em **Página Inicial → Suplementos → Mais Suplementos → Meus Suplementos → Carregar Meu Suplemento** e selecione `manifest.xml`.

---

## Início rápido

1. Digite acordes ou progressões em células do Excel (um acorde ou vários compassos por célula).
2. Abra o painel **Chord Diagrams** e escolha seu instrumento e afinação.
3. Selecione as células ou toda a cifra (títulos simples como `INTRO` ou `VERSE` são ignorados automaticamente) e clique em **Converter seleção em diagramas**.
4. Clique em qualquer célula com acorde para trocar voicings no **Inspetor de célula**, transpor a seleção (`-2`, `-1`, `+1`, `+2`) ou abrir o **Estúdio PDF vetorial**.
5. Mude para a guia **Áudio** para ouvir o intervalo selecionado, escolher batida, dedilhado ou acompanhamento de piano, ajustar a fórmula de compasso e as durações de acorde por célula e exportar para **WAV**, **MP3** ou **MIDI**.

---

## Sintaxe de notação

### Acordes e progressões

| Sintaxe | Significado |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Acorde simples (Internacional `B`/`Bb` padrão; Europeia `H`/`B` nas Configurações) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Acorde com baixo invertido (baixo estritamente mais grave) |
| `Am F C G` ou `\| Am \| F \| C \| G \|` | Progressão em uma célula (`\|` desenha uma barra de compasso tracejada) |
| `N.C.` / `%` (ou `𝄎`) | Pausa sem acorde / repetir compasso anterior na guia Áudio |

### Ritornelos, voltas, codas e navegação (notação internacional)

| Sintaxe | Marca exibida |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Barra de repetição início / fim / dupla |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Fim de repetição com contagem |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Chave de volta acima do acorde (incluindo voltas múltiplas e aninhadas) |
| `Segno` ou `𝄋` | Sinal Segno |
| `Coda` ou `𝄌` ou `⊕` | Sinal Coda com rótulo |
| `To Coda` / `al Coda` / `→ Coda` | Salto para Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Retorno ao Segno (`con rep.` reproduz novamente as repetições internas no retorno) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Retorno ao início (`con rep.` com repetições) e finalização |

As marcas funcionam tanto **junto aos acordes** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) quanto em **células isoladas** (`Coda`, `D.S. al Coda`, `|:`).

### Exemplo de cifra no Excel

| | A | B | C | D |
| --- | --- | --- | --- | --- |
| **1** | `INTRO` | | | |
| **2** | `G` | `D/F#` | `Cadd9/E` | `Dsus4 D` |
| **3** | `VERSES` | | | |
| **4** | `Segno \|: Cmaj9 C` | `Dsus4 D` | `G` | `G/B (To Coda)` |
| **5** | `[1.] Am7` | `C/G` | `D/F#` | `G/B :\| x2` |
| **6** | `[2.] Am7` | `C/G` | `B7sus4/F#` | `B7` |
| **7** | `Coda` | `Em7` | `G/D` | `G Fine` |

---

## Instrumentos suportados

| Categoria | Instrumentos |
| --- | --- |
| **Guitarras e violões** | Violão/Guitarra 6 cordas (Padrão, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Clássico 7 cordas (Open G), Guitarra elétrica 7 cordas, Guitarra 8 cordas, Guitalele |
| **Folk / Pequenos** | Ukulele (High-G, Low-G, afinação D, Barítono), Bandolim / Domra 4 cordas, Banjo tenor 4 cordas / Bouzouki, Banjo 5 cordas, Domra 3 cordas, Balalaica 3 cordas |
| **Contrabaixos** | Baixo 4 cordas, Baixo 5 cordas |
| **Teclados** | Piano / Sintetizador (teclado flutuante de 2 oitavas ancorado em `C/F`, voicings de 1 mão com até 5 notas dentro de uma 9ª, inversões reais com baixo em barra e condução de vozes) |

Afine cordas individuais ou transponha toda a afinação em ±½ tom diretamente no painel.

---

## Estúdio PDF vetorial (multi-intervalo)

A exportação de PDF nativa do Excel e o *Microsoft Print to PDF* recomprimem imagens das células em JPEG com perdas, gerando artefatos visíveis ao redor das linhas.
O **Estúdio PDF vetorial** gera **PDFs 100% vetoriais** diretamente a partir de primitivas SVG e fontes TrueType incorporadas (zero imagens raster, zero JPEG):

- **Múltiplos intervalos em uma ou várias páginas**:
  - **+ Adicionar seleção** e **+ Adicionar planilha** capturam intervalos adicionais diretamente do Excel na página PDF atual ou em uma nova.
  - Cada intervalo possui alinhamento, escala, bordas, tema e página de destino independentes.
- **Alinhamento relativo entre intervalos**:
  - Quando 2 ou mais intervalos dividem uma página, ancore qualquer intervalo em relação a outro: **abaixo**, **acima**, **à direita**, **à esquerda** ou **sobreposição / alinhamento de eixo**.
  - Alinhamento no eixo transversal: **início**, **centralizar**, **fim** ou **igualar tamanho de referência**.
  - Espaçamento configurável, deslocamento fino `X / Y` e ações rápidas: **Empilhar vert.**, **Lado a lado**, **Distribuir vert. / horiz.**
- **Formatos de papel**:
  - **Ajustar à seleção** (ajusta automaticamente a página a todos os intervalos + margens)
  - **Todos os padrões ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Padrões US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Formatos personalizados e combinados**: `mm / cm / in / pt`, múltiplas folhas (`A4×3`), folhas unidas (`A4 + A5`), eixos mistos e personalizações por página
- **Margens, bordas e alinhamento**: margens nos 4 lados, alinhamento `3×3` por bloco na página, bordas (sem bordas / linhas de grade sutis / bordas do Excel / ambos).

---

## Reprodução e exportação de áudio (guia Áudio)

A guia dedicada **Áudio** reproduz as células selecionadas do Excel (tanto diagramas convertidos usando exatamente seus voicings e afinação salvos quanto texto simples de acordes) e exporta arquivos de áudio totalmente offline, sem nenhum servidor:

- **1 célula = 1 compasso, estilos por célula e desenrolamento da forma musical**:
  - **Andamento e fórmula de compasso** e **Estilo de execução** funcionam como a formatação de células do Excel: aplicam-se a toda a seleção, a uma única célula ou a qualquer subconjunto de compassos (no Excel ou na linha do tempo por clique, `Shift`, `Ctrl` ou clicando no título de uma seção), e cada célula mantém seu próprio BPM, fórmula de compasso, divisão da duração dos acordes (`3 + 1`, etc.) e estilo de execução.
  - Desenrola automaticamente repetições (`|: ... :|`, `xN`), voltas múltiplas e aninhadas (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, pausas (`N.C.`) e repetições de compasso simile (`%`).
  - Suporta fórmulas de compasso configuráveis (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, personalizada), andamento (`BPM`), metrônomo e destaque ao vivo do compasso atual.
- **Estilos de execução para instrumentos com trastes**:
  - **Batida (Strum)** — predefinições integradas e editor em grade de passos (`↓`, `↓s`, `↑`, `✕`, `B`, abafado).
  - **Dedilhado (Fingerpicking)** — editor em matriz por função das cordas (`1`, `2`, `3`, `B2`, `B`).
  - **Toque** ou **Arpejo** — uma vez no início do acorde **ou repetindo na duração rítmica escolhida** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), com direção e tempo de rolagem configuráveis.
- **Estilos de execução de piano**:
  - **Acorde em bloco**, **Arpejo** ou **Acorde quebrado** (editor em matriz de vozes).
  - Cada modo toca **uma vez no início de cada acorde** ou **repete na duração rítmica escolhida** (semibreve, mínima, semínima, colcheia, pontuada e tercina).
- **Samples de estúdio de 48 kHz e taxa de amostragem configurável**:
  - 10 bancos integrados de samples de estúdio de 48 kHz (violões com cordas de aço e nylon, guitarra elétrica, ukulele, baixo, piano de cauda, piano elétrico, harpa/cordas dedilhadas) + sintetizador alternativo de latência zero.
  - **3 modos de taxa de amostragem ao vivo**: **Auto** (`48 kHz` com fallback automático para a taxa do sistema do driver do SO), **Sistema** e **Manual** (com fallback seguro para a taxa do sistema caso o driver de áudio do SO rejeite a taxa solicitada).
- **Exportação offline de arquivos de áudio**:
  - Exportação com um clique para **WAV** (`16-bit` / `24-bit PCM` com taxa de amostragem selecionável), **MP3** (`128 / 192 / 256 / 320 kbps`) e **MIDI** (`.mid`).

---

## Idioma da interface e atualização automática

- **Origem do idioma** (*Configurações → Idioma da interface*):
  - **Seguir idioma do Excel** (padrão), **Seguir idioma do sistema** ou **Manual** (85 idiomas).
  - Idiomas do Excel/sistema não suportados recorrem automaticamente ao **inglês**.
  - Quando russo é detectado como idioma do Excel/sistema, um aviso oferece **ucraniano**, **inglês** ou o **idioma do país do usuário** (quando suportado).
- **Atualização automática** (*Configurações → Atualização automática*):
  - Verifica automaticamente `version.json` na inicialização.
  - Aplica atualizações web de forma transparente (ou por **Atualizar agora**); direciona ao instalador mais recente quando o manifesto é atualizado.

---

## Desenvolvimento local e lançamentos

Requer **Node.js 20+**.

```bash
npm install
npm test              # Executar todos os testes Vitest
npm run dev           # Servidor HTTPS local em https://localhost:3443
npm run build:pages   # Gerar pacote estático do GitHub Pages + manifest.xml + version.json
```

### Publicando uma nova versão

1. Atualize a versão em `package.json`, faça commit e push para `main` — o GitHub Pages é publicado automaticamente.
2. Crie e envie uma tag para compilar e anexar `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` e `SHA256SUMS.txt` no **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Licença

Código: [Licença MIT](../../LICENSE).
Fontes PDF incorporadas (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Samples de áudio de estúdio: CC0 1.0 Public Domain e `jlearman.jRhodes3c` (CC BY 4.0) — consulte [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
