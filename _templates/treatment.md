---
# Starter for a film treatment. Copy to _treatments/<slug>.md (the slug becomes
# the URL: /treatments/<slug>/) and fill it in. The layout, crumb, share image
# and footer note come from `defaults:` in _config.yml. Fill every section
# from the source document. An Overview row left "" is omitted from the page.
# Text fields accept Markdown (*italics*).

title: "Title — Film treatment — Dane-Michael Wesolko"  # <title> and share text, under ~60 characters
heading: "Title"              # shown on the page, the index and "Next treatment"
order: 12                     # position on /treatments/ and in the "Next treatment" chain
genre: "Genre"                # short label on the index row, e.g. "Financial thriller"
description: "One-sentence logline for the index row and search results (under ~160 characters)."

logline: "The full logline, shown large on the page."

overview:
  format: "Feature film, about 110 minutes"
  genre: "Spiritual drama with romance and magical realism"
  tone: "One or two sentences."
  spirit: "*Film One* and *Film Two*"   # "In the spirit of"

characters_note: "Optional line above the cast, e.g. Characters are fictionalized."
characters:
  - name: "Name"
    note: "Age · role"                  # shown under the name; give every character one
    text: "Who they are, in a few sentences."

world:                                # optional: "The world" section before Story; omit if the source has none
  - title: "Part of the world"
    text: |
      Paragraphs on the setting, history or rules of the story.

acts:
  - title: "Act One: Title"
    text: |
      First paragraph.

      Second paragraph. Leave a blank line between paragraphs.
  - title: "Act Two: Title"
    text: |
      …
  - title: "Act Three: Title"
    text: |
      …

themes:
  - title: "Theme name"                # every theme has a short title, sentence case
    text: "One or two sentences."

visual: |
  Paragraphs on the look and the sound.
---
