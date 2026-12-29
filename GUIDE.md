# Nava Studio 5 | User guide

## Playing full scores

Open [Full scores](https://mathindata.github.io/nava-studio/#scores) or choose **Songs** on a desktop. On a phone use **Full scores**. Search for a composer or title. Click the pitch overview to jump to the middle or near the end. The counter shows elapsed and total time.

- **Original** plays the score’s pitches and meter. **Variation** lets you explore another scale, tonic or rhythm. Choose a start and end bar to change only part of a piece. Choose an instrument or tempo for either version. Try switching between versions during playback.
- **Open MIDI** loads your own file into this player for the current tab. Set the source key yourself for imported material. Keep the file for future use. **Copy link** points to a built-in score and excludes temporary settings.
- **Source MIDI** downloads the original Mutopia data. **MIDI** renders the arrangement with bends where needed. With many simultaneous instruments, microtones can run out of the 15 available melodic MIDI channels. Choose a single instrument or WAV in that case. **WAV** renders stereo audio with an extra second at the end. The full-score player allows up to 15 minutes and 28,000 notes per WAV. Long exports can be memory intensive on mobile.
- **Edit bars** takes a selection from the source into the existing pattern editor. Choose a short span first. This conversion uses a sixteenth-note grid, a single tempo and meter, a two-octave range per layer and at most eight parts and 96 bars. Large orchestral scores can be played in Full scores. The studio’s section editor still uses its own editable project format.
- **Songs & excerpts** opens the previous library, including the clearly labelled short readings and the community. The previous comparison link continues to work.

### What the player preserves

The 45 entries contain the whole sequence of events in each credited public-domain MIDI transcription. Separate sonata and symphony movements count separately. The player keeps fractional note timing, register, rests, changes in tempo and meter, and the note lengths supplied in the file. It uses a keyboard-oriented dynamic curve and adds gentle accents for piano scores with uniform velocity. The playback is a new realization. Pedal markings, continuously changing expression, repeats omitted by a transcription, phrasing, and some instrument assignments may differ from a concert performance. No claim of musician review is made.

For a variation the app maps pitches relative to the selected tonic and major or minor scale. It keeps chromatic deviations from the nearest scale degree. The key is an initial reference across the piece, so local modulations may need a narrower range or a different source key. Bar counting starts at the beginning of the MIDI, including any lead-in or pickup. Changing meter stretches each bar into the new length and adds the selected percussion. Where a file has multiple meters, apply a range around the passage you want to explore.

### Sound library

**Full scores → Sounds** or **Projects → Instrument sounds** switches between the sampled bank and synthesis. The sampled voices include piano, harpsichord, classical guitar, violin, cello, flute, clarinet and harp. The orchestral player also uses additional programs from the bank. Several regional instruments including tombak, daf, santur, ney and oud retain their original synthesis. You can replace individual drum strokes and melodic sounds with your own recordings. Choose a voice or stroke, set the pitch of a melodic recording, then load a single clean sound under 6 MB and up to 12 seconds. Use **Listen** and **Reset** to check your choice. It stays in memory in this tab. Export WAV to keep its sound. The MIDI file and project JSON do not embed personal recordings.

The sample bank is the unchanged TimGM6mb.sf2 by Tim Brechbill and David Bolton, distributed separately under GPL version 2. See [credits and terms](SOUND-LICENSE.txt). The built-in player uses selected sample regions and loops. It does not implement every SoundFont generator or velocity layer. The bank loads from this site. If it cannot be read the app falls back to synthesis.


### Build an arrangement

1. Open **Sections** above the grid on a phone or tablet, or beside **Arrangement** on desktop. In Songs choose **Arrange sections** to begin with the version currently selected in the player.
2. For a change halfway through an eight-bar song, choose **Split**. Select bars 5–8, choose a scale, tonic, tempo and meter, then choose a rhythm for that meter. The source bar numbers include repetitions. Adjust either endpoint to choose a different boundary. Duplicate a section to try different settings on the same bars.
3. Use **Hear section** to check one part or **Play all** to hear the sequence. The green highlight follows playback. The purple tile remains the one being edited. BPM counts quarter notes even in 6/8. The original rhythm option stretches existing percussion. Pick **Persian 6/8** or **Daf circle** to replace it with a different accent pattern. Source mute and solo settings still apply.
4. Choose **Save plan** to keep the source and settings together. Open that file through **Projects → Open a file**. Projects can resume the last edited plan on this device. A plan contains a snapshot. Later edits in the main studio do not change it. Use the WAV or MIDI buttons inside Sections to export all sections. Studio playback and Export refer to the source.
5. Section playback retains fractional timing within each bar. The editable grid uses integer sixteenths. The plan supports up to 32 sections and 16 repeats per section. Playback and export are bounded at 599 seconds and 28,000 audible notes. MIDI includes tempo, meter and markers. MIDI import uses initial tempo and meter, so keep the plan for exact editing.

### Ten historical readings

[Open short excerpts](https://mathindata.github.io/nava-studio/#excerpts) or download [Nava-Classics.json](Nava-Classics.json). In Projects use **Open a file** to add a collection to the Imported tab for this session. A collection is a JSON object with format `NavaRepertoire1` and a songs array containing ordinary Nava projects with an edition citation. Nothing is uploaded. The eight classical selections and two historical airs are short, editable reductions. Their cited source scores are public domain. No third-party performances or recent editions are bundled. Check reuse terms separately for recordings, new arrangements and other material you add.

| New reading | Source score | Listening experiment |
| --- | --- | --- |
| Bach, Prelude in C | [BWV 846, Franz Kroll, Breitkopf & Härtel, 1866](https://imslp.org/wiki/Prelude_and_Fugue_in_C_major,_BWV_846_(Bach,_Johann_Sebastian)) | Compare major and Hijaz in the dedicated demo. |
| Mozart, Eine kleine Nachtmusik | [K. 525, Mozarts Werke XIII/9, 1883](https://imslp.org/wiki/Eine_kleine_Nachtmusik,_K.525_(Mozart,_Wolfgang_Amadeus)) | Try Gong on the opening arpeggios. |
| Petzold, Minuet in G | [BWV Anh. 114, Anna Magdalena Bach notebook, 1725, p. 44](https://imslp.org/wiki/Minuet_in_G_major,_BWV_Anh.114_(Pezold,_Christian)) | Compare the 3/4 pulse with 6/8. |
| Brahms, Lullaby | [Op. 49, No. 4, Simrock, c. 1868](https://imslp.org/wiki/5_Lieder,_Op.49_(Brahms,_Johannes)) | Hear the pickup in Shur. |
| Dvořák, New World Symphony, Largo | [Op. 95, Simrock, 1894](https://imslp.org/wiki/Symphony_No.9,_Op.95_(Dvořák,_Antonín)) | Try Yu at a slow tempo. |
| Grieg, Morning Mood | [Peer Gynt Suite No. 1, Op. 46, 1888 manuscript](https://imslp.org/wiki/Peer_Gynt_Suite_No.1,_Op.46_(Grieg,_Edvard)) | Try the Ryūkyū preset over Daf circle. |

The existing Beethoven, Mozart K. 265, Persian Air and Nouba Ghrib selections are documented below. These studies simplify rhythm, octave, voicing and endings. There has been no independent musician review.

### East Asian presets

Eight starting points use five pitches to the octave. Chinese **Gong, Shang, Jue, Zhi and Yu** rotate the same set of five pitches and move the new tonic to zero. The Japanese **Hirajōshi** and **In Sen** presets use 0–200–300–700–800 and 0–100–500–700–1000 cents. The Okinawan **Ryūkyū** preset uses 0–400–500–700–1100. Listen under **Songs → Studies**. Adjust the cents in the scale editor to explore other tunings. Mapping seven degrees to five can make different pitches coincide. These pitch collections alone cannot model a musical tradition.

### Small screens

On phones use the quick row for Songs, Sections, the Bach demo and Projects. Tap the three-dot button next to the drawing tools for copy, paste, grid snap and ideas. Swipe through layer cards, use Next or Back to page across the grid, and scroll vertically on the pitch names. Tablets show a wider grid and more tools. Desktop keeps the mixer at the side. Controls are prioritized by task and screen width. The app does not track usage across devices.


[Browse the library](https://mathindata.github.io/nava-studio/#community) · [Featured](https://mathindata.github.io/nava-studio/#featured) · [Favourites](https://mathindata.github.io/nava-studio/#favourites) · [How to contribute](CONTRIBUTING.md)

## Hear and compare arrangements

Open **Community** or **Songs → Community**. Try the [Shur version of Tehran at Dusk](https://mathindata.github.io/nava-studio/#song=example-shur). **Listen** plays the arrangement. A and B in the main player compare one score under two tunings. **Compare versions** opens a second player for two complete arrangements, including unrelated works and local previews.

Pick A and B, choose a bar and press **Play A** or **Play B**. Each side loops the selected bar in its own meter and tempo. Bar numbers follow the arrangement, counting repeats. Longer versions continue past the end of shorter ones. Held notes restart at the bar boundary. The two diagrams use a common pitch range and a separate percussion strip. Matching events have the same start, length, pitch or drum lane, instrument, layer index and velocity. The count compares score data, including muted layers. Playback respects the mix. A changed event appears once on each side.

**Suggest correction** lets you loop a bar and enter a comment. Change bars to annotate more than one. Save drafts on this device or export a suggestions JSON file. Opening the GitHub draft link sends the prefilled text to GitHub. Check the draft before posting. No comment is posted automatically. For a local entry, use the download option. An actual corrected score is a separate credited version.

## Find, save and share

- Search by title, composer, contributor, scale or keywords. Combine the country, tradition, composer and period menus. Missing tags are left blank. Countries are broad associations with a work or edition. These labels are starting points, not claims of exclusive origin.
- Star an arrangement to keep its ID in this browser. Clearing site data removes this list. A local favourite needs the same version file loaded again after refresh. No audio or personal score is embedded in a favourite.
- Select a contributor’s name for their bio and other credited arrangements. Curated credits group specific version IDs. Other profiles group by display name within the local or published collection. Aliases do not establish identity.
- **Featured** contains editorial selections. **Musician reviewed** only lists published transcriptions with a recorded review for the exact version. A featured work may have no review.
- **Copy link** opens the selected published version on another device. The link identifies the stored version, excluding temporary changes in the player and private projects. Local previews have no public link.
- For the other genre tabs, use **Versions, favourites & links** to find the corresponding community entry. The standalone studies and drafts are separate from the published catalogue.

The starter catalogue includes the 12 studio arrangements and two comparison examples. They are identified as practice material in the source credits. Existing personal projects remain on this device. Use **Projects → Prepare a contribution** for an original or authorized work. See [CONTRIBUTING.md](CONTRIBUTING.md) for the publication process.

## Try the listening comparison

Choose **Compare** in the header or open the hosted URL with `#compare` at the end. On a narrow screen look for the waveform button. **Play comparison** alternates two bars of *Tehran at Dusk* between D major and a simplified D Shur tuning. The timing and instruments stay fixed. The diagram follows the santur part. Toggle **A** or **B** to stay on one version. **Auto** restores alternating playback.

The second scale degree changes from 200 to 150 cents above D. The third, sixth and seventh also move down, each by 100 cents. Listen to the short note just before the final D. **Copy demo link** shares this fixed exercise only. **Edit this loop** asks before replacing the editor draft. Save your project first.

## Song library and instruments

### Listen to a song in different scales

Choose **Songs → European → Ode to Joy**. Press **Listen**, choose **Homayun**, then alternate **A · Starting scale** and **B · New scale**. The play position keeps moving. New notes take the new tuning and notes already sounding finish naturally. Try a different root, then choose **Open in studio** to edit or export the active version. Closing the library leaves your draft unchanged. Opening a song replaces the draft, so download or save a snapshot first if you want to keep it.

The **Studies** tab has a short original listening exercise for each of the 40 built-in scales. **My songs** includes the current project and saved snapshots from this browser. Use **Import MIDI** to bring in your own music, then **Projects → Save snapshot** to keep it on this device. WAV and MP3 recordings cannot be transcribed by the importer.

| Collection | Arrangements |
| --- | --- |
| Persian | A Persian Air, Blue Courtyard |
| Arabic | Nouba Ghrib · Derdj, Orange Blossom |
| European | Ode to Joy, Ah, vous dirai-je, maman |
| Pop | Neon Ferries, Orbit in Blue, Twinkle · After Dark |
| Rock | Fault Line, Copper Bridge, Ode to Joy · Electric |

The four historical melodies in these five tabs are simplified instrumental readings. Two also have new pop or rock arrangements. The remaining six pieces and all 40 studies are original examples. Any arrangement can be auditioned in any built-in or saved tuning. These transpositions are experiments. They do not establish the historical dastgāh or maqam of a tune. The app does not include commercial recordings or modern chart hits.

### Play tombak and daf

The **Tombak + Daf** menu in the playback strip provides six pads. **Tom** plays a low tombak stroke, **Bak** a brighter edge sound and **Riz** a short roll. **Daf low**, **Daf rim** and **Rings** control the frame drum. Click the row labels in the editor to hear each sound. The selected instrument applies to the entire song.

Choose a single instrument for three rows or the combined instrument for six. Going from six to three combines corresponding lanes. Coincident hits may merge, so undo or keep a snapshot if you want to preserve both parts. The demo and new projects default to the pair. Existing edited drafts keep their original percussion. The legacy kits remain available.

The drum sounds are synthesized from damped resonances, short bursts of filtered noise, finger rolls and simulated metal ring impacts. WAV preserves these sounds. MIDI exports assign distinct General MIDI percussion keys as substitutes. In a different player the sound depends on that player's patches.

### Create a scale or dastgāh

1. Select the scale in the playback strip. Start from a preset close to the sound you want, then choose **New scale**.
2. Enter a name in Persian, Arabic or another language. Use the minus and plus buttons to choose 4–12 notes per octave. Edit the cents measured **from the root**, starting at 0. Each number must be a larger integer than the last and below 1,200.
3. For example, a major pentatonic collection uses **0, 200, 400, 700, 900**. Try lowering 400 to 350. Compare **Preview scale** and **Preview pattern**.
4. Click **Save to My scales**, then **Apply to song**. The named preset can be selected in other projects, song comparisons and the MIDI importer. The root belongs to each song, so the same scale works over any tonic.
5. Edit a saved preset's cents to update it, or give your variation another name. The trash button removes the copy from this browser. Projects retain embedded tuning values.

The scale bank is local to the current browser. To move a tuning, apply it and download a Nava project. Open it on the other computer, choose **New scale**, enter its name and save it there. A tuning specifies pitch positions only. Nava leaves melodic rules and ornamentation to the performer.

Equal-size scales preserve degree indices. When changing scale size, Nava maps each degree to the nearest proportional position within its octave. Notes may coincide or shorten. Use the library to compare alternatives against the same starting version and avoid cumulative rounding.

### Musical sources

- Edward Jones, [Lyric Airs](https://archive.org/details/jones_lyric_airs_1805), 1805, printed page 25, “A Persian Air”, upper line, opening 12 bars.
- Alexandre Christianowitsch, [Esquisse historique de la musique arabe](https://archive.org/details/esquissehistoriq00chri), Cologne, 1863, plate XVIII, “Derdj” from Nouba Ghrib.
- Beethoven, [Symphony No. 9, Op. 125](https://imslp.org/wiki/Symphony_No.9_%28Beethoven%2C_Ludwig_van%29), finale, Mainz, Schott, 1826, plate 2322, first eight bars of the theme.
- Mozart, [Twelve Variations, K. 265](https://imslp.org/wiki/12_Variations_on_%22Ah%2C_vous_dirai-je_maman%22%2C_K.265/300e_%28Mozart%2C_Wolfgang_Amadeus%29), Leipzig, Breitkopf & Härtel, 1878, plate W.A.M. 265, theme.
- [Persian percussion demonstration and discussion](https://ecampusontario.pressbooks.pub/beyondtheclassroom/chapter/transcript-persian-music/). The app contains no audio sampled from this source.

## First session

Open the hosted app, or open **index.html** in a recent desktop Chrome, Edge or Firefox browser. The offline version includes the editor and synthesizer. It needs no installer, network access or server. Turn up your device's media volume and press Space.

1. The example **Tehran at Dusk** opens in D Shur. Play **Pattern** for the two bars on screen, or choose **Song** to hear the A–A–B–A–C arrangement. The loop button repeats the selected range.
2. Choose **D Shur**, select **Hijaz**, and click **Preview scale**. Apply it to the song. Compare the two versions by pressing Undo and Redo.
3. Choose **Ideas → Rhythms → Persian 6/8**. Preview the drums, select **All patterns**, then **Apply idea**. This changes the meter for all parts. Choose the meter itself to change only timing and swing.
4. Choose **Pattern library → Duplicate** for an independent variation. Select the Santur layer and open **Ideas → Melodies**. Choose a contour and preview it. Add it as a new layer or replace the Santur in this pattern.
5. Click the project name to rename the song. Use **Projects → Download project** to keep an editable copy, and **Export → WAV audio** to make a listening copy.

To start from silence choose **Projects → New song**. The current draft is replaced. Download it first, or use Save snapshot to keep it in this browser. Undo restores a replaced draft during the same session.

## Editing reference

| Action | How |
| --- | --- |
| Add or remove a note | Select a layer, press D and click a cell. Hold and drag horizontally from an empty cell for a longer note. Drag an existing note to move it. |
| Hear one pitch | Click its label to the left of the grid. The last three or six rows are percussion. |
| Edit a group | Press S or hold Shift and drag a rectangle. Click the selected count to adjust velocity, length, scale degrees or start time. Ctrl+A selects the active layer. Escape deselects. |
| Copy a phrase | Select notes and press Ctrl+C. Switch pattern or layer if desired, click the numbered ruler to set the destination, then Ctrl+V. With no selection the whole active layer is copied. |
| Fix mistakes | E or right-drag erases. Delete removes selected notes. Ctrl+Z undoes, Ctrl+Shift+Z or Ctrl+Y redoes. History holds up to 70 changes in the current session. |
| Change the mix | Use the layer slider, M for mute or S for solo on the layer card. The three-dot menu sets instrument, octave and stereo pan. The eye dims other layers without changing the sound. |
| Add layers | Use + next to Layers. A project supports up to eight layers, including one optional three- or six-lane percussion part. |
| Change note spacing | The grid menu sets drawing increments to sixteenths, eighths or quarters. Drum steps and the underlying timing grid stay in sixteenths. |
| Arrange | The + Add button links an existing pattern or creates a new one. Drag clips to reorder or click × for repeat count, earlier, later and remove. Removing a clip keeps its pattern. |
| Start a new project from MIDI | Choose Projects → Open project or import MIDI. Set the source root and scale, review the adjustments, and import. Use the scale and rhythm menus to transform the result. |
| Keep your work | Ctrl+S downloads the editable project. The complete project includes its instruments, tuning, patterns, mixer and arrangement. |

Copy and paste operate inside Nava. The source and destination must both be melody layers or both be drums. The editor clips pasted notes at the pattern boundary. On one layer, drawing, moving or pasting over the same pitch replaces overlapping notes. Use Undo to recover them.

## How musical choices work

- **Pitch.** Each melody row represents a scale degree and octave. Choosing another root, scale or tuning remaps the whole song, keeping the contour and rhythms. The grid spans two octaves. Labels show unshifted pitch. Each layer can sound up to two octaves above or below it. Frequencies use A4 at 440 Hz. The downward symbol ↓ lowers the displayed note by 50 cents. You can customize four to twelve ascending cent positions from 0 through 1199. The octave repeats at 1200 cents.
- **Iranian presets.** Shur, Mahur, Segah, Chahargah, Homayun, Nava, Rast-Panjgah, Abu Ata, Bayat-e Tork, Afshari, Dashti and Bayat-e Esfahan.
- **Arabic presets.** Rast, Bayati, Hijaz, Hijaz Kar, Kurd, Ajam, Nahawand, Nikriz, Nawa Athar, Suznak, Bayati Shuri and Hijaz Rast.
- **Western presets.** Major, natural minor, harmonic minor, Dorian, Phrygian, Lydian, Mixolydian and Locrian.
- **Interpretation.** These are approximate pitch collections. Some share the same notes, including the Shur and Bayati presets. Their distinct traditions involve characteristic phrases, changing pitches, ornamentation, modulation and points of repose. Nava leaves these choices to the musician. Synthesized voices evoke different timbres. They are not recordings of acoustic instruments.
- **Time.** Meter changes scale all note positions and lengths proportionally, then round them to sixteenths. They preserve the two-bar structure. Simultaneous hits on the same row can merge, and overlaps can shorten. Swing delays every second sixteenth by up to 37.5% of a step. BPM counts quarter notes in every meter. A rhythm preset replaces percussion in one or all patterns. In the same meter, the melody keeps its timing.
- **Ideas.** Fourteen drum cycles, eight original melodic contours and six chord templates provide starting points. Rhythms are simplified and include optional ornamentation. Chords stack alternating degrees of the selected scale, so the results may differ from conventional major or minor triads. The comparison counts melody notes matching the proposed chord at their onset and non-chord tones within 100 cents of a chord pitch class. These numbers measure overlap and proximity, not musical quality. The advice panel also checks phrase endings, leaps and close simultaneous pitches across layers. There is no cloud model or learning from your projects.
- **Memory.** A pattern is two bars shared by its linked clips. Duplicate it before editing just one occurrence. Save for reuse creates a browser-local pattern snapshot. Loading one adds an independent pattern, matches parts by melody/drum type and order, and adapts notes to your current meter and tuning. To transfer a pattern across devices, open its project file there, save the pattern for reuse and then reopen the destination project.

## Formats and limits

| Format | Best use | Limits |
| --- | --- | --- |
| Nava JSON | Exact editing, backup and moving between web and local use | One project per file. No undo history or separate browser library. |
| WAV | Stereo listening copy with the app's timbres and tuning | 44.1 kHz, 16-bit PCM with a one-second release tail. Maximum 10 minutes including tail or 28,000 note starts per render. Use solo to export stems. |
| Microtonal MIDI | Sequencer or DAW that respects pitch-bend range and per-channel bends | Type 1 at 480 ticks per quarter. One channel per layer and distinct bend, up to 15 melodic channels plus channel 10 for drums. Set a ±2 semitone bend range if needed. |
| Standard MIDI | Players that ignore pitch bends | Pitches round to semitones. Sounds depend on the destination's instrument bank. |
| MIDI input | Reworking an existing MIDI sketch | Type 0 or 1 with ticks per quarter. Up to 96 bars, eight parts and 60,000 note starts. Files up to 10 MB. Sixteenth quantization, octave folding, scale snapping and splitting across patterns can change the music. |

MIDI import uses one voice per pitched track for type 1 or per channel for type 0. Channel 10 percussion shares one kit. It uses the initial tempo and meter and each note's starting bend. It omits continuous expression, sustain pedal, tempo maps and later program changes. Unsupported meters fall back to 4/4. The last pattern is padded to two bars. Use project JSON for exact round trips. Recorded MP3 and WAV songs are outside the MIDI importer.

The editor supports 48 unique patterns, 96 arrangement clips and up to 16 repeats per clip. Playback, snapshots, and exports happen in your browser. Offline and online drafts are separate, and browser storage can be cleared or restricted. Moving the HTML file may also change its storage location. Download a project file before switching device or browser. If local storage is unavailable, keep the tab open until you have downloaded your project.

## Product decisions and development plan

The original request combines fast sketching, musical guidance and production. Keeping the grid central lets a beginner draw immediately. The arrangement, tuning, and Ideas controls expose the more advanced work when needed.

| Stage | Decision and reason | How to evaluate |
| --- | --- | --- |
| 1 · Implemented | Store scale degrees separately from cent values and sixteenth-note timing. Keep percussion separate from pitch. | Changing the root must leave rhythm and drums untouched. Check every tuning for ascending pitch. |
| 2 · Implemented | Use linked patterns for repeated material, independent copies for variations, and portable project files alongside local memory. | Edit one A clip, check both A occurrences, then duplicate and verify independence. |
| 3 · Implemented | Use the same sound engine for live playback and WAV. Offer two MIDI policies for different players. | Check stereo output, file headers, duration, pitch bends, velocity and note timing. |
| 4 · Implemented | Offer explainable suggestions and preview before replacing material. | Compare chord fit against different melodies and verify the user can reject a suggestion without changing the project. |
| 5 · Next priority | Invite Iranian and Arabic musicians to review presets and record alternative tunings. Add degree-specific ornaments, ascending/descending behavior, modulation points and phrase examples with provenance. | Compare example phrases with performers' expectations and publish versioned tuning notes. |
| 6 · Next priority | Add variable-length patterns, tuplets, ties across clips, meter maps, a piano keyboard and live MIDI recording. | Round-trip a performance containing a pickup, triplets, a sustained note and a meter change. |
| 7 · Later | Add licensed sample packs, effects, FLAC and batch stem export. Consider installable desktop packaging and optional sync with conflict handling. | Compare timbre and latency, export synchronized stems, and test disconnected editing on Windows and Linux. |

### Source and verification

The source bundle includes the Python build script, JavaScript modules, stylesheet, HTML shell, tests and the ready-to-open app. For a fresh build from the extracted directory, run `python build.py` on Windows or `python3 build.py` on Linux, then `node tests.cjs` using a recent Node.js version. The build produces a self-contained file at the repository root as index.html. Serve that directory on any static web host. No dependencies are needed to run the finished HTML.

The automated checks cover both MIDI formats, the example's MIDI round trip including microtones, invalid input, all 40 tunings, 100 ordered meter conversions, all drum cycles, solo filtering, the six synthesized percussion strokes at two sample rates, and 2,842 tuning conversions across 58 examples. Browser checks used Chromium. Separate native Windows and Linux desktop installations and external MIDI hardware have not been tested.

### References and interpretation

- [Chrome Music Lab – Song Maker](https://musiclab.chromeexperiments.com/Song-Maker) inspired the immediate grid interaction.
- [Encyclopaedia Iranica – Šur](https://www.iranicaonline.org/articles/shur-modal-system/) discusses shared pitch material and the Iranian modal systems.
- [BranchBeat – Dastgah intervals](https://branchbeat.com/scales/dastgah) provides the approximate seven-degree starting values used here. Other tuning accounts exist.
- [MaqamWorld – Arabic maqam](https://www.maqamworld.com/en/maqam.php) and [iqa‘at](https://www.maqamworld.com/en/iqaa.php) explain melodic behavior and rhythmic cycles.
- [Arabic maqam interval chart](https://sites.ualberta.ca/~michaelf/Theory/MAQAM%20chart.pdf) and [quarter-tone tables](https://www.microtonaltheory.com/microtonal-ethnography/arabic-maqamat) inform the simplified Arabic presets.
- [MIDI Association](https://midi.org/standard-midi-files) and [Standard MIDI File Structure](https://www.ccarh.org/courses/253/handout/smf/) provide file format background.

## Full score source register

Public-domain encodings supplied by the Mutopia Project. Each link identifies the digital transcription and its source. The older scores are the basis of the realizations.

| Composer | Work or movement | Source edition |
|---|---|---|
| Beethoven | [Für Elise · WoO 59](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=931) | Breitkopf & Härtel, 1888 |
| Chopin | [Prelude in E minor · Op. 28 No. 4](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=468) | Peters, 1879 |
| Joplin | [The Entertainer](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=263) | John Stark & Son, 1902 |
| Mozart | [Piano Sonata K. 457 · I. Molto allegro](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=356) | Breitkopf & Härtel, 1878 and Schirmer, 1918 |
| Mozart | [Piano Sonata K. 457 · II. Adagio](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=357) | Breitkopf & Härtel, 1878 and Schirmer, 1918 |
| Mozart | [Piano Sonata K. 457 · III. Allegro assai](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=358) | Breitkopf & Härtel, 1878 and Schirmer, 1918 |
| Mozart | [Piano Sonata K. 309 · I. Allegro con spirito](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1379) | Breitkopf & Härtel, 1877–83 |
| Bach | [Prelude in E major · BWV 854](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1791) | Breitkopf & Härtel, 1866 |
| Bach | [Prelude in G minor · BWV 861](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=806) | Breitkopf & Härtel, 1866 |
| Bach | [Prelude in A-flat · BWV 862](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1045) | Breitkopf & Härtel, 1866 |
| Bach | [Prelude in A minor · BWV 865](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=670) | Breitkopf & Härtel, 1866 |
| Bach | [The Art of Fugue · Contrapunctus I](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=693) | Breitkopf & Härtel, 1885 |
| Bach | [The Art of Fugue · Contrapunctus VI](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=734) | Breitkopf & Härtel, 1885 |
| Beethoven | [Pathétique · I. Grave – Allegro](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=299) | Schirmer, 1894 and Berners, 1908 |
| Beethoven | [Pathétique · II. Adagio cantabile](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=295) | Berners, 1908 and Peters, 1910 |
| Beethoven | [Pathétique · III. Rondo](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=296) | Berners, 1908 |
| Beethoven | [Symphony No. 5 · I. Allegro con brio](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=941) | Breitkopf & Härtel, 1862–65 |
| Beethoven | [Symphony No. 5 · II. Andante con moto](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1437) | Breitkopf & Härtel, 1862–65 |
| Beethoven | [Sonata No. 1 · I. Allegro](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1211) | Breitkopf & Härtel, 1862–65 |
| Beethoven | [Sonata No. 1 · III. Allegretto](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1276) | Breitkopf & Härtel, 1862–65 |
| Beethoven | [Sonata No. 1 · IV. Prestissimo](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1277) | Breitkopf & Härtel, 1862–65 |
| Beethoven | [Sonata No. 5 · I. Allegro](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=778) | Breitkopf & Härtel, 1862–65 |
| Beethoven | [Sonata No. 5 · III. Prestissimo](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=779) | Breitkopf & Härtel, 1862–65 |
| Beethoven | [Sonata No. 20 · I. Allegro](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=776) | Breitkopf & Härtel, 1862–65 |
| Beethoven | [Sonata No. 20 · II. Tempo di menuetto](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=777) | Breitkopf & Härtel, 1862–65 |
| Beethoven | [Sonata No. 24 · I. Adagio – Allegro](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1137) | Breitkopf & Härtel, 1862–65 |
| Beethoven | [Sonata No. 24 · II. Allegro vivace](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1161) | Breitkopf & Härtel, 1862–65 |
| Beethoven | [Sonata No. 25 · II. Andante](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=956) | Breitkopf & Härtel, 1862–65 |
| Beethoven | [Sonata No. 27 · I. Mit Lebhaftigkeit](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=906) | Breitkopf & Härtel, 1862–65 |
| Beethoven | [Sonata No. 27 · II. Nicht zu geschwind](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=909) | Breitkopf & Härtel, 1862–65 |
| Brahms | [Intermezzo in A major · Op. 118 No. 2](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=535) | N. Simrock, 1892 |
| Chopin | [Waltz in B minor · Op. 69 No. 2](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=511) | Peters, Herrmann Scholtz, 1900 |
| Chopin | [Étude in C · Op. 10 No. 1](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=914) | Peters, Herrmann Scholtz, 1900 |
| Chopin | [Black Key Étude · Op. 10 No. 5](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=926) | Peters, Herrmann Scholtz, 1900 |
| Chopin | [Étude in A-flat · Op. 25 No. 1](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=489) | Peters, Herrmann Scholtz, 1900 |
| Joplin | [A Breeze from Alabama](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=485) | Original edition, 1902 |
| Joplin | [Maple Leaf Rag](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=23) | Original edition, 1899 |
| Mendelssohn | [Venetian Gondola Song · Op. 30 No. 6](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1741) | Breitkopf & Härtel, 1874–77 |
| Mendelssohn | [Song Without Words · Op. 85 No. 1](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1744) | Breitkopf & Härtel, 1874–77 |
| Schubert | [Impromptu · D. 899 No. 1](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1192) | Breitkopf & Härtel, 1888 |
| Schubert | [Impromptu · D. 899 No. 2](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1551) | Breitkopf & Härtel, 1888 |
| Schubert | [Impromptu · D. 899 No. 3](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1193) | Breitkopf & Härtel, 1888 |
| Schubert | [Impromptu · D. 899 No. 4](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1552) | Breitkopf & Härtel, 1888 |
| Schubert | [Impromptu · D. 935 No. 2](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1195) | Breitkopf & Härtel, 1888 |
| Scriabin | [Prelude · Op. 11](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1779) | M. P. Belaieff, 1895 |
