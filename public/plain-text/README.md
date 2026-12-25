# Plain Text

**What can an AI assistant read on your phone?** Encryption still holds. The assistant reads the message after it is unlocked. [Open it](https://rbbtz.github.io/plain-text/)

![Plain Text](share.jpg)

| | |
|---|---|
| The problem | An encrypted chat can still be read by software on the phone that shows it. |
| The call I made | You flip each permission and watch the messages open. A list of permissions hides what they add up to. |
| Known limits | The chat is invented, and phone makers do not document everything their assistants can do. |
| What I would measure | People who turn off a permission after trying it. |
| Built with | Android and Signal documentation, JavaScript |

`src/core.js` holds the logic with no page code, and `test/` checks it. Run `node --test` in this folder.
