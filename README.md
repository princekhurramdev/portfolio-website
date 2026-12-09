# Solutions Showcase

A case-study showcase site in plain HTML, CSS and JavaScript: no framework and no build step.

## Run it locally

```powershell
python -m http.server 5500 --directory showcase-site
```

Then open http://localhost:5500. (You can also double-click `index.html`; most things work from the file too.)

## Where to edit

| What | File |
| --- | --- |
| Site name, your name, header links (e.g. "Book a call"), footer text | `js/site-config.js` |
| Home page sections, categories, and every case study | `js/data.js` |
| Screenshots and images | `images/` (point to them in `data.js` as `images/your-file.png`) |
| Colours, fonts, layout | `style.css` (theme colours are at the top) |

### Add a real case study
1. Open `js/data.js` and copy the **Example Case Study (Template)** entry.
2. Give it a new unique `id` (lowercase-with-dashes). It becomes the page address `#/case/<id>`.
3. Set `tags` to one or more category slugs (for example `['n8n', 'ai-agents']`).
4. Replace the `content` blocks. All block types are listed in the comment at the top of `CASE_STUDIES`.

Placeholder entries use `content: placeholderContent('...')`. Replace that with your own block list.

### Add a category
Add an entry to `CATEGORIES` with a `group` that matches one of the `GROUPS`. For a logo, set `logo` to a
[Simple Icons](https://simpleicons.org) slug, or `logoFile` to an image in `images/`. If the logo can't load,
the `icon` emoji is shown instead.

## Deploy
It's a static site: upload the `showcase-site` folder to Vercel, Netlify, Cloudflare Pages or GitHub Pages as is.
