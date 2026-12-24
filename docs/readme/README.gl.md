# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Galego** | [Os 85 idiomas](../../README.md)

Un complemento para Microsoft Excel que converte notación de acordes, progresións e marcas de forma musical en **diagramas de acordes inseridos directamente dentro das celas** — cun **Estudio PDF Vectorial Multirango 100% independente** (cero rasterización, cero artefactos JPEG, sen servidor), **85 idiomas de interface** e **actualización automática**.

---

## Características

- **Inserido directamente dentro das celas**: os diagramas substitúen o texto dentro das celas (`LocalImage` / *Colocar na cela*) con alternativa OOXML automática.
- **Notación ⇄ Diagrama bidireccional**: o texto orixinal, as posicións seleccionadas, os bloqueos, o instrumento e a afinación gárdanse no atributo `altText` da imaxe — volve ao texto, transpoñe diagramas directamente ou cambia de posición en calquera momento.
- **15 instrumentos + afinacións personalizadas**: guitarras de 6/7/8 cordas, guitalele, ukelele, mandolina, banjo de 4/5 cordas, baixo de 4/5 cordas, domra, balalaika e piano de 2 oitavas. Edita cada corda individualmente ou despraza toda a afinación ±½ ton.
- **Optimización global de transicións (algoritmo de Viterbi)**: escolle a secuencia de dixitación máis fluída ao longo dunha progresión (dentro dunha cela e entre celas veciñas dunha fila), incluído o acorde inicial.
- **Nota de baixo estrita nos acordes con baixo invertido**: en `C/G`, `D/F#`, `Am/F#`, garántese que a nota de baixo é o son máis grave.
- **Repeticións, casas, codas e segno**: marcas vectoriais nítidas (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). As filas con marcas superiores amplíanse automaticamente e os acordes irmáns reciben un recheo superior transparente para que todas as grellas de acordes manteñan o mesmo tamaño.
- **Estudio PDF Vectorial Multirango 100%**: vista previa páxina por páxina en directo, 0% ruído raster/JPEG, engade **múltiples rangos de Excel** na mesma folla ou en follas separadas, **aliña rangos entre si** ou coas marxes da páxina, todos os formatos ISO / US / ANSI / ARCH, tamaño de folla axustado á selección, formatos personalizados e combinados, marxes nos 4 lados e bordos de celas.
- **85 idiomas de interface**: segue automaticamente o **idioma de Excel**, o **idioma do sistema operativo** ou a selección **manual** (cambio automático ao inglés para idiomas non compatibles).
- **Actualización automática**: comproba `version.json` en segundo plano e aplica actualizacións cun só clic (ou enlaza ao instalador máis recente cando cambia o manifesto).
- **Desfacer integrado**: historial de 15 pasos que restaura o contido das celas, as alturas das filas e os anchos das columnas.

---

## Instalación

Descarga o instalador para o teu sistema operativo desde [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Non precisa Node.js, servidor local nin permisos de administrador.

### Windows (Excel de escritorio)

1. Descarga **`ExcelChordDiagrams-Setup-win.exe`**.
2. Executa o instalador (se Windows SmartScreen avisa dun ficheiro sen asinar: *Máis información → Executar de todos os xeitos*).
3. Reinicia Microsoft Excel.
4. Fai clic en **Chord Diagrams** na pestana **Inicio** (ou *Inserir → Complementos → Complementos de desenvolvedor*).

**Desinstalación**: *Configuración de Windows → Aplicacións → Excel Chord Diagrams (Excel Add-in) → Desinstalar*.

### macOS (Excel de escritorio)

1. Descarga **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Abre o `.dmg`, fai clic dereito en **`Install Excel Chord Diagrams.app`** → **Abrir**.
3. Reinicia Microsoft Excel.
4. Abre **Inserir → Complementos → Os meus complementos** (ou **Inicio → Chord Diagrams**).

**Desinstalación**: abre o `.dmg` e executa **`Uninstall Excel Chord Diagrams.app`** (ou elimina `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) e reinicia Excel.

### Excel para a Web / Linux

1. Descarga **`manifest.xml`** da última versión (ou directamente desde `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Abre un libro en Excel para a web.
3. Vai a **Inicio → Complementos → Máis complementos → Os meus complementos → Cargar o meu complemento** e selecciona `manifest.xml`.

---

## Inicio Rápido

1. Escribe acordes ou progresións nas celas de Excel (un acorde ou varios compases por cela).
2. Abre o panel de tarefas **Chord Diagrams** e escolle o instrumento e a afinación.
3. Selecciona as celas ou toda a partitura (os títulos sinxelos como `INTRO` ou `VERSE` ignóranse automaticamente) e fai clic en **Converter selección en diagramas**.
4. Fai clic en calquera cela de acorde para cambiar de posición no **Inspector de Celas**, transpoñer a selección (`-2`, `-1`, `+1`, `+2`) ou abrir o **Estudio PDF Vectorial**.

---

## Sintaxe de Notación

### Acordes e Progresións

| Sintaxe | Significado |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Acorde individual (Internacional `B`/`Bb` por defecto; Europea `H`/`B` en Configuración) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Acorde con baixo invertido (a nota de baixo é estritamente a máis grave) |
| `Am F C G` ou `\| Am \| F \| C \| G \|` | Progresión nunha cela (`\|` debuxa unha liña de compás discontinua) |

### Repeticións, Casas, Codas e Navegación (Notación Internacional)

| Sintaxe | Marca Renderizada |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Barra de repetición inicial / final / dobre |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Final de repetición con número de repeticións |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Casa de repetición sobre o acorde |
| `Segno` ou `𝄋` | Signo de Segno |
| `Coda` ou `𝄌` ou `⊕` | Signo de Coda con etiqueta |
| `To Coda` / `al Coda` / `→ Coda` | Indicación de salto á Coda |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Retorno ao Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Retorno ao inicio e final |

As marcas funcionan tanto **xunto con acordes** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) como en **celas independentes** (`Coda`, `D.S. al Coda`, `|:`).

### Exemplo de Folla de Canción en Excel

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

## Instrumentos Compatibles

| Categoría | Instrumentos |
| --- | --- |
| **Guitarras** | Guitarra de 6 cordas (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Clásica de 7 cordas (Open G), Eléctrica de 7 cordas, Guitarra de 8 cordas, Guitalele |
| **Folk / Pequenos** | Ukelele (High-G, Low-G, D-tuning, Barítono), Mandolina / Domra de 4 cordas, Banjo tenor de 4 cordas / Bouzouki, Banjo de 5 cordas, Domra de 3 cordas, Balalaika de 3 cordas |
| **Baixos** | Baixo de 4 cordas, Baixo de 5 cordas |
| **Teclados** | Piano / Sintetizador (teclado de 2 oitavas con inversións e condución de voces) |

Afina cordas individuais ou transpoñe toda a afinación ±½ ton directamente no panel de tarefas.

---

## Estudio PDF Vectorial (Multirango)

A exportación a PDF integrada de Excel e *Microsoft Print to PDF* recomprimen as imaxes das celas en JPEG con perdas, creando artefactos visibles arredor das liñas.
O **Estudio PDF Vectorial** xera **PDF 100% vectoriais** directamente a partir de primitivas SVG e fontes TrueType incrustadas (cero imaxes raster, cero JPEG):

- **Múltiples rangos nunha ou varias follas**:
  - **+ Engadir Selección** e **+ Engadir Folla** capturan rangos adicionais directamente desde Excel na páxina PDF actual ou nunha nova.
  - Cada rango ten aliñación, escala, bordos, tema e páxina de destino independentes.
- **Aliñación relativa entre rangos**:
  - Cando 2 ou máis rangos comparten páxina, ancora calquera rango respecto a outro: **debaixo**, **enriba**, **á dereita**, **á esquerda** ou **superposición / aliñación de eixe**.
  - Aliñación do eixe transversal: **inicio**, **centro**, **fin** ou **igualar o tamaño da ancoraxe**.
  - Espazo configurable, desprazamento fino `X / Y` e accións rápidas: **Apiar verticalmente**, **Un ao carón do outro**, **Distribuír vert. / horiz.**
- **Formatos de papel**:
  - **Axustar á selección** (envolve automaticamente todos os rangos da páxina + marxes)
  - **Todos os estándares ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Estándares US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Formatos personalizados e combinados**: `mm / cm / in / pt`, follas en mosaico (`A4×3`), follas unidas (`A4 + A5`), eixes mixtos e axustes por páxina
- **Marxes, bordos e aliñación**: marxes nos 4 lados, aliñación na folla `3×3` por bloque, bordos (sen bordos / liñas de grella suaves / bordos de Excel / ambos).

---

## Idioma da Interface e Actualización Automática

- **Orixe do idioma** (*Configuración → Idioma da Interface*):
  - **Seguir o idioma de Excel** (por defecto), **Seguir o idioma do sistema** ou **Manual** (85 idiomas).
  - Os idiomas de Excel/sistema non compatibles cambian automaticamente ao **inglés**.
  - Cando se detecta ruso como idioma de Excel/sistema, un cadro de diálogo ofrece **ucraíno**, **inglés** ou o **idioma do país do usuario** (cando sexa compatible).
- **Actualización automática** (*Configuración → Actualización Automática*):
  - Comproba automaticamente `version.json` ao iniciar.
  - Aplica actualizacións web sen interrupcións (ou mediante **Actualizar agora**); enlaza directamente ao instalador máis recente cando se actualiza o manifesto.

---

## Desenvolvemento Local e Versións

Require **Node.js 20+**.

```bash
npm install
npm test              # Executar todas as probas de Vitest
npm run dev           # Servidor de desenvolvemento HTTPS local en https://localhost:3443
npm run build:pages   # Compilar paquete estático de GitHub Pages + manifest.xml + version.json
```

### Publicar unha Nova Versión

1. Incrementa a versión en `package.json`, fai commit e push a `main` — GitHub Pages desprégase automaticamente.
2. Etiqueta e fai push para compilar e anexar `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` e `SHA256SUMS.txt` a **GitHub Releases**:

```bash
git tag v1.1.0
git push origin v1.1.0
```

---

## Licenza

Código: [Licenza MIT](../../LICENSE).
Fontes PDF incrustadas (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
