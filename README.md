# Akash Mishra — Portfolio

A responsive, single-page portfolio for presenting Akash Mishra's machine learning experience, projects, skills, and contact information. The site is built with plain HTML, CSS, and JavaScript; it does not require a package manager or build step.

## Features

- Dark and light themes, with the selected theme saved in browser storage and system preference used by default.
- Responsive navigation, section indicator dots, and a scroll progress bar.
- Animated hero background, reveal effects, and impact metric counters.
- Interactive terminal with commands such as `help`, `metrics`, `stack`, and `experience`.
- Career timeline, project lifecycle indicators, and project case-study dialogs.
- Filterable skill categories and animated proficiency bars.
- Certification/specialization carousel.
- Copy-to-clipboard contact actions and a contact form that opens the visitor's email application.
- Downloadable resume PDF.

## Project files

```text
.
├── index.html               # Page markup and content
├── styles.css               # Layout, responsive styles, themes, and animations
├── script.js                # Interactions and dynamic behavior
└── Akash_Mishra_Resume.pdf  # Resume downloaded from the hero section
```

## Run locally

No installation is required. From the project directory, start a local static server:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000> in a browser. Serving over HTTP is recommended so the resume download and browser APIs work consistently.

## Customization

- Update biography, experience, projects, and credentials in `index.html`.
- Edit layout, colors, theme variables, and responsive breakpoints in `styles.css`.
- Update command behavior, animations, and interactive content in `script.js`.
- Replace `Akash_Mishra_Resume.pdf` with the latest resume while keeping the same filename, or update the resume link in `index.html`.
- The contact form uses a `mailto:` link; it does not send messages through a server.
- Update certification carousel entries with verified certificate names and links when available.

## External resources

Google Fonts are loaded from Google Fonts (Inter, JetBrains Mono, and Space Grotesk). An internet connection is needed to load these fonts; system fallback fonts are provided.
