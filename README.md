# System Design Visualizer V2

An interactive, animated course that teaches **system design** by letting you watch it work. Forty short lessons walk through the ideas behind real systems (load balancing, caching, sharding, queues, rate limiting and more). Each lesson is a step-by-step animated diagram with live metrics that change as the design changes.

It is a plain **HTML + CSS + JavaScript** project. There is no backend, no build step and no dependencies to install.

![Learn view](docs/screenshot-learn.png)

<details>
<summary>Dark mode</summary>

![Dark mode](docs/screenshot-dark.png)

</details>

---

## Features

- **40 lessons in 9 chapters**: Foundations, Scaling, Data & Storage, Communication, Reliability, Architecture, Security, Shipping and Whole Systems.
- **Animated isometric diagrams** for every step, with traffic flowing between components, plus Replay, Pause and full-screen controls.
- **Live metric chips** (latency, errors, load and so on) that update on each step.
- **Step card** with a plain explanation, a "Key idea" or "Watch out" callout, a "What changed" list and a "You'll learn" checklist.
- **Practice**: multiple-choice quizzes with scoring and answer review.
- **Design Lab**: drag components onto a canvas, connect them, use templates, and save or load your own designs.
- **Cheatsheets**: quick-reference pages for the main topics.
- **Search** (`Ctrl + K`), **light / dark mode**, and an **English / Roman Urdu** interface switch.
- **Progress tracking** saved in your browser, with a **Restart course** button that resets it.
- **Keyboard shortcuts**: `←` / `→` change step, `R` replays, `Space` pauses.
- **Responsive layout** with a slide-out course menu on phones.

---

## Getting started

### Requirements

Any modern browser (Chrome, Edge or Firefox). Nothing needs to be installed.

### Option 1: open the file (simplest)

1. Download or clone this repository.
2. Open **`index.html`** in your browser (double-click it).

```bash
git clone https://github.com/<your-username>/<repo-name>.git
cd <repo-name>
# then open index.html in your browser
```

### Option 2: run a local web server (optional)

Some people prefer to serve the files over `http://localhost`. Python is enough:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

### Using it

1. Pick a lesson in the left sidebar (it starts at *How a Request Travels*).
2. Press **Next** (or `→`) to move through the steps and watch the diagram and metrics change.
3. Finish the last step of a lesson to mark it complete. The progress bar in the sidebar updates.
4. Try **Practice**, **Design Lab** and **Cheatsheets** from the top bar.
5. Use **Restart course** under the progress bar to clear progress and begin again.

> Progress, theme and language are stored in your browser's `localStorage`, so they stay on your own device.

---

## Project structure

```
index.html                 Page structure; loads all scripts in the right order
style.css                  Layout and visuals for the Learn view (light + dark)
app.js                     Main app: navigation, rendering, progress, search, keyboard
stage.js                   Isometric diagram renderer and traffic animation
metrics.js                 Metric chip definitions (label, icon, format, good/warn/bad)
icons.js                   Line-icon set (SVG paths)
restart.js                 "Restart course" button and confirmation box
interface.js               English / Roman Urdu language switching
animation-controls.js      Animation speed control

lessons/
  catalog.js               The syllabus: 9 chapters, 40 lessons
  kit.js                   Helpers for writing lessons (defineLesson, scene, box, ln, ...)
  01-foundations.js        Lesson content, one file per chapter
  02-scaling.js ...
  09-whole-systems.js

practice.js / .css         Practice quizzes
design-lab.js / .css       Design Lab editor
cheatsheets.js / .css      Cheatsheets
components.js, engine.js,
special-components.js      Flat SVG components shared by Design Lab and other tabs

fonts/                     JetBrains Mono (SIL Open Font License)
docs/                      Screenshots used in this README
```

---

## How it works

- **Lessons are plain data.** Each lesson is declared with `defineLesson(id, { summary, minutes, level, metrics, goals, steps })`. A step holds its text, callout, "what changed" list, metric values and a **scene**.
- **A scene is also data**: entities (servers, databases, users...), the links between them, and the traffic flows to animate. `stage.js` turns a scene into an animated isometric SVG. Later steps extend earlier scenes, so a diagram builds up one idea at a time.
- **`app.js`** reads the URL hash (for example `#/load-balancing/4` means lesson *load-balancing*, step 4), draws the sidebar, step card, metrics and timeline, and saves progress.
- **State** lives in `localStorage` under keys beginning `sd-v2-` (completed lessons, visited steps, theme, language, animation speed, saved designs and quiz scores).
- Scripts are plain classic scripts that share one global scope. The order they are loaded in `index.html` matters.

### Adding a new lesson

1. Add `['my-lesson-id', 'My Lesson Title']` to a chapter in `lessons/catalog.js`.
2. In the matching chapter file under `lessons/`, call `defineLesson('my-lesson-id', { ... })` (see `lessons/kit.js` for the step format and the existing lessons for examples).
3. Reload the page. The lesson appears in the sidebar, search and progress count.

---

## Notes

- The numbers shown in lessons (latency, request rates and so on) are **illustrative examples**, not real measurements.
- Tested in Chrome. The layout adapts to laptop, tablet and phone screen widths.

---

## Credits

- Course structure inspired by **Designed to Scale** by Dilum Sanjaya: <https://designed-to-scale.vercel.app/>. This is an independent learning project. The code and lesson text were written independently, and it is not an official copy of that site.
- Font: [JetBrains Mono](https://www.jetbrains.com/lp/mono/) under the SIL Open Font License (see `fonts/JetBrainsMono-OFL.txt`).

**Developed by Maha Munir**: [LinkedIn](https://www.linkedin.com/in/mahamunir022)
