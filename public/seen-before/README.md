# Seen Before

**Has this photo been used before?** It ranked the right photo first in 3,978 of 4,000 tries, even from a screenshot. [Open it](https://rbbtz.github.io/seen-before/)

![Seen Before](share.jpg)

| | |
|---|---|
| The problem | Fake listings and false claims reuse old photos. Small edits defeat an exact match. |
| The call I made | It ranks photos and sends unclear ones to a person. One cut-off missed most screenshots. |
| Known limits | Tested against 2,000 photos, not millions. It finds copies, not the same room from another corner. |
| What I would measure | Reused photos caught per hour of review. |
| Built with | Google MobileNet V3, MediaPipe, Python, JavaScript |

`src/core.js` holds the logic with no page code, and `test/` checks it. Run `node --test` in this folder.
