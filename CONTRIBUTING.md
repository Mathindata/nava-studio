# Nava Studio | Contributions and catalogue maintenance

Open the [community library](https://mathindata.github.io/nava-studio/#community) or run index.html directly on Windows or Linux. Listening and making private copies require no login. Publication is a separate action.

## A two-minute exercise

1. Select *Tehran at Dusk · Shur*, expand **Credits and source**, and listen. The D major version is listed under **Other versions**.
2. Choose **Edit a private copy**, after backing up your current draft. Change one note. Under **Projects → Prepare a contribution → Private version**, enter a title, alias, type and change note.
3. Download the file. Use **Community → Add local files** to preview the new version. Check that it shows its own credit and two earlier versions. Use **Compare versions** to hear your changes. A private version is ineligible for public submission.
4. Refreshing clears the local preview list. Keep downloaded versions in one folder. Select all the relevant files together to restore a family. Nava accepts up to 50 files and 5 MB per batch, with up to 100 local entries per session. The individual limit is 512,000 bytes. Matching IDs are deduplicated. Conflicting IDs and missing ancestors are rejected. **Clear local previews** does not remove downloaded files or the active editor draft.

## Enter an existing piece

Start from a score, MIDI or other material you are entitled to use. Keep a copy of the source file. For contemporary commercial repertoire, confirm permissions before uploading anything publicly. Naming the artist, transcribing by ear or changing scale does not by itself grant permission. Check the underlying work and any separate arrangement or performance. A private label cannot secure a file you send or commit.

**Manual entry.** In Projects choose New song. Set the original root, scale, meter and tempo. Enter the melody on one layer. Add bass, accompaniment and percussion separately. Build two-bar patterns and repeat them in the arrangement. Use the project title to rename your working copy.

**MIDI.** For a sample, use Compare → Edit this loop on the D major pass and export MIDI. Choose **Projects → Open project or import MIDI**. Select the sample, set D and Major, then inspect the conversion report. Choose **Import as new project**. Listen to the first version before changing the scale to Shur. Keep the original version using **Download project** before retuning. To preserve a relationship between versions, export a credited first version, load it through Community and edit a copy.

For your own MIDI, export Standard MIDI File type 0 or 1 with ticks per quarter note. Use at most 8 parts including percussion, 96 bars, 60,000 note starts and 10 MB. In type 1 use a separate track per instrument. In type 0 separate parts by channel. Channel 10 maps to percussion. Trim trailing silence and split long works into sections. The editor uses the first tempo and meter, a sixteenth-note grid and note-on bends. Check scale snapping, octave shifts and notes split at pattern boundaries. For chromatic pieces, try a custom 12-note scale with 100-cent steps before adapting the music. The editor does not import audio, PDF or MusicXML directly. For an authorized notation project use your notation editor's MIDI export.

**Nava files.** Open an ordinary project or a credited version with Projects. Old Nava1 projects still work. A single credited file contains the complete score, so it can be played without its ancestors. Community requires the ancestors to display correct attribution. Store all parent files together. Plain MIDI and WAV lose this relationship.

## What a save contains

The file is UTF-8 JSON. Inspect the complete examples in `src/editions.json`. A regular project uses format Nava1. A credited version adds the contribution object. Opening one to edit changes that object's name to basedOn in the working draft. Exporting the next version assigns a fresh ID. The project name is the version title. The work title is inherited.

| Field | Meaning |
| --- | --- |
| root, scale, tune | Root from 0 for C to 11 for B, scale label, then exact cents above the root. The octave repeats at 1200 cents. |
| bpm, meter, swing, master | Timing and overall level. |
| tracks | Instruments, octave, volume, pan, mute, solo and colour. |
| patterns | Each two-bar pattern has one note array per track. Each note has start step, scale row or drum lane, length in sixteenths and velocity. |
| seq | Pairs of zero-based pattern index and play count. A pattern can occur more than once. |
| contribution.id, workId, parentId | Unique version, family root and immediate predecessor. For the first entry the family ID equals its ID and parentId is null. |
| workTitle, composer, contributor | The underlying work, its creator or creators, and the editor of this version. Use a display name if preferred. Artist and songwriter may differ. Include performer details in the source note where useful. |
| kind, changes | Original, Transcription, Correction or Remix, plus a short account of the edit. |
| visibility, basis, source, terms | Private or proposed for submission, origin of rights, reference and reuse terms. These are contributor statements. Review them independently. |

## Submitting to the public library

Private files stay private in the app workflow. To prepare an eligible submission, start from your own working project or an eligible community entry. Choose **Projects → Prepare a contribution → Public submission**. Set the composer, public alias, type, source, changes and terms. Use only terms you can grant that permit the intended redistribution and adaptation. Check the permission box and download the file. The download itself publishes nothing. Review the file, including muted parts and pattern names. Keep contact details, private correspondence and permission documents out of it. For a correction or remix, use the published source version's **Edit a private copy** and retain inherited credits and applicable terms.

A GitHub user can fork the repository, add the single exported file under `songs/` on a branch of that fork and propose a pull request to main. Leave the generated filename intact. The public fork and pull request expose the file before approval. An alias in the file does not hide the associated GitHub account. For a private submission, wait for a private intake channel. There is no such inbox in the app.

## Maintainer review

1. Use a clean copy of the trusted app. Accept data-only submissions. Inspect the file changes, check prior versions, duplicate works, attribution, rights for redistribution and derivative versions, privacy and musical accuracy. Check the terms on each ancestor. Do not execute code from an unreviewed contribution.
2. For a private rehearsal, load files through Community. For a build test, copy only an approved submission into `songs/` in a local working tree. Do not put private test material in a public branch. The two comparison examples are read from `src/editions.json`.
3. With Python 3 and Node 20+ installed, run `python3 build.py` on Linux or `py -3 build.py` on Windows, then `node tests.cjs`. The builder runs catalog.cjs, checks filenames, permissions fields, valid score data, unique IDs and complete ancestry, and embeds the catalogue into index.html. No third-party packages are required. The checks cannot verify who composed a piece or who owns the rights.
4. Listen to the result locally. After review and a separate publication decision, publish only the approved data file and rebuilt index.html together on main. The Pages branch alone does not run this custom build. Keep the old versions. If a work needs removal, review all descendants and coordinate removal of affected versions.
5. For a larger catalogue, move to a lightweight metadata index and fetch selected scores on demand. For submissions without GitHub accounts, use an authenticated form, a private pending store, rate and size limits and human review. A server-side GitHub App can create the approved change. Do not embed repository write credentials in the page. Publish a reporting and removal process before opening public submissions.

[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [GitHub contribution workflow](https://docs.github.com/en/get-started/exploring-projects-on-github/contributing-to-a-project?tool=webui) · [Canadian Intellectual Property Office](https://ised-isde.canada.ca/site/canadian-intellectual-property-office/en/what-you-should-know-about-copyright)

## Editorial controls

Keep **curation.json** under maintainer control. Accept data submissions separately from edits to this file. The build reads the catalogue from **songs/**, **src/editions.json** and the built-in repertoire. The metadata in a song submission cannot mark it as featured, assign a curated profile or grant a review badge.

- **Featured.** Add or remove a published version ID in the featured list. Selecting a piece is independent of verifying its musical accuracy.
- **Profiles.** A profile contains a name, bio and array of exact version IDs. Confirm the contributor's identity and permission before grouping their versions. A matching display name alone never joins a curated profile.
- **Context.** The optional contribution.details object holds country, tradition, period and bio. Use a consistent vocabulary for filters. The original files without this object still work.
- **Suggestions.** A NavaSuggestions1 file identifies one version, an alias and a list of one-based bar numbers with text. Review the notes against that exact score. They do not change it. For a publishable corrected version, start from the approved submission, edit a copy and submit a new Correction. Preserve the parent.
- **Musician reviews.** Request a review of a specific transcription from a qualified musician. Verify their identity, scope and consent to public attribution. Record a public reference to the review. No automated check establishes expertise. Run `node catalog.cjs --digest VERSION_ID` against the exact accepted score. In the reviews object, key a record by version ID with string fields `musician`, `role`, `scope`, `date` (YYYY-MM-DD), `evidence` (public HTTPS URL) and `digest` (the command output). Never include a private message or private contact details. The builder rejects missing information, non-transcriptions and outdated digests. Remove a stale entry before requesting a new review. A remix or correction does not inherit the original badge.
- **Public links.** Use the version ID after `#song=`. Renaming an ID breaks existing links. Never reuse an ID to replace someone else's work.

Before publishing any changes, rebuild, run the tests and review the resulting site. Keep credentials out of the browser bundle. There is no automatic uploader, hosted account system or moderation inbox.
