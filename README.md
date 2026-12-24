# Portfolio

**https://minhazur-rahman250.github.io/portfolio/**

![Portrait of Md Minhazur Rahman made of coloured dots, beside his name](docs/home.png)

The page is drawn with 16,516 dots. Each one stands for 10,000 people counted in the 2022 census of Bangladesh. As you scroll, the same dots leave one picture and form the next: a portrait, a sick leaf, the map of Bangladesh, a voter's finger without its ink, and a leave calendar.

![The dots in flight between the portrait and the leaf](docs/flight.png)

On the map, each district gets its true share of the dots, so the crowding around Dhaka is real.

## How it works

- `scripts/make-dots.mjs` turns five pictures into five files with the same number of dots.
- `src/dots.ts` draws them in one WebGL2 call. The graphics card works out every flight path, so scrolling stays light. It uses no animation library.
- Each scene has an empty slot in the page. The dots sit in it and fly to the next slot as you scroll.
- `src/data/work.ts` holds all project text. Edit this file to add a project.

The photo and all text are plain HTML, so the page works without JavaScript or WebGL. Motion can be paused, and it starts paused for people who ask their device for less motion.

## Run it

You need Node.js 22 or later.

```bash
npm install
npm run dev
```

Open http://localhost:4321/portfolio/. `npm test` checks the built site in a browser, so run `npm run build` first. `npm run dots` makes the dot files again.

Code is [MIT](LICENSE). The portrait photo is not covered by that licence. Census figures: Bangladesh Bureau of Statistics, 2022. District shapes: Bangladesh Bureau of Statistics (CC BY-IGO). Design notes follow the AWS AI-DLC method: [`aidlc-docs/`](aidlc-docs/).
