# Ranoliya: scroll-driven 3D real estate site

    npm install
    npm run dev      # http://localhost:5180
    npm run build    # static site in dist/, upload to any host

- `src/data.js`: brand, contact details, enquiry endpoint, projects, rooms, steps
- `src/timeline.js`: camera moves and what each scroll position shows
- `src/world/buildings.js`: the four 3D buildings
- `src/world/walk.js`: the first-person walkthrough
- `?quality=low` or `?quality=high` forces a rendering path (chosen automatically otherwise)

`npm run single` packs everything into `Ranoliya Website.html`, which opens with a double-click.
