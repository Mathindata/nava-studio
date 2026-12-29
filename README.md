# Nava Studio 5

[Play full scores](https://mathindata.github.io/nava-studio/#scores) · [Short excerpts](https://mathindata.github.io/nava-studio/#excerpts) · [User guide](GUIDE.md)

Explore 45 historical scores and movements from nine composers. Compare any passage in another tuning, instrument or rhythm. The pitch overview and playhead follow the entire MIDI transcription. The library includes all three movements of Mozart’s K. 457 and Beethoven’s Pathétique as well as the first two movements of Beethoven’s Fifth Symphony.

[Browse community arrangements](https://mathindata.github.io/nava-studio/#community) · [Featured versions](https://mathindata.github.io/nava-studio/#featured) · [Contribution guide](CONTRIBUTING.md)

Star arrangements, visit contributor profiles and compare two versions bar by bar. The starter library contains studio examples. Send a correction as a file or prepare a public GitHub issue for review. Published arrangements have individual links. Favourites and saved suggestion drafts stay in your browser.
 
[Hear one melody in two tunings](https://mathindata.github.io/nava-studio/#compare) · [Open the editor](https://mathindata.github.io/nava-studio/) · [Read the guide](GUIDE.md)

Nava is a browser sequencer for exploring how a melody changes when the intervals between its notes change. The comparison plays two bars of *Tehran at Dusk*, first in D major and then in a Shur tuning. Listen to the short note before the last D. In the second pass it lands a quarter tone lower.

## Try a five-minute exercise

1. Press **Play comparison**. Try **A** and **B** to repeat either version.
2. Choose **Edit this loop**. Save your current draft first if you have one.
3. Change the scale, edit a note or switch off a layer. Try the tombak and daf individually.
4. Export WAV to preserve the synthesized sound. Download the project JSON to edit later.

The studio has 40 tuning presets, a custom scale editor, 18 arrangements, 40 studies, a rhythm library, layered editing, repeating patterns, MIDI import and MIDI and WAV export. See the [guide](GUIDE.md) for keyboard controls, limits and source editions.

## How to interpret the presets

Nava maps scale degrees to pitches in cents. Some presets share pitches, including Shur and Bayati. A tuning alone cannot represent the phrasing, characteristic melodic movement, ornamentation or regional variation of a dastgāh or maqam. The instruments are synthesized. Feedback on particular intervals, phrases and strokes is especially welcome.

## Run locally

For a fully offline copy with the sampled instruments, run `python3 build.py --offline` and open **Nava-Offline.html**. Keep SOUND-LICENSE.txt beside it. Alternatively, run `python3 -m http.server 8000 --bind 127.0.0.1` from the extracted folder and open http://127.0.0.1:8000/. Opening index.html directly can prevent the browser from loading the sample file. Use the Compare button for the listening exercise.

Projects stay in the browser unless you export a file. Local files and hosted pages have separate storage. Back up work before changing devices or clearing site data. The demo link contains no personal composition. GitHub issues are public, so avoid posting private recordings or personal details.

## Development

Use Python 3 and Node.js 20 or newer. From the repository root run the following commands. On Windows you can substitute `py -3` for `python3`.

```sh
python3 build.py
node tests.cjs
node score-tests.cjs
```

Edit files in `src/` and commit the rebuilt `index.html` and `Nava-Classics.json` with them. The build inlines the HTML, CSS and JavaScript. No npm packages are required. GitHub Pages serves the root of main.

- **community.js** handles credited versions and local imports. **discover.js** handles browsing, version comparison and annotations. **catalog.cjs** validates entries and editorial records.
- **music.js** defines pitches, patterns and meter changes. **tuning.js** manages custom scales.
- **audio.js** and **percussion.js** implement synthesis and export. **import.js** reads MIDI.
- **repertoire.js** and **ideas.js** provide example material. **listen.js** and **compare.js** handle auditions.
- **app.js**, **edit.js**, **events.js**, **menus.js**, **icons.js**, **style.css** and **shell.html** implement the interface.

## Beta feedback

[Open an issue](https://github.com/Mathindata/nava-studio/issues/new) with your browser and device, what you tried, the result you expected and what you heard. For tuning feedback, include the preset, root, phrase and any preferred cent values. Please share only material you can make public.

No project-wide software license has been selected for this beta.

## Repertoire and instrument files

[Scores.json](Scores.json) contains 45 public-domain MIDI transcriptions from the [Mutopia Project](https://www.mutopiaproject.org/), with source editions and IDs. The MIDI data is base64 encoded. See the [guide](GUIDE.md) for individual credits. The unmodified TimGM6mb.sf2 sample bank is distributed under [GPL version 2](SOUND-LICENSE.txt). Its terms apply to the bank. The offline build embeds an unchanged base64 copy of the same data.
