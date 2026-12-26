# Matrix Quotes Rain Live

A live theme for the Claude Code desktop app: green digital rain, with lines from The Matrix typed out beside the chat.

![Strings of glowing green katakana and digits falling like rain into dark water, with a quote typed in green terminal letters behind a block cursor at the left](assets/preview.gif)

> **Unofficial fan theme.** The quotes are lines from the film The Matrix. This theme is not made by, endorsed by, or affiliated with the film's makers or owners, and nothing else from the film is in it: no logo, no pictures, no sound.

## What it does

- **The rain.** Green code falls like real rain at four distances into dark water, in mirrored katakana, digits, and a few letters. The water shows it upside down, and rings open where each stream lands.
- **The quotes.** Twelve lines, one at a time, type themselves out a letter at a time behind a block cursor in the margin left of the chat, the way a message comes up on an old green terminal. Each stays long enough to read, then its letters turn back into code and fall away.
- **Press anywhere** to send a wave through the rain and let the quote go, so the next one comes.
- **Your pointer** parts the rain like a curtain and lights it up.
- **Sound** is off until you turn it on: soft rain, a low hum, glassy drops, and faint key ticks.
- **Where things sit.** The rain is dimmed behind the words and behind your chat.

Use dark mode.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install matrix-quotes-rain-live --marketplace claudefoliothemes/matrix-quotes-rain-live
```

From a shell:

```
claude plugin install matrix-quotes-rain-live --marketplace claudefoliothemes/matrix-quotes-rain-live
```

In the desktop app, click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `claudefoliothemes/matrix-quotes-rain-live`, then **Add plugin**. Restart the app if the theme does not show straight away.

To remove it:

```
claude plugin uninstall matrix-quotes-rain-live
```

## What is in it

| File | What it does |
| --- | --- |
| `hooks/shader.ts` | The whole moving scene, drawn by your graphics card |
| `hooks/scene.js` | A simpler picture of it, for machines where shaders do not play |
| `hooks/register.tsx` | Sets the colors, the backdrop, and the sound |
| `hooks/make-colors.js` | Builds the full color set from a few base colors |

The theme runs no commands and makes no network calls.

## More themes

This one stands on its own. The ClaudeFolio collection of original themes, with the plain Digital Rain themes, is at [claudefolio.com/themes](https://claudefolio.com/themes).

## License

The code is MIT licensed. The license covers the code and the drawing; it grants nothing in the film or its lines, which belong to their owners.
