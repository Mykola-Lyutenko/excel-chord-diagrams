# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Español** | [Los 85 idiomas](../../README.md)

Un complemento de Microsoft Excel que convierte notación de acordes, progresiones y marcas de forma musical en **diagramas de acordes incrustados directamente dentro de las celdas** — con un **Estudio PDF vectorial multirango 100 % vectorial** independiente (cero rasterización, cero artefactos JPEG, sin servidor), **85 idiomas de interfaz** y **actualización automática**.

---

## Características

- **Incrustado directamente en las celdas**: los diagramas reemplazan el texto dentro de las celdas (`LocalImage` / *Colocar en celda*) con respaldo OOXML automático.
- **Bidireccional Notación ⇄ Diagrama**: el texto original, los voicings elegidos, bloqueos, instrumento y afinación se guardan en el `altText` de la imagen — revierte a texto, transpone diagramas directamente o cambia voicings en cualquier momento.
- **15 instrumentos + afinaciones personalizadas**: guitarras de 6/7/8 cuerdas, guitalele, ukelele, mandolina, banjo de 4/5 cuerdas, bajo de 4/5 cuerdas, domra, balalaika y piano de 2 octavas. Edita cualquier cuerda individualmente o desplaza toda la afinación en ±½ tono.
- **Optimización global de transiciones (algoritmo de Viterbi)**: elige la secuencia de digitaciones más fluida en toda una progresión (dentro de una celda y entre celdas vecinas en una fila), incluido el acorde inicial.
- **Nota de bajo estricta para acordes con barra (slash)**: en `C/G`, `D/F#`, `Am/F#`, la nota del bajo se garantiza como el sonido más grave.
- **Repeticiones, casillas, codas y segno**: marcas vectoriales nítidas (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Las filas con marcas superiores se expanden automáticamente y los acordes vecinos reciben relleno superior transparente para que todas las rejillas mantengan idéntico tamaño.
- **Estudio PDF vectorial 100 % (multirango)**: vista previa página por página en vivo, 0 % ruido raster/JPEG, añade **múltiples rangos de Excel** en la misma hoja o en hojas separadas, **alinea rangos entre sí** o con los márgenes de página, todos los formatos ISO / US / ANSI / ARCH, tamaño ajustado a la selección, formatos personalizados y combinados, márgenes en los 4 lados y bordes de celda.
- **85 idiomas de interfaz**: sigue automáticamente el **idioma de Excel**, el **idioma del sistema** o selección **manual** (respaldo automático al inglés para idiomas no compatibles).
- **Actualización automática**: comprueba `version.json` en segundo plano y aplica actualizaciones en un clic (o enlaza al último instalador cuando cambia el manifiesto).
- **Deshacer integrado**: historial de 15 pasos que restaura contenido de celdas, alturas de fila y anchos de columna.

---

## Instalación

Descarga el instalador para tu sistema operativo desde [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
No requiere Node.js, servidor local ni permisos de administrador.

### Windows (Excel de escritorio)

1. Descarga **`ExcelChordDiagrams-Setup-win.exe`**.
2. Ejecuta el instalador (si Windows SmartScreen advierte de un archivo sin firmar: *Más información → Ejecutar de todas formas*).
3. Reinicia Microsoft Excel.
4. Haz clic en **Chord Diagrams** en la pestaña **Inicio** (o *Insertar → Complementos → Complementos de desarrollador*).

**Desinstalar**: *Configuración de Windows → Aplicaciones → Excel Chord Diagrams (Excel Add-in) → Desinstalar*.

### macOS (Excel de escritorio)

1. Descarga **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Abre el `.dmg`, haz clic derecho en **`Install Excel Chord Diagrams.app`** → **Abrir**.
3. Reinicia Microsoft Excel.
4. Abre **Insertar → Complementos → Mis complementos** (o **Inicio → Chord Diagrams**).

**Desinstalar**: abre el `.dmg` y ejecuta **`Uninstall Excel Chord Diagrams.app`** (o elimina `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) y reinicia Excel.

### Excel para la Web / Linux

1. Descarga **`manifest.xml`** de la última versión (o directamente desde `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Abre un libro en Excel para la Web.
3. Ve a **Inicio → Complementos → Más complementos → Mis complementos → Cargar mi complemento** y selecciona `manifest.xml`.

---

## Inicio rápido

1. Escribe acordes o progresiones en celdas de Excel (un acorde o varios compases por celda).
2. Abre el panel **Chord Diagrams** y elige tu instrumento y afinación.
3. Selecciona las celdas o toda la hoja de acordes (los títulos simples como `INTRO` o `VERSE` se ignoran automáticamente) y haz clic en **Convertir selección en diagramas**.
4. Haz clic en cualquier celda de acorde para cambiar voicings en el **Inspector de celda**, transponer la selección (`-2`, `-1`, `+1`, `+2`) o abrir el **Estudio PDF vectorial**.

---

## Sintaxis de notación

### Acordes y progresiones

| Sintaxis | Significado |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Acorde individual (Internacional `B`/`Bb` por defecto; Europea `H`/`B` en Configuración) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Acorde con bajo invertido (bajo estrictamente más grave) |
| `Am F C G` o `\| Am \| F \| C \| G \|` | Progresión en una celda (`\|` dibuja una barra de compás discontinua) |

### Repeticiones, casillas, codas y navegación (notación internacional)

| Sintaxis | Marca renderizada |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Barra de repetición inicio / fin / doble |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Fin de repetición con número de veces |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Corchete de casilla (volta) sobre el acorde |
| `Segno` o `𝄋` | Signo Segno |
| `Coda` o `𝄌` o `⊕` | Signo Coda con etiqueta |
| `To Coda` / `al Coda` / `→ Coda` | Salto a Coda |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Volver al Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Volver al principio y final |

Las marcas funcionan tanto **junto a acordes** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) como en **celdas independientes** (`Coda`, `D.S. al Coda`, `|:`).

### Ejemplo de hoja de canción en Excel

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

## Instrumentos compatibles

| Categoría | Instrumentos |
| --- | --- |
| **Guitarras** | Guitarra de 6 cuerdas (Estándar, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Clásica de 7 cuerdas (Open G), Eléctrica de 7 cuerdas, Guitarra de 8 cuerdas, Guitalele |
| **Folk / Pequeños** | Ukelele (High-G, Low-G, afinación D, Barítono), Mandolina / Domra de 4 cuerdas, Banjo tenor de 4 cuerdas / Bouzouki, Banjo de 5 cuerdas, Domra de 3 cuerdas, Balalaika de 3 cuerdas |
| **Bajos** | Bajo de 4 cuerdas, Bajo de 5 cuerdas |
| **Teclados** | Piano / Sintetizador (teclado de 2 octavas con inversiones y conducción de voces) |

Afina cuerdas individuales o transpone toda la afinación en ±½ tono directamente en el panel.

---

## Estudio PDF vectorial (multirango)

La exportación PDF integrada de Excel y *Microsoft Print to PDF* recomprimen las imágenes de celdas en JPEG con pérdida, creando artefactos visibles alrededor de las líneas.
El **Estudio PDF vectorial** genera **PDF 100 % vectoriales** directamente a partir de primitivas SVG y fuentes TrueType incrustadas (cero imágenes raster, cero JPEG):

- **Múltiples rangos en una o varias páginas**:
  - **+ Añadir selección** y **+ Añadir hoja** capturan rangos adicionales directamente desde Excel en la página PDF actual o en una nueva.
  - Cada rango tiene alineación, escala, bordes, tema y página destino independientes.
- **Alineación relativa entre rangos**:
  - Cuando 2 o más rangos comparten página, ancla cualquier rango respecto a otro: **debajo**, **encima**, **a la derecha**, **a la izquierda** o **superposición / alineación de eje**.
  - Alineación del eje transversal: **inicio**, **centrar**, **fin** o **igualar tamaño de referencia**.
  - Separación configurable, desplazamiento fino `X / Y` y acciones rápidas: **Apilar vertical.**, **Lado a lado**, **Distribuir vert. / horiz.**
- **Formatos de papel**:
  - **Ajustar a la selección** (envuelve automáticamente todos los rangos de la página + márgenes)
  - **Todos los estándares ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Estándares US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Formatos personalizados y combinados**: `mm / cm / in / pt`, múltiples hojas (`A4×3`), hojas unidas (`A4 + A5`), ejes mixtos y ajustes individuales por página
- **Márgenes, bordes y alineación**: márgenes en los 4 lados, alineación `3×3` en la página por bloque, bordes (sin bordes / cuadrícula sutil / bordes de Excel / ambos).

---

## Idioma de la interfaz y actualización automática

- **Origen del idioma** (*Configuración → Idioma de la interfaz*):
  - **Seguir idioma de Excel** (predeterminado), **Seguir idioma del sistema** o **Manual** (85 idiomas).
  - Los idiomas de Excel/sistema no compatibles pasan automáticamente al **inglés**.
  - Cuando se detecta ruso como idioma de Excel/sistema, un aviso ofrece **ucraniano**, **inglés** o el **idioma del país del usuario** (si es compatible).
- **Actualización automática** (*Configuración → Actualización automática*):
  - Comprueba automáticamente `version.json` al iniciar.
  - Aplica actualizaciones web sin interrupciones (o mediante **Actualizar ahora**); enlaza directamente al último instalador cuando cambia el manifiesto.

---

## Desarrollo local y lanzamientos

Requiere **Node.js 20+**.

```bash
npm install
npm test              # Ejecutar todas las pruebas de Vitest
npm run dev           # Servidor HTTPS local en https://localhost:3443
npm run build:pages   # Compilar paquete estático de GitHub Pages + manifest.xml + version.json
```

### Publicar una nueva versión

1. Sube la versión en `package.json`, haz commit y push a `main` — GitHub Pages se despliega automáticamente.
2. Crea y sube una etiqueta para compilar y adjuntar `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` y `SHA256SUMS.txt` en **GitHub Releases**:

```bash
git tag v1.1.0
git push origin v1.1.0
```

---

## Licencia

Código: [Licencia MIT](../../LICENSE).
Fuentes PDF incrustadas (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
