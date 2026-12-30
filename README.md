# Himanshu Garg portfolio

Personal website of Himanshu Garg, live at **https://hmnshu2311.github.io/**

It is a plain HTML, CSS and JavaScript site. There is no framework, no build step, no tracking and no external requests, so nothing needs installing or upgrading to keep it running.

## What is where

| File | What it holds |
| --- | --- |
| `index.html` | All the text on the site, in the order it appears |
| `Himanshu-Garg-Resume.pdf` | The résumé behind every "Download résumé" link |
| `assets/css/site.css` | Colours, type and layout (colours are listed at the top) |
| `assets/js/site.js` | Menu, hero animation, copy-email button |
| `assets/img/` | Browser icon and the picture shown when the link is shared |
| `assets/fonts/` | Self-hosted fonts and their licences |
| `404.html` | Shown when someone follows a broken link |

## Change some text

1. Open `index.html` on GitHub and click the pencil icon.
2. Press Ctrl+F, search for the words you want to change, and edit only the words, not the `<tags>` around them.
3. Click **Commit changes**. The live site updates in a minute or two.

If something looks wrong afterwards, open the **History** of the file, pick the previous version and copy it back.

## Replace the résumé

1. Name the new file exactly `Himanshu-Garg-Resume.pdf`.
2. On the repository's main page choose **Add file**, then **Upload files**, and drop it in.
3. Click **Commit changes**.

The repository and the file are public, so leave out anything you would not post openly.

## Add a case study

In `index.html`, find a block that starts with `<details class="case"` and ends with `</details>`. Copy the whole block, paste it below, give it a new `id`, and replace the text.

Yellow highlights (`<mark>`) are only used for figures that also appear in the résumé.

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
5. Replace `https://hmnshu2311.github.io/` with the new address in `index.html`, `robots.txt` and `sitemap.xml`.

The old address keeps working and forwards to the new one.
