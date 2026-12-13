# Development notes

How this site is built, previewed and edited. The [README](README.md) is about Dane.

A static site built with [Jekyll](https://jekyllrb.com/) and published by GitHub Pages. GitHub builds it on every push to `main`, so deploying is just pushing. The published output is plain HTML and CSS.

## Local preview

Ruby **3.3.4** (pinned in `.ruby-version`) matches what GitHub Pages builds with. It's managed by [rbenv](https://github.com/rbenv/rbenv), installed from GitHub, with no Homebrew needed (Homebrew no longer supports Intel Macs).

One-time machine setup (already done on this Mac):

```sh
git clone https://github.com/rbenv/rbenv.git ~/.rbenv
git clone https://github.com/rbenv/ruby-build.git ~/.rbenv/plugins/ruby-build
# ~/.zshrc
export PATH="$HOME/.rbenv/bin:$PATH"
eval "$(rbenv init - zsh)"

# Ruby 3.3 needs libyaml, which macOS doesn't ship. Build it once into ~/.rbenv/deps:
#   download yaml-0.2.5.tar.gz from https://pyyaml.org/download/libyaml/
#   ./configure --prefix=$HOME/.rbenv/deps/libyaml && make && make install
RUBY_CONFIGURE_OPTS="--with-libyaml-dir=$HOME/.rbenv/deps/libyaml" rbenv install 3.3.4
```

Keep `~/.rbenv/deps/libyaml`: Ruby links against it.

Project setup (gems install into `vendor/`):

```sh
bundle config set --local path vendor/bundle
bundle install
```

Run the preview server (rebuilds on save; restart it after editing `_config.yml`):

```sh
bundle exec jekyll serve
```

Open http://localhost:4000.

To match a newer GitHub Pages release later, compare https://pages.github.com/versions/ with `bundle exec github-pages versions`, then run `bundle update github-pages`. If it needs a newer Ruby: `git -C ~/.rbenv/plugins/ruby-build pull`, then `rbenv install <version>` and update `.ruby-version`.

## Layout

```
_config.yml              site settings (title, email, LinkedIn, plugins)
_layouts/default.html    page shell: head, color field (top bar + hero), main, footer, site.js
_includes/               head · topbar · hero (+ hero/ asides) · footer · section-head · points · shot · case · posts
_data/                   lists rendered by pages (work, experiments, writing, cv, covers…)
_templates/page.html     starter for a new page (never published)
assets/css/tokens.css    palette, type scale, layout, and the ground / field / band scopes. Change the look here
assets/css/base.css      element defaults, focus, skip link
assets/css/components.css  every shared component
assets/css/pages/        CSS only one page uses
assets/js/               site.js: the mobile menu and the no-widows pass (every page)
assets/img/              images: covers/, graphic/, work/ (JPG masters + the WebP the pages use), og/ share cards
scripts/                 make-og.sh + og-card.html share images, make-webp.py WebP images (not published)
robots.txt, llms.txt, site.webmanifest, favicon.ico   root files for crawlers and browsers
```

## Adding a page

1. Copy `_templates/page.html` to the site root, for example `speaking.html`. It will publish at `/speaking/`.
2. Edit its front matter (title, description, crumb, ground, field, hero). The header links are global: add the page to `_data/nav.yml` if it belongs in them.
3. Make its share image: `scripts/make-og.sh <slug> <theme> "Kicker" "Title with *highlighted* word" "Crumb"` (theme: paper, dark, red, blue or yellow, matching the page) and set `image: /assets/img/og/<slug>.png`.
4. Build the content from the components below. If a page needs something unique, add `assets/css/pages/<name>.css` and list it under `styles:`.
5. Add a line for it under **Pages** in `llms.txt`.

## Treatments

Film treatments live at `/treatments/` (`treatments.html`) and `/treatments/<slug>/`. On purpose, the section isn't in the header nav or `llms.txt`: it's reached by direct link, but it is in the sitemap and open to search engines.

- Each treatment is one file in `_treatments/`, a Jekyll collection set up in `_config.yml`. The layout (`_layouts/treatment.html`), "DW / Treatments" crumb, share image, footer note ("Treatments are unpublished original works. Not for distribution.") and the Home › Treatments › title breadcrumb come from `defaults:`.
- Every treatment has the same six sections: Logline, Overview, Characters, Story (acts), Themes, Visual and sound design. All of it is front matter. `_templates/treatment.md` shows the full shape. Every section is filled from the source document; an Overview row left empty is omitted. An optional `world:` list adds a "The world" section before Story (used by Crosstalk).
- `order` sets the position on the index and the "Next treatment" chain, which wraps from the last treatment to the first.
- To add one, copy `_templates/treatment.md` to `_treatments/<slug>.md` and fill it in.
- Styles: `assets/css/pages/treatments.css`.

## Adding an image

1. Drop the JPG into `assets/img/covers/`, `graphic/` or `work/`.
2. Run `python3 scripts/make-webp.py` (needs `pip install pillow`). It writes `<name>.webp`, plus `<name>-720.webp` for anything wider than 1000px.
3. Reference the `.webp` in the page or `_data/` file, with `width`, `height` and `alt`. Add `loading="lazy" decoding="async"` unless it's in the first screen. Product screenshots (1440×1080) go through `{% include shot.html %}`, which adds the 720w `srcset`.

The JPGs aren't published (`exclude:` in `_config.yml`); they're the masters for both scripts.

## Forms

The contact form posts to Web3Forms (`https://api.web3forms.com/submit`) with the access key from `web3forms_key` in `_config.yml`, and returns visitors to `/thanks/` via the hidden `redirect` field (the free plan only redirects within the same domain, so it must point at the github.io site). The hidden `botcheck` checkbox is a honeypot for spam bots. Copy its hidden fields for any new form. If the service doesn't answer within 15 seconds, `site.js` shows the `[data-form-status]` note with the email address. We moved off FormSubmit in November 2026 because it stopped answering submissions.

## SEO and GEO

Every page gets the following from `_includes/seo.html` and `_includes/schema.html`, driven by front matter:

| Front matter | Effect |
|---|---|
| `title`, `description` | `<title>`, meta description, Open Graph and Twitter tags. Keep titles under ~60 characters and descriptions under ~160 |
| `image`, `image_alt` | Share image (1200×630). Defaults to `site.image` |
| `og_type: profile`, `schema_type: ProfilePage` | Used on the home page so search and AI engines read it as a person's profile |
| `noindex: true` | Keeps a page out of search results |

Site-wide:
- **JSON-LD** — WebSite, Person (identity details live in `_config.yml` under `person:`), WebPage, BreadcrumbList.
- **`/sitemap.xml`** — generated by `jekyll-sitemap`. Add `sitemap: false` to a page's front matter to leave it out.
- **`/robots.txt`** — allows all crawlers, including AI search and training crawlers.
- **`/llms.txt`** — a plain summary of the site for AI tools, built from `_data/`.
- **Icons** — `favicon.ico`, `assets/icons/` (SVG, Apple touch, 192/512), and `site.webmanifest`.
- **Search Console / Bing** — paste verification codes into `verification:` in `_config.yml`.
- **Analytics** — Google Analytics 4 (`ga_id:` in `_config.yml`, `analytics: true` to turn it on). It loads only after a visitor accepts the cookie banner (`_includes/consent.html`, handled in `site.js`), and the banner and "Cookie settings" footer link only exist in production builds, so the local preview sends nothing. The choice is stored in `localStorage` under `consent`. If what Analytics collects changes, update the privacy page.
- **Domain** — the site lives at `danewesolko7.github.io` (`url:` in `_config.yml`). `danewesolko.com` forwards there through GoDaddy. Don't add a `CNAME` file or set a custom domain in GitHub Pages settings: GitHub would redirect back to the domain and create a loop.

Check structured data after changes with https://search.google.com/test/rich-results or https://validator.schema.org.

## Rules

- Colors and sizes come from `tokens.css` variables. No hex values elsewhere, and no inline `style=""` except CSS custom properties carrying data (the timeline's `--from`/`--to`).
- Class names follow `.block`, `.block__part`, `.block--variant`.
- Breakpoints: 600px (two-column card grids) and 1024px (desktop: 12-column grid, desktop type scale, inline nav).
- A component used by two pages belongs in `components.css`. A component used by one page belongs in `pages/`.
- No border radius, no shadows. Rules (1, 2, 4px) and color fields do the structural work.
- Accessibility target is WCAG 2.2 AAA where possible, AA everywhere: text contrast 7:1 (4.5:1 for large text), focus rings 3:1 against their background (`--focus` is set per ground in `tokens.css`), targets at least 44×44px, paragraphs shorter than 80 characters (66ch). The brighter `*-display` colors are only for large display type.
- No widows: headings use `text-wrap: balance`, paragraphs `text-wrap: pretty`, and `site.js` joins the last two words of each block unless the pair would overflow its column. If a widow shows up, fix the layout (size or column) rather than the copy.

## Look

Helvetica Neue (system font, no web font), a 12-column grid, a primary palette and large type. Work is dark, featured projects and AI experiments sit on blue, print is red, book covers are blue, contact is yellow.

| Front matter | Effect |
|---|---|
| `ground: paper \| white \| dark` | Page background and its text, rule and accent colors (`.ground-*` in `tokens.css`) |
| `field: red \| blue \| yellow` | Color field behind the header and hero; buttons inside it recolor themselves |
| `accent: blue` | Blue section numbers, labels and primary buttons (book covers) |
| `hero:` | The page intro, rendered by `_includes/hero.html` (see the comment there for its keys) |

## Components

| Class / include | Use |
|---|---|
| `.wrap`, `.grid12` | 1184px content column with 20/48px margins; 12-column grid on desktop |
| `.section` + `section-head.html` | Numbered section: 2px rule, auto number, label, h2, intro. `--aside` puts a label-only head beside the body. `.section__body` (`--full`) and `.section__sub` place the content |
| `.band` + `.band-ink` / `.ground-*` | Full-width color strip around a section |
| `.label`, `.h2`, `.lead`, `.pull`, `.muted`, `.link` | Type roles |
| `.btn` + `--primary`, `--outline`, `--block`, `--arrow` | Buttons. Group them in `.actions` |
| `points.html` → `.points` (`--2 --4`) | Ruled title + text items in columns; `numbered=true` labels them 01, 02… |
| `.list` (`--2 --lg`) | Ruled `<ul>` |
| `.entries` / `.entry` (`--wide`) | CV jobs and portfolio items on an 11-column grid |
| `.stats` | Key facts `<dl>` in a hero |
| `.figure` | Image + caption |
| `case.html` → `.case` + `.steps` | Featured project: screenshot beside Curious / Dug in / Made it simpler, on blue (Work, AI experiments) |
| `shot.html` | 4:3 screenshot with its 720w version; with no `file`, a dark placeholder showing `placeholder` text |
| `.cards` / `.card` | Dark project cards: screenshot, company, title, summary, link |
| `posts.html` → `.posts` | Dated article list from `_data/writing.yml` (`limit=` for previews) |
| `.tag`, `.more` | Status after a label, set off by a dot; arrow link under a preview |
| `.form`, `.field` (`--half`), `.field__hint` | Forms: bottom-border fields, two columns from 600px |
