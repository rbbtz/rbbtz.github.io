# Set the Bar

**How sure should an AI camera be?** At the usual 50% setting it missed a person in 551 of 2,693 photos. [Open it](https://rbbtz.github.io/set-the-bar/)

![Set the Bar](share.jpg)

| | |
|---|---|
| The problem | Teams ship an AI camera at its default setting. Nobody decides what a miss is worth. |
| The call I made | It asks for the cost of each mistake, then finds the setting. Accuracy alone cannot answer that. |
| Known limits | These are everyday photos, not security footage. The Cloud Vision link has not been run with a key. |
| What I would measure | Missed people and false alarms per week, at the chosen setting. |
| Built with | Google EfficientDet, MediaPipe, Cloud Vision API, COCO, Python |

`src/core.js` holds the logic with no page code, and `test/` checks it. Run `node --test` in this folder.
