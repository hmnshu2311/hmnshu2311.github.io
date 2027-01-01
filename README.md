# Himanshu Garg portfolio

Two designs of the same portfolio. Neither links to the other, so each can be shared on its own.

| Address | Design | Folder |
| --- | --- | --- |
| https://hmnshu2311.github.io/ | Interactive, with a bot that fills in screening notes | top level |
| https://hmnshu2311.github.io/profile/ | Classic | `profile/` |

Both are plain HTML, CSS and JavaScript. There is no framework, no build step, no tracking and no external requests, so nothing needs installing or upgrading.

## What is where

| File | What it holds |
| --- | --- |
| `index.html` and `profile/index.html` | All the text, one file per design |
| `Himanshu-Garg-Resume.pdf` | The resume both designs download |
| `assets/` and `profile/assets/` | Colours and layout (`css`), behaviour (`js`), pictures and fonts |
| `assets/js/bot.js` | The bot. The list called `plans` decides what it looks for in each hiring role |
| `404.html` | Shown when someone follows a broken link |

## Change some text

1. Open `index.html` on GitHub and click the pencil icon.
2. Press Ctrl+F, find the words you want to change, and edit only the words, not the `<tags>` around them.
3. Click **Commit changes**. The live site normally updates within a few minutes.
4. If the same fact appears in the other design, repeat this in `profile/index.html`.

The bot copies its answers from the page, so its notes update by themselves.

If something looks wrong afterwards, open the **History** of the file and copy the previous version back.

## Replace the resume

1. Name the new file exactly `Himanshu-Garg-Resume.pdf`.
2. On the repository's main page choose **Add file**, then **Upload files**, and drop it in.
3. Click **Commit changes**. Both designs use the new file.

The repository and its history are public, so leave out anything you would not post openly.

## Connect a custom domain

1. Buy the domain from any registrar.
2. In this repository open **Settings**, then **Pages**, type the domain under **Custom domain** and save.
3. At the registrar, add these DNS records:

   | Type | Name | Value |
   | --- | --- | --- |
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   | CNAME | `www` | `hmnshu2311.github.io` |

4. Once GitHub shows the check has passed, which can take up to a day, tick **Enforce HTTPS**.
5. Replace `https://hmnshu2311.github.io/` with the new address in both `index.html` files, `assets/js/bot.js`, `robots.txt` and `sitemap.xml`.
