# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: recruiters and HR screeners in Argentina and on remote LatAm/worldwide roles. They usually arrive from Gustavo's LinkedIn profile, the CV PDF, or a job application. They skim quickly and decide whether he moves on to an interview. What they need to find in seconds: the role (Desarrollador de Software), the core stack, current employer and seniority, location and work mode, availability, and a way to contact him or download the CV.

A technical reviewer may look later in the process, but the surface is judged first by a non-technical screener.

## Product Purpose

Personal job-search presence for Gustavo Gonzalez, a software developer, made of three parts that share one set of facts:

- `portfolio/index.html`: the public portfolio page (Spanish, rioplatense voice with "vos").
- `cv/cv-gustavo-gonzalez.html` → `cv/CV-Gustavo-Gonzalez-Desarrollador.pdf`: the ATS-friendly CV.
- `buscador/`: a Python script that finds and scores job offers and drafts cover letters (a personal tool, not a public surface).

Success means more recruiter contacts and interviews for Software Developer / PHP / Backend / Full Stack roles, in Argentina or remote.

## Positioning

What a neighbouring junior/semi-senior candidate with the same stack cannot truthfully claim:

- **Public-sector production experience:** he builds and maintains real systems in production for the Municipalidad de Tres de Febrero, used by several institutional areas (for example Ingresos Públicos: contribuyente accounts for TISH, TSG and Automotor).
- **End to end:** he takes systems from requirements gathering with the user areas through to implementation, not only tickets.
- **Backend and databases first:** PHP (Symfony) with MySQL and PostgreSQL is the core. JavaScript, React and Python support it.
- **AI-assisted development as real practice:** Claude, Claude Code and Gemini are part of his daily workflow for code analysis, problem solving and process optimisation.

## Operating Context

- Recruiters open the page from LinkedIn, from the link in the CV, or from an application, often on a phone.
- The CV must pass ATS filters: one column, plain text, Arial, standard section headings, keywords in the headline. Those rules apply to the CV only, not to the portfolio.
- The CV PDF is regenerated from its HTML with headless Edge (command in `GUIA.md`). The portfolio links to a copy at `portfolio/CV-Gustavo-Gonzalez-Desarrollador.pdf`, which has to be updated whenever the CV changes.
- Target roles: Desarrollador de Software, Desarrollador PHP, Desarrollador Backend, Desarrollador Full Stack. Senior/lead roles are out of scope (see `buscador/config.json`).

## Capabilities and Constraints

- The portfolio is a single static HTML file with inline CSS and JS, Google Fonts, a light/dark theme toggle and a mobile menu. No build step or framework.
- Language: Spanish. English level is basic, so the site is not offered in English.
- Facts shared by the CV, the portfolio and LinkedIn must stay consistent across all three: role, employer, dates (Oct 2023 – present), stack, education, certificate.
- Hosting and deploy target: undecided.
- GitHub username: exists but not yet in the files. The contact button still points to `https://github.com/`.

## Brand Commitments

- Name as written: Gustavo Gonzalez. Title: Desarrollador de Software.
- LinkedIn: https://www.linkedin.com/in/gustavo-gonzalez-002886234/ (the guide suggests a custom URL; if it changes, update the CV and portfolio).
- The LinkedIn "Acerca de" text in `GUIA.md` is his own wording and is kept as written.
- Voice: direct, first person, rioplatense ("Contactame", "Escribime").

## Evidence on Hand

Real and usable:

- Current job: Desarrollador de Software at Municipalidad de Tres de Febrero, Oct 2023 – present, with the four responsibilities listed in the CV.
- Education: Tecnicatura Universitaria en Programación at UTN.BA (enrolled, classes start March 2027); Programador Front-End at Nucba (2022–2023).
- Certificate: Iniciación al Desarrollo con IA, MoureDev and BIG school, Oct 2026, 4 hours.
- A public GitHub account with at least one repository (username still to be added).
- Screenshots of the municipality systems can be provided, with no sensitive data (no taxpayer names, accounts or amounts).

Not available; do not fabricate:

- Personal React and Symfony/Python projects: the two "Personal · En desarrollo" cards in the portfolio are placeholders, and no such projects are confirmed. Do not invent project names, demos, links, features or results.
- Metrics (systems built, tickets resolved, time saved), testimonials, references and client logos.
- English above basic level.

## Product Principles

1. **Recruiter-first scanning:** role, stack, employer, availability and contact must be readable at a glance, without scrolling or decoding.
2. **Real proof over placeholders:** show only work that exists. An honest "coming soon" is better than an invented project.
3. **One source of truth:** the CV, the portfolio and LinkedIn tell the same story with the same facts and dates.
4. **Lead with the differentiators:** public-sector production systems, end-to-end ownership, backend/database depth and AI-assisted practice come before generic skills.
5. **Protect sensitive data:** nothing from the municipality that identifies taxpayers or internal data appears anywhere.
