# Thirty questions, answered

**The home page for my projects, and the system that holds them together.** [Open it](https://rbbtz.github.io/)

[![Test and publish](https://github.com/rbbtz/rbbtz.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/rbbtz/rbbtz.github.io/actions/workflows/deploy.yml)

![Thirty soft circles piled under the words Thirty questions, answered](public/img/share.jpg)

## The problem

Thirty projects live in thirty repositories with their own code. Someone who opened one from a link had no way to reach the others, and each page had to be learned from scratch.

## What it does

| Feature | Why it is there |
|---|---|
| One dock on every project | Home, notes, search and the next project are always one tap away |
| Search with Command K or Control K | Thirty is too many to scan for one topic |
| Notes on each project | The problem, the call I made, where it falls short and what I would measure |
| A shape opens into its page | You can see where you came from, and where you return to |
| [Design system](https://rbbtz.github.io/system/) | Five colors, one typeface and three shapes, with the contrast of every pair worked out |
| Take it offline | All thirty projects open without internet |

## How it is built

| Part | Tool | Why |
|---|---|---|
| Pages | [Astro](https://astro.build) and TypeScript | Plain HTML arrives first. The project list has a schema, so a missing field stops the build |
| Tokens | [Style Dictionary](https://styledictionary.com) | One file in the [Design Tokens 2025.10](https://www.designtokens.org/tr/2025.10/) format feeds every page |
| Dock | A web component | Projects written in React, plain JavaScript and canvas can all use it, and none can restyle it by accident |
| Search and notes | React and [cmdk](https://www.npmjs.com/package/cmdk) | They load only when someone asks |
| Moving between pages | [View transitions](https://developer.mozilla.org/en-US/docs/Web/CSS/@view-transition) | The browser does the work, and older browsers simply open the page |
| Checks | Vitest, Playwright, axe and Biome | Nothing goes live with an error, a contrast fault or sideways scrolling |

- `src/content/projects.json` holds every project.
- `src/lib/` holds the logic with no page code: the pile, the stretching type, search and contrast.
- `src/shell/` is the dock. Each project loads it with two lines from this address.
- `public/memo/` is a two-page decision memo based on [Four Tries](https://github.com/rbbtz/four-tries).

## Tradeoffs

- **One address for the dock.** A change here reaches thirty projects at once, and so does a mistake. The checks run before anything is published.
- **The pile is decoration.** Every project is also in a plain list, and the page works without JavaScript.
- **Notes repeat some of each README.** A recruiter reads the page and an engineer reads the repository, so both need them.

## Run it

```
npm install
npm run dev
npm run build && npm test && npm run e2e
```

Colors come from _A Dictionary of Color Combinations_, which Sanzo Wada began in the 1930s. The typeface is Google Sans Flex, under the [SIL Open Font License](public/font/LICENSE). The code is under the MIT license.
