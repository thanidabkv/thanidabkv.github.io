# Thanida's portfolio: style guide

Read this before changing anything on the site. It's here so the look and voice
don't have to be explained again in every chat.

## Who and what
- Thanida Boonkangvan: PR student at Syracuse Newhouse with an architecture minor, from Bangkok.
- The site is for recruiters hiring brand, PR and design interns. They skim, so the work comes first.
- Plain HTML/CSS/JS, served by GitHub Pages. No build step, no framework.

## The look: film, architecture, hand-drawn
- Each section uses a real object as its metaphor. Keep these and build on them:
  - Work is a 35mm film strip (reel.js).
  - Archive is a building, one floor per category, with floor plans (plan.js).
  - About is a magnet board (board.html): the things Thanida loves, taped up.
  - The lanyard name badge (badge.js) hangs on that board.
  - Resume is the old About panel in portfolio.html (#resume): facts, experience, education, skills.
- Colours: paper #EDEFEA, ink #141B18, celadon #3D6A58, glaze #A9C6B6, and film yellow for hand notes on the dark Work page. Don't use beige, purple gradients or glowing "AI" dark mode.
- Fonts:
  - EB Garamond for display.
  - Hanken Grotesk for body.
  - Nanum Pen Script and Architects Daughter for handwritten notes.
- An accent word gets a hand-drawn underline (`--scrib`), not a switch to italic serif.
- Prefer adding a hand-made detail over a generic component, and don't strip personality out.

## Voice
- First person, plain and specific. Use real numbers and names: 300+ libraries, 65× views, Mi Clair, Fragrance Club.
- Never use: "seamless", "intentional / with intention", "elevate", "crafting", "passionate", "journey", "bring ideas to life".
- Never use "I don't just X, it's about Y" or other "not this, but that" lines.
- Short sentences and no em-dash chains. Write how Thanida would say it out loud.

## Never
- No phone number, payment, QR, bank details or student ID on the site.
- Don't commit `drafts/`.
- Use `mv`, not `rm`.
- No loading screens or long intro animations. Transitions stay under about 0.6s and respect prefers-reduced-motion.
- `board.html` holds its own data (window.LOVES), so edit it directly.
