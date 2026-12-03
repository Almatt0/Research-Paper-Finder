# Research Paper Finder

PED 379 — Web Programming · Midterm 2 Project · SDU University

## Project Overview

Research Paper Finder is a static web application for discovering scholarly publications. Search by topic, limit results by publication year, and use DOI links to open publisher pages. Save useful papers and copy citations while building a reading list.

## Target Audience

University students, graduate students, researchers, and school students working on research projects can use the application to discover papers and organize sources.

## Features

- Create or sign in to a local profile for separate saved papers and recent searches. Guest mode is available.
- Search live Crossref publication records by topic and optional year bounds. Choose relevance or newest-first sorting and 1–20 results per request.
- Read publication titles, authors, years, venues, work types, DOIs, and available citation counts.
- Open DOI links, copy formatted citations, or select citation text manually if clipboard access fails.
- Save or remove papers in the current browser and browse the Saved Papers section.
- Restore the form settings from the five most recent successful searches or clear the history. Submit the restored settings to run the search again.
- Load additional pages without duplicating papers. Filter already loaded articles instantly.
- Validate search topics, publication years, and result limits before submitting a request.
- Display Initial, Loading, Success, Empty, and Error interface states.
- Cancel requests that exceed the 20-second timeout and provide retry controls when requests fail.
- Navigate between Home, Search, Saved Papers, and About on desktop or through the mobile menu.

## Technologies Used

Semantic HTML5, CSS3, vanilla JavaScript ES6+, Fetch API, async/await, the Crossref REST API, the Clipboard API, and browser Web Storage. The production site can be served directly from a static host.

## Local Profiles

Open **Profiles** in the header and choose **Create profile** with a name of 2–32 characters. To reopen a profile, enter the same name and choose **Sign in**. Names are case-insensitive. **Sign out** returns to guest mode and keeps guest bookmarks and history available.

The browser stores profile records, bookmarks, and searches in LocalStorage. SessionStorage keeps the active selection when the tab reloads. A name alone opens a profile, so these profiles organize data on one browser. They provide no password protection or cross-device sync.

## Crossref API Information

The browser sends GET requests to `https://api.crossref.org/works` without an API key. JavaScript uses `URLSearchParams` to encode the search term and options. The app times out a request after 20 seconds so the search controls recover when Crossref takes too long.

| Parameter | Purpose |
| --- | --- |
| `query` | Trimmed research topic |
| `rows` | Requested number of works per page |
| `filter` | Optional `from-pub-date:YYYY-01-01` and `until-pub-date:YYYY-12-31` bounds, combined with a comma when both are supplied |
| `sort` | `score` for relevance or `published` for newest first |
| `order` | Descending order, `desc` |
| `offset` | Index used to request subsequent pages |

Publication data comes from `message.items` in the JSON response. Crossref supplies bibliographic metadata. A DOI leads to the publisher's record, where access to the article depends on the publisher. [Crossref REST API documentation](https://www.crossref.org/documentation/retrieve-metadata/rest-api/)

## Project Structure

```text
research-paper-finder/
├── index.html             # Sections, navigation, and search form
├── styles.css             # Layout, components, and responsive styles
├── app.js                 # Validation, requests, rendering, and browser storage
├── README.md              # Setup, deployment, and project details
├── AGENTS.md              # Development instructions
├── DEFENSE_GUIDE.md       # Technical explanation and presentation practice
├── .gitignore             # Local files and secrets to leave out of Git
└── assets/
    └── images/            # Interface screenshots for the Canva reference
```

## Installation and Setup

Download or clone the completed repository and enter the `research-paper-finder` directory. Use a recent browser, an Internet connection for Crossref queries, and Python 3 if you use the server command below. The project runs directly from its source files.

## How to Run Locally

Run the server from the project directory.

```sh
python3 -m http.server 3000
```

Open the application at [http://localhost:3000/](http://localhost:3000/). On Windows, `py -m http.server 3000` is an alternative when Python is installed through the Windows launcher. Use localhost during development and HTTPS on deployment for browser clipboard support.

## GitHub Pages Deployment

1. Create the team repository and commit the contents of the project directory to its `main` branch. Place `index.html`, `styles.css`, `app.js`, and `assets/` in the repository root.
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, then choose **main** and **/ (root)**. Save the settings.
4. Wait for the deployment to finish. Open the URL displayed in Pages settings and verify that the styles, search, save, and citation controls work there.
5. Replace the footer repository placeholder with the real GitHub link. Update the repository and live application placeholders here, then commit those edits.

If the team uses an existing GitHub Pages repository, choose the branch and publication directory configured for that repository. Keep the page and assets together so their relative paths resolve. [GitHub Pages publishing source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Responsive Design

Desktop pairs a search sidebar with a wider results column. At widths of 768 px and below, the form sits above results and a menu button controls the navigation. Grid and Flexbox adapt the layout across 1440, 1024, 768, 390, and 320 px. Explicit labels, visible keyboard focus, status announcements, and reduced-motion styles support accessible use.

## Form Validation

The form uses `novalidate` and handles `submit` in JavaScript. The topic needs at least three characters after trimming. Each optional year must be an integer between 1900 and the current year, inclusive. When both years are supplied, the end year must be at least as late as the start year. The result count must be an integer from 1 through 20. Errors appear alongside the associated fields, clear as values are corrected, and prevent a request until the form is valid.

## API States

| State | What the interface shows |
| --- | --- |
| Initial | A welcome panel and selectable example topics |
| Loading | A spinner, skeleton cards, and a disabled search button |
| Success | Publication cards, the current topic, and the number of papers shown |
| Empty | A prompt to change the topic or expand the year range |
| Error | A retrieval error message and a retry control |

## Team Members and Roles

Section: 02

| Student | Student ID | Role |
|---|---|---|
| Omirtay Ulzhan | 240116037 | HTML structure, CSS styling, responsive design, and UI components |
| Maken Ulan | 240116072 | JavaScript form validation, navigation, LocalStorage, and saved papers functionality |
| Mynbaev Almat | 240116044 | Crossref API integration, asynchronous requests, search results rendering, error handling, and project documentation |

## Individual Contributions

- **Omirtay Ulzhan** — Responsible for the HTML page structure, CSS styling, responsive layouts, and visual interface design.
- **Maken Ulan** — Responsible for JavaScript form validation, navigation functionality, local profiles, saved papers, and search history.
- **Mynbaev Almat** — Responsible for Crossref API integration, Fetch API, asynchronous JavaScript operations, rendering search results, handling API states, and project documentation.

All team members participated in reviewing, testing, and understanding the project functionality.


## Canva Design

You can view our project design here:

[Research-Paper-Finder — Canva Design](https://canva.link/splpujvxpzjv61a)
## Live Application Link

- **GitHub repository** — https://github.com/Almatt0/Research-Paper-Finder
- **GitHub Pages** — https://almatt0.github.io/Research-Paper-Finder/

## Test Checklist

The following tests were performed manually:

- [x] Search papers by research topic
- [x] Form validation — empty topic
- [x] Save papers
- [x] Remove saved papers
- [x] Loading state
- [x] Error state — network connection unavailable
- [x] Responsive design — mobile screen size

All seven manual test scenarios passed during testing.


## AI Assistance Disclosure

AI tools were used during the development of this project to assist with coding, debugging, documentation, and improving the user interface. All team members are responsible for reviewing, understanding, testing, and explaining the submitted code. The final project was reviewed and tested by the team.
