# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Français** | [Les 85 langues](../../README.md)

Un complément Microsoft Excel qui convertit la notation d'accords, les progressions et les marques de forme musicale en **diagrammes d'accords intégrés directement dans les cellules** — avec un **Studio PDF vectoriel multi-plages 100 % vectoriel** indépendant (zéro rastérisation, zéro artefact JPEG, aucun serveur), un **onglet Audio** intégré pour une lecture réaliste et l'export **WAV / MP3 / MIDI**, **85 langues d'interface** et la **mise à jour automatique**.

---

## Fonctionnalités

- **Intégré directement dans les cellules** : les diagrammes remplacent le texte dans les cellules (`LocalImage` / *Placer dans la cellule*) avec repli OOXML automatique.
- **Bidirectionnel Notation ⇄ Diagramme** : le texte d'origine, les voicings choisis, les verrous, l'instrument et l'accordage sont stockés dans le `altText` de l'image — rétablissez le texte, transposez directement les diagrammes ou changez de voicing à tout moment.
- **15 instruments + accordages personnalisés** : guitares 6/7/8 cordes, guitalele, ukulélé, mandoline, banjo 4/5 cordes, basse 4/5 cordes, domra, balalaïka et piano 2 octaves. Modifiez chaque corde individuellement ou décalez tout l'accordage par ±½ ton.
- **Optimisation globale des transitions (algorithme de Viterbi)** : choisit l'enchaînement de doigtés le plus fluide sur toute la plage sélectionnée selon le sens de lecture de la langue d'interface active (LTR / RTL), y compris l'accord d'ouverture.
- **Pouce (`0`) sur la 6e corde** : prise du pouce par-dessus le manche sur la 6e corde, optionnelle (activée par défaut), pour des voicings ergonomiques sur guitare 6 cordes (ex. `D/F#` : `6→0`, `5–4` à vide, `3→1`, `2→3`, `1→2`).
- **Note de basse stricte pour les accords renversés (slash)** : dans `C/G`, `D/F#`, `Am/F#`, la note de basse est garantie comme la note la plus grave.
- **Reprises, voltes, codas et segno** : marques vectorielles nettes (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Les lignes contenant des marques supérieures s'agrandissent automatiquement et les accords voisins reçoivent une marge supérieure transparente afin que toutes les grilles conservent la même taille.
- **Lecture audio et export (onglet Audio)** : joue les cellules Excel sélectionnées (`1 cellule = 1 mesure`) en respectant toutes les reprises et renvois, avec 10 banques d'échantillons studio 48 kHz intégrées, des styles de jeu pour instruments frettés (*rythmique / strum*, *arpège aux doigts / fingerpicking*, *attaque simple*, *arpège*), des styles de piano (*accord*, *arpège*, *accord brisé* une fois ou en boucle), des signatures rythmiques et durées d'accords configurables, 3 modes de fréquence d'échantillonnage et l'export hors ligne en **WAV (16/24-bit)**, **MP3** et **MIDI**.
- **Studio PDF vectoriel 100 % (multi-plages)** : aperçu page par page en direct, 0 % de bruit raster/JPEG, ajout de **plusieurs plages Excel** sur une même feuille ou des feuilles séparées, **alignement des plages entre elles** ou sur les marges de page, tous les formats ISO / US / ANSI / ARCH, format ajusté à la sélection, formats personnalisés et combinés, marges 4 côtés et bordures de cellules.
- **85 langues d'interface** : suit automatiquement la **langue d'Excel**, la **langue du système** ou le choix **manuel** (repli automatique en anglais pour les langues non prises en charge).
- **Mise à jour auto** : vérifie `version.json` en arrière-plan et applique les mises à jour en un clic (ou renvoie vers le dernier installeur si le manifeste change).
- **Annulation intégrée** : historique sur 15 étapes restaurant le contenu des cellules, les hauteurs de lignes et les largeurs de colonnes.

---

## Installation

Téléchargez l'installeur pour votre système depuis [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Aucun Node.js, serveur local ni droits administrateur requis.

### Windows (Excel de bureau)

1. Téléchargez **`ExcelChordDiagrams-Setup-win.exe`**.
2. Lancez l'installeur (si Windows SmartScreen signale un fichier non signé : *Informations complémentaires → Exécuter quand même*).
3. Redémarrez Microsoft Excel.
4. Cliquez sur **Chord Diagrams** dans l'onglet **Accueil** (ou *Insertion → Compléments → Compléments de développeur*).

**Désinstallation** : *Paramètres Windows → Applications → Excel Chord Diagrams (Excel Add-in) → Désinstaller*.

### macOS (Excel de bureau)

1. Téléchargez **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Ouvrez le `.dmg`, faites un clic droit sur **`Install Excel Chord Diagrams.app`** → **Ouvrir**.
3. Redémarrez Microsoft Excel.
4. Ouvrez **Insertion → Compléments → Mes compléments** (ou **Accueil → Chord Diagrams**).

**Désinstallation** : ouvrez le `.dmg` et lancez **`Uninstall Excel Chord Diagrams.app`** (ou supprimez `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`), puis redémarrez Excel.

### Excel pour le web / Linux

1. Téléchargez **`manifest.xml`** depuis la dernière version (ou directement depuis `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Ouvrez un classeur dans Excel pour le web.
3. Allez dans **Accueil → Compléments → Autres compléments → Mes compléments → Charger mon complément** et sélectionnez `manifest.xml`.

---

## Démarrage rapide

1. Saisissez des accords ou progressions dans des cellules Excel (un accord ou plusieurs mesures par cellule).
2. Ouvrez le volet **Chord Diagrams** et sélectionnez votre instrument et votre accordage.
3. Sélectionnez les cellules ou toute la grille (les titres simples comme `INTRO` ou `VERSE` sont ignorés automatiquement) et cliquez sur **Convertir la sélection en diagrammes**.
4. Cliquez sur une cellule d'accord pour changer de voicing dans l'**Inspecteur de cellule**, transposer la sélection (`-2`, `-1`, `+1`, `+2`) ou ouvrir le **Studio PDF vectoriel**.
5. Passez à l'onglet **Audio** pour écouter la plage sélectionnée, choisir une rythmique, du jeu aux doigts ou un accompagnement au piano, régler la signature rythmique et la durée des accords par cellule, et exporter en **WAV**, **MP3** ou **MIDI**.

---

## Syntaxe de notation

### Accords et progressions

| Syntaxe | Signification |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Accord simple (internationale `B`/`Bb` par défaut ; européenne `H`/`B` dans les Paramètres) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Accord slash (note de basse strictement la plus grave) |
| `Am F C G` ou `\| Am \| F \| C \| G \|` | Progression dans une cellule (`\|` trace une barre de mesure en pointillés) |
| `N.C.` / `%` (ou `𝄎`) | Silence sans accord / répétition de la mesure précédente dans l'onglet Audio |

### Reprises, voltes, codas et navigation (notation internationale)

| Syntaxe | Marque affichée |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Barre de reprise début / fin / double |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Fin de reprise avec nombre de répétitions |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Crochet de volte au-dessus de l'accord (y compris voltes multiples et imbriquées) |
| `Segno` ou `𝄋` | Signe Segno |
| `Coda` ou `𝄌` ou `⊕` | Signe Coda avec libellé |
| `To Coda` / `al Coda` / `→ Coda` | Renvoi vers la Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Retour au Segno (`con rep.` rejoue les reprises internes au retour) |
| `D.C.`, `D.C. al Coda`, `D.C. con rep.`, `D.C. al Fine`, `Fine` | Retour au début (`con rep.` avec reprises) et fin |

Les marques fonctionnent aussi bien **avec des accords** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) que dans des **cellules autonomes** (`Coda`, `D.S. al Coda`, `|:`).

### Exemple de grille dans Excel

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

## Instruments pris en charge

| Catégorie | Instruments |
| --- | --- |
| **Guitares** | Guitare 6 cordes (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Guitare classique 7 cordes (Open G), Guitare électrique 7 cordes, Guitare 8 cordes, Guitalele |
| **Folk / Petits** | Ukulélé (High-G, Low-G, accordage D, Baryton), Mandoline / Domra 4 cordes, Banjo ténor 4 cordes / Bouzouki, Banjo 5 cordes, Domra 3 cordes, Balalaïka 3 cordes |
| **Basses** | Basse 4 cordes, Basse 5 cordes |
| **Claviers** | Piano / Synthé (clavier 2 octaves flottant ancré sur `C/F`, voicings à une main jusqu'à 5 notes dans l'intervalle d'une 9e, vrais renversements avec basse et conduite des voix) |

Accordez chaque corde individuellement ou transposez tout l'accordage par ±½ ton directement dans le volet.

---

## Studio PDF vectoriel (multi-plages)

L'export PDF natif d'Excel et *Microsoft Print to PDF* recompressent les images des cellules en JPEG avec perte, créant des artefacts visibles autour des traits.
Le **Studio PDF vectoriel** génère des **PDF 100 % vectoriels** directement à partir de primitives SVG et de polices TrueType intégrées (aucune image raster, aucun JPEG) :

- **Plusieurs plages sur une ou plusieurs pages** :
  - **+ Ajouter sélection** et **+ Ajouter feuille** capturent d'autres plages directement depuis Excel sur la page PDF actuelle ou une nouvelle page.
  - Chaque plage possède son propre alignement, échelle, bordures, thème et page cible.
- **Alignement relatif entre plages** :
  - Lorsque 2 plages ou plus partagent une page, ancrez une plage par rapport à une autre : **sous**, **au-dessus**, **à droite**, **à gauche** ou **superposition / alignement d'axe**.
  - Alignement sur l'axe transversal : **début**, **centre**, **fin** ou **adapter à la taille de référence**.
  - Espacement réglable, décalage précis `X / Y` et dispositions rapides : **Empiler vertical.**, **Côte à côte**, **Répartir vert. / horiz.**
- **Formats de papier** :
  - **Ajuster à la sélection** (adapte automatiquement la feuille à toutes les plages + marges)
  - **Tous les standards ISO** : `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Standards US** : `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Formats personnalisés et combinés** : `mm / cm / in / pt`, feuilles multiples (`A4×3`), feuilles jointes (`A4 + A5`), axes mixtes et surcharges par page
- **Marges, bordures et alignement** : marges 4 côtés, alignement `3×3` par bloc sur la feuille, bordures (aucune / quadrillage subtil / bordures Excel / les deux).

---

## Lecture audio et export (Onglet Audio)

L'onglet dédié **Audio** lit les cellules Excel sélectionnées (à la fois les diagrammes convertis avec leurs voicings et accordage exacts, et le texte brut d'accords) et exporte les fichiers audio entièrement hors ligne, sans serveur :

- **1 cellule = 1 mesure, style par cellule et déroulement de la forme musicale** :
  - **Tempo et signature rythmique** et **Style de jeu** fonctionnent comme la mise en forme des cellules dans Excel : ils s'appliquent à toute la sélection, à une seule cellule ou à n'importe quel sous-ensemble de mesures (dans Excel ou dans la ligne temporelle par clic, `Shift`, `Ctrl` ou en cliquant sur l'en-tête d'une section), chaque cellule conservant son propre BPM, sa signature rythmique, sa répartition des durées d'accords (`3 + 1`, etc.) et son style de jeu.
  - Déroule automatiquement les reprises (`|: ... :|`, `xN`), les voltes multiples et imbriquées (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, les silences (`N.C.`) et les répétitions de mesure simile (`%`).
  - Prend en charge les signatures rythmiques configurables (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, personnalisée), le tempo (`BPM`), le métronome et la mise en évidence en direct de la mesure en cours.
- **Styles de jeu pour instruments frettés** :
  - **Strum (rythmique)** — préréglages intégrés et éditeur de grille pas à pas (`↓`, `↓s`, `↑`, `✕`, `B`, étouffé).
  - **Fingerpicking (jeu aux doigts)** — éditeur matriciel par rôle de corde (`1`, `2`, `3`, `B2`, `B`).
  - **Attaque** ou **Arpège** — une fois au début de l'accord **ou en boucle selon la durée rythmique choisie** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), avec direction et minutage d'égrènement configurables.
- **Styles de jeu au piano** :
  - **Accord plaqué**, **Arpège** ou **Accord brisé** (éditeur de matrice de voix).
  - Chaque mode joue soit **une fois au début de chaque accord**, soit **en boucle selon la durée rythmique choisie** (ronde, blanche, noire, croche, durées pointées et triolets).
- **Échantillons studio 48 kHz et fréquence d'échantillonnage configurable** :
  - 10 banques d'échantillons studio 48 kHz intégrées (guitares acoustiques cordes acier et nylon, guitare électrique, ukulélé, basse, piano à queue, piano électrique, harpe/pincé) + synthétiseur de secours à latence nulle.
  - **3 modes de fréquence d'échantillonnage en direct** : **Auto** (`48 kHz` avec repli automatique vers la fréquence système du pilote audio), **Système** et **Manuel** (avec repli sûr vers la fréquence système si le pilote audio du système refuse la fréquence demandée).
- **Export de fichiers audio hors ligne** :
  - Export en un clic vers **WAV** (`16-bit` / `24-bit PCM` avec fréquence d'échantillonnage sélectionnable), **MP3** (`128 / 192 / 256 / 320 kbps`) et **MIDI** (`.mid`).

---

## Langue de l'interface et mise à jour auto

- **Source de la langue** (*Paramètres → Langue de l'interface*) :
  - **Suivre la langue d'Excel** (par défaut), **Suivre la langue du système** ou **Manuel** (85 langues).
  - Les langues Excel/système non prises en charge basculent automatiquement vers l'**anglais**.
  - Si le russe est détecté comme langue d'Excel/du système, une invite propose l'**ukrainien**, l'**anglais** ou la **langue du pays de l'utilisateur** (si prise en charge).
- **Mise à jour auto** (*Paramètres → Mise à jour auto*) :
  - Vérifie automatiquement `version.json` au démarrage.
  - Applique les mises à jour web en toute transparence (ou via **Mettre à jour**) ; pointe directement vers le dernier installeur lorsque le manifeste change.

---

## Développement local et versions

Nécessite **Node.js 20+**.

```bash
npm install
npm test              # Exécuter tous les tests Vitest
npm run dev           # Serveur HTTPS local sur https://localhost:3443
npm run build:pages   # Construire le bundle statique GitHub Pages + manifest.xml + version.json
```

### Publier une nouvelle version

1. Incrémentez la version dans `package.json`, validez et poussez sur `main` — GitHub Pages se déploie automatiquement.
2. Créez et poussez un tag pour compiler et joindre `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` et `SHA256SUMS.txt` à **GitHub Releases** :

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Licence

Code : [Licence MIT](../../LICENSE).
Polices PDF intégrées (`Liberation Sans`) : [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Échantillons audio studio : CC0 1.0 Public Domain et `jlearman.jRhodes3c` (CC BY 4.0) — voir [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
