# Daná → Webflow package

Everything here is plain CSS + vanilla JS (no React, no build step) so it can be pasted straight into Webflow's Custom Code.

## Files
- `dana-tokens.css` — all color/type/spacing/radius/shadow variables + the Google Fonts import (Sora + Plus Jakarta Sans).
- `dana-components.css` — class-based versions of every component (`.dana-btn`, `.dana-card`, `.dana-tag`, `.dana-switch`, `.dana-input`, `.dana-steps`, `.dana-capture-tabs`, …), built on top of the tokens.
- `dana-embed.js` — the small amount of interactivity Webflow's own class system can't do alone (switch toggle, capture-tab active state).
- `sample.html` — a full composed screen (progress steps → capture tabs → input → switch → estimate card → CTAs) to see it all together before you rebuild it in the Designer.

## How to install in Webflow
1. **Site Settings → Custom Code → Head Code**: paste the contents of `dana-tokens.css` and `dana-components.css` inside `<style>...</style>` tags (or host both files somewhere public and `<link rel="stylesheet">` them instead — cleaner if you'll update tokens later).
2. **Site Settings → Custom Code → Footer Code**: paste `dana-embed.js` inside `<script>...</script>` tags.
3. In the Designer, build each screen with normal Webflow elements (Div Blocks, Text Blocks, Buttons, native Form inputs) and add the matching `dana-*` class names as **additional classes** on each element — Webflow will pick up the CSS from step 1 automatically since it's sitewide.
4. For anything Webflow's visual panel can already do natively (color, spacing, hover state), feel free to use Webflow's own style panel *instead of* fighting the class — the CSS variables are there so your manual values stay consistent with the system, not to replace the Designer.

## What's NOT included
- The React component source (`components/`, `ui_kits/` at the project root) — those are for prototyping in this tool, not for Webflow. This package is the from-scratch rebuild of the same visual system in plain CSS.
- Any backend/logic for the actual capture→estimate flow — this is presentation only.

## If you update the design system later
Re-export by copying the latest `tokens/*.css` values into `dana-tokens.css`, and re-check `dana-components.css` against `components/*.jsx` for any prop/state changes — this package doesn't stay in sync automatically.
