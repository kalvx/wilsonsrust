# wilsonsrust — independent invention lab

A personal portfolio and support lab for the creative work of **wilsonsrust**, also creating as **Kalvx** and **intheoryCR**.

The site collects original games, character and local-AI experiments, everyday applications, and independent fan compendiums. A project can be a public release, a private application, a configured workflow or a source edition; those states are labelled separately. APKs, private media libraries, household data and operational services are not distributed here.

## Experience

- One modest Kalbo badge in the opening, with a subtle locally rendered 3D background.
- Compact project catalog with filters and individual case studies.
- Dedicated wiki and compendium portals.
- Edition register for associated applications and tools.
- Opt-in music, interface sounds and an interactive signal sketch.
- Desktop and mobile CSS layouts, keyboard-accessible dialogs and reduced-motion controls.
- Existing PayPal hosted checkout referenced from the creator’s High Noon support page. The site itself does not process payments or collect card information.

## Edit the site

`projects.mjs` contains the public catalog, project links and `SITE.donationUrl`. `index.html` contains the page structure and edition register. `style.css` contains the layouts. `app.mjs` contains interactions; `sculpture.mjs` contains the optional Three.js enhancement.

After changing `projects.mjs` or `app.mjs`, run:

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

Selected original project artwork and supplied Mindspace score are included for the portfolio. Three.js is provided under its MIT license; see `vendor/THREE-LICENSE.txt`. The fan-project descriptions identify the existing game worlds and do not claim ownership or endorsement of their original intellectual property. Linked archives retain their own sources and licensing notices.

Public source availability does not grant additional rights to original artwork, audio or project branding.
