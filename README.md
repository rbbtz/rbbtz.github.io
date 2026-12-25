# Rob Betz, product manager

The home page for my projects: [rbbtz.github.io](https://rbbtz.github.io/)

- `index.html` is the home page.
- `memo/` is a two-page decision memo based on [Four Tries](https://github.com/rbbtz/four-tries).
- `style.css` holds the design. Every project has its own symbol, drawn in the same few shapes and colors.
- Every color comes from two of Sanzo Wada's combinations, 341 and 320, in *A Dictionary of Color Combinations*. Every project page uses them too, and each symbol here sits on the color of the page it opens.
- `home.js` drops the symbols into a pile, stretches each question to fill the screen and sorts the projects by field. Without it the page still shows everything.
- `sw.js` and `offline.json` save every project to a device, so the portfolio opens without internet.

There is no framework and no build step. The typeface is Google Sans Flex, set to its roundest and cut down to the letters this page uses, under the [SIL Open Font License](font/LICENSE).
