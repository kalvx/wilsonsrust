# wilsonsrust — independent invention lab

A personal portfolio and support lab for the creative work of **wilsonsrust**, also creating as **Kalvx** and **intheoryCR**.

The site collects original games, character and local-AI experiments, everyday applications, and independent fan compendiums. A project can be a public release, a private application, a configured workflow or a source edition; those states are labelled separately. APKs, private media libraries, household data and operational services are not distributed here.

## Experience

- One modest Kalbo badge in the opening, at 30% of the previous size, leaving the interactive 3D background visible.
- Compact project catalog with filters and individual case studies.
- Dedicated wiki and compendium portals.
- Edition register for associated applications and tools.
- A compact player below the project index links to the full stereo on `music.html`. The dedicated archive stereo with a curated playlist, search, seek, volume, shuffle, repeat and private local file/folder playback. No game soundtrack or separate background loop.
- Desktop and mobile CSS layouts, keyboard-accessible dialogs and reduced-motion controls.
- Existing PayPal hosted checkout referenced from the creator’s High Noon support page. The site itself does not process payments or collect card information.

## Edit the site

`music.mjs` contains the public track catalog; `stereo.mjs` controls both players. `music-page.mjs` boots the separate stereo page; `library.mjs` loads later hosted uploads. `projects.mjs` contains the public project catalog, project links and `SITE.donationUrl`. `index.html` contains the page structure and edition register. `style.css` contains the layouts. `app.mjs` contains interactions; `sculpture.mjs` contains the optional Three.js enhancement.

After changing `projects.mjs`, `music.mjs`, `stereo.mjs` or `app.mjs`, run:

```sh
node scripts/build.mjs
node scripts/verify.mjs
```

The generated `app.js` is a classic script so core navigation, catalog dialogs and audio controls can work even when opening `index.html` from a local file. The 3D enhancement uses an ES module and should be previewed over HTTP:

```sh
node scripts/serve.mjs
```

Open `http://127.0.0.1:47971/`. The optional sculpture falls back to the supplied badge if WebGL or its module cannot load.

## Hosting

GitHub Pages serves the repository root. All public assets and runtime libraries are local, with relative URLs that work under `/wilsonsrust/`. No package install, backend, paid API or build service is required to run the site.

## Credits and boundaries

Creative direction and original projects: Kalvin W. / wilsonsrust / Kalvx / intheoryCR.

Selected original project artwork and selected recordings supplied by the creator are included for the portfolio. Three.js is provided under its MIT license; see `vendor/THREE-LICENSE.txt`. The fan-project descriptions identify the existing game worlds and do not claim ownership or endorsement of their original intellectual property. Linked archives retain their own sources and licensing notices.

Public source availability does not grant additional rights to original artwork, audio or project branding.

## The listening room

The first public selection is the supplied Basty (1), followed by Bastok Markets, Olbitch, Willows Bend, Whispers of the Past (remix v2) Savory Bliss, Ronfaure — Remix, Six Shooter Shadow Cowboy, Rivals in the Dust and Sandy Saxophone. Ronfaure is labelled as a remix, with the original music credited to Nobuo Uematsu as supplied by the creator. Savory Bliss is a 33-second demo. These are prepared MP3 listening copies with loudness balanced to -16 LUFS / -1.5 dBTP; originals remain untouched. Media loads on demand, with no autoplay and repeat off by default. The browser or operating system can still restrict automatic continuation after a track ends; Play remains available.

“Add local songs” and “Open a folder” create in-memory playback URLs. They do not upload, publish or persist the selected recordings. The user must choose files, and closing the tab releases its local library. Browser-supported audio formats can be played; unsupported files show a recoverable error.

To add a public selection, prepare a web copy under `assets/music/`, add a record to `music.mjs`, rebuild `app.js`, run verification and commit/publish the changes. Public song titles can change independently of the original source filenames. Keep local source paths, ownership review notes and candidate inventories in ignored `notes/`.

A whole-drive archive needs a planned media host and explicit selection, not bulk source-file uploads. GitHub Pages limits a published site to 1 GB: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits . The player catalog can be extended to approved media URLs when that storage is selected.

## Hosted uploads

The creator upload shortcut opens a separate server-backed upload desk. Password validation and signed sessions run on the server; the password is not in the GitHub code. Uploaded audio and metadata persist in hosted object storage, and both players append the public catalog on page load. A reload makes newly uploaded songs visible. Existing curated tracks continue working if the upload service cannot be reached.

The upload desk starts private for owner review. Public song access requires its platform audience to allow anonymous reads; uploads independently require the configured server password. Until that access change is approved, hosted uploads remain owner-only. The desk accepts supported audio up to 90 MB per file. Public credits, title, edition and duration are editable at upload time. No existing source recordings are moved or deleted.
