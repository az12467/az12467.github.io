# Aero Desktop: a personal website template

A personal site that looks and works like a Windows 7 Aero desktop. Visitors click desktop icons to open windows they can drag, minimize and maximize. There is a taskbar with a start orb, a start menu, desktop gadgets, and an optional self-running tour for exhibit screens. It works on phones too: windows open full screen and the icons wrap into a grid.

It's plain HTML, CSS and JavaScript. There's no build step and nothing to install. Open `index.html` in a browser and it runs, even from a USB stick.

## Make it yours (10 minutes)

1. Open **`site.config.js`**. Everything you see on the desktop is defined there.
2. Change `owner`, the `welcome` window's text, and the `about`, `resume` and `contact` windows.
3. Replace `assets/images/avatar.png` with your photo (any square image).
4. Search the file for `your-username`, `you@example.com` and `Your Name`, and replace each one.
5. Drop your résumé in as `assets/resume.pdf` (the Résumé window already links to it).
6. Refresh `index.html`.

The serving tray from GNG2101 is included as a sample project. Keep it, edit it, or delete it: remove its windows (`tray`, `tray-demo`, `tray-renders`, `tray-photos`) from `site.config.js`, delete `js/apps/serving-tray.js` and its `<script>` line in `index.html`, and remove `assets/projects/serving-tray/`.

## Window types

Every window in `apps` has an id (its key) and these common fields:

| field | meaning |
|---|---|
| `type` | one of the types below |
| `title` | title bar text |
| `label` | name under the desktop icon (defaults to `title`) |
| `icon` | an icon name from `assets/icons/` (without `.png`), or any image path |
| `w`, `h` | window size in desktop pixels (the desktop is 1600 px wide and scales to the screen) |
| `desktop: false` | don't put an icon on the desktop. You can still open it from the start menu, links and buttons. |
| `badge: true` | adds a pulsing green "new" dot to the icon |
| `maximized: true` | opens full size |
| `init(el, Desktop, opt)` | optional function that runs when the window opens (see Custom windows) |

| type | looks like | extra fields |
|---|---|---|
| `welcome` | Welcome Center | `image`, `roundImage`, `eyebrow`, `heading`, `lede`, `buttons: [{label, icon, open / href, primary}]`, `footer: {icon, text}` |
| `document` | WordPad page | `html` (anything; `.cards`/`.cardrow` and `.tl` timeline styles are ready to use) |
| `notepad` | Notepad | `text` (plain) or `html` (with `<span class="k, f, n, s or c">` code colours), `status`, `walk: [fromLine, toLine]` for a moving highlight |
| `gallery` | Windows Photo Viewer | `images: [{src, caption}]`, `autoplay` |
| `folder` | Explorer (Teal toolbar) | `path`, `sidebar: [{label, icon, open}]`, `details`, `items: [{name, icon / thumb / image, open / href, note}]`. Items with `image` open in Photo Viewer. |
| `contacts` | Messenger | `heading`, `sub`, `headIcon`, `groups: [{name, people: [{name, status, icon / initials, href / open, online}]}]` |
| `system` | System properties | `heading`, `score: {value, label, note}`, `sections: [{title, rows: [[key, value]]}]` |
| `list` | Recycle Bin list | `columns`, `items: [{icon, name, sub, detail, open / href}]` |
| `dialog` | message box with OK | `html`, `dialogIcon` |
| `iframe` | embeds a page or video | `src` (for example a YouTube embed URL) |
| `html` | anything you write | `html`, or `template: 'id-of-a-<template>'` |
| `link` | desktop icon that opens a URL in a new tab | `href` |
| `tour` | desktop icon that starts Auto Explore right away | none |

Anywhere in your HTML, `data-open="windowId"` makes an element open that window. For example: `<a href="#" data-open="resume">my résumé</a>`. You can also link straight to a window with `index.html#open=resume`.

## Desktop options

- `wallpaper`: `assets/wallpapers/aurora.webp`, `calm.webp`, `7-aero-default.jpg`, or your own image.
- `pinned`: window ids shown on the taskbar.
- `tray`: small icons by the clock: `{icon, title, href}`.
- `startMenu`: `programs` (left column), `places` (right column: ids or `{label, icon, href}`), and `footer`.
- `gadgets`: `clock` (`subtitle`), `stats` (`title`, `items: [[value, label]]`), `sticky` (`title`, `items`), `photo` (`src`, `caption`), `html`. Add `open` to make a gadget clickable.
- `tour`: after `idleSeconds` with no input, a fake cursor opens each window in `steps: [{open, wait}]` (wait in seconds), then clicks its X before the next one. `speed` scales every wait (0.5 is twice as fast). Any click hands control back. The taskbar's **Auto explore** switch turns this on or off and remembers the choice in that browser. `autoExplore` sets its starting state. Set `tour: null` to remove the tour, the switch and the icon's effect.
- `kiosk`: `fullscreenOnFirstClick` and `keepAwake`, for an exhibit monitor.
- `bubbles: false` turns off the floating bubbles.

## Custom windows

`js/apps/serving-tray.js` is a full example. It defines an `html` string, an `init(el, Desktop)` that wires up the interactive parts (an animated SVG and a switch you can press or hold), and a `tour(ctx)` that the self-running tour plays. In `init`, `Desktop` gives you `openApp(id)`, `closeApp(id)`, `closeAll()`, `icon(name)` and `esc(text)`. If you return an object, its `stop()` runs when the window closes.

## Icons

`assets/icons/` holds 67 Windows 7 icons with friendly names (`folder`, `folder-star`, `wordpad`, `notepad`, `mail`, `globe`, `messenger`, `user`, `media-player`, `photo`, `library-pictures`, `recycle-full`, `computer`, `settings`, `calendar`, `checklist`, `info`, `warning`, …). `assets/icons/_sources.json` lists the original .ico file for each one. To add more, export a PNG of about 128 px and drop it in that folder.

## Put it online

- **GitHub Pages:** make a repository, upload this folder's contents, then open Settings → Pages and choose the main branch. Your site is at `https://your-username.github.io/<repo>/`. If you name the repository `your-username.github.io`, it's served at that root address.
- **Netlify or Cloudflare Pages:** drag the folder onto their deploy page.
- **Offline or kiosk:** copy the folder and open `index.html` in Chrome or Edge.

## What's inside

```
index.html            loads everything below
site.config.js        your content
js/desktop.js         the desktop engine (windows, taskbar, start menu, gadgets, tour)
js/apps/              custom windows (serving-tray.js is the example)
css/aero.css          7-Aero-Stylesheet (windows, caption buttons, taskbar, start orb)
css/frutiger.css      frutiger-js core (glass, stat cards, start menu, buttons, badges, bubbles)
css/desktop.css       layout and window-type styles
assets/aero/          7-Aero caption button SVGs, start orb images, licence
assets/teal/          AeroGlassStyler-Teal Explorer toolbar sprites
assets/icons/         Windows 7 icons
assets/fonts/         Aero Sans (stand-in for Segoe UI), Source Code Pro
assets/wallpapers/    Aero wallpapers
```

See `LICENSES.md` before you publish.
