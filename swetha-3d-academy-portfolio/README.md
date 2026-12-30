# Swetha | 3D Developer Academy Portfolio

A light, minimal, interactive **3D Developer Academy Portfolio Website** for **Deshanur Swetha**, a Java Full Stack Developer, built with **HTML, CSS, JavaScript, React, and Three.js**.

## Concept & Rooms

The portfolio is designed as a peaceful, sunlit modern developer training institute featuring a soft pastel architectural palette (warm ivory, pale sage green, dusty lavender, muted peach, soft butter yellow, and misty blue):

1. **Institute Entrance** — Modern sunlit building with reflection pools, birchwood louvers, the title **Swetha | Java Full Stack Developer**, welcome message, and an **Open Door** button.
2. **Main Lobby** — Sunlit central atrium featuring a reception desk, seating, indoor plants, and four clickable, clearly labeled room doors.
3. **Skills Room** — Seven interactive wall-mounted boards: **Java**, **Object-Oriented Programming**, **SQL**, **HTML**, **CSS**, **JavaScript**, and **React**.
4. **Project Lab** — Modern workstation studio with three interactive monitors and project cards:
   - Employee Management System
   - Online Student Information System
   - Developer Portfolio Website
5. **About Me Room** — Reading lounge showcasing **Deshanur Swetha** (`Java Full Stack Developer`, `B.E. Computer Science`, `ABC Institute of Technology`, Class of `2026`), a short professional intro, and a downloadable **PDF Resume** (`public/Deshanur_Swetha_Resume.pdf`).
6. **Contact Room** — Airy conservatory with Email (`swetha.dev@example.com`), LinkedIn (`linkedin.com/in/swetha`), GitHub (`github.com/swetha`), one-click email copy, and a validated contact form with `mailto:` launch support.

## Controls

- **WASD / Arrow Keys** — Walk around the current room
- **Mouse Drag** — Look around
- **Scroll Wheel** — Gently zoom in or out
- **Click** — Open room doors, focus skill boards, inspect project workstations, or greet the guide
- **Navigation Bar & Return to Lobby** — Instant smooth transitions between all rooms

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Project Structure

```text
├── public/
│   └── Deshanur_Swetha_Resume.pdf
├── src/
│   ├── components/
│   │   ├── AboutPanel.jsx
│   │   ├── ContactPanel.jsx
│   │   ├── EntranceOverlay.jsx
│   │   ├── LobbyGuideCard.jsx
│   │   ├── ProjectsPanel.jsx
│   │   ├── SkillsPanel.jsx
│   │   └── TopNav.jsx
│   ├── data/
│   │   └── portfolioData.js
│   ├── three/
│   │   ├── academyBuilder.js
│   │   ├── AcademyEngine.js
│   │   └── textures.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Customization

Update personal details, skills, projects, or contact links inside `src/data/portfolioData.js`, and replace `public/Deshanur_Swetha_Resume.pdf` with your latest resume at any time.
