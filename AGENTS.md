# Research Paper Finder development instructions

## Project goals and course requirements

- Maintain an English-language, single-page research tool for PED 379 — Web Programming, Midterm 2, at SDU University.
- Support a real Crossref search with a topic, optional year bounds, result count, and sorting. Preserve the Home, Search, Saved Papers, and About sections and the three-step How It Works block.
- Keep live search, all result states, DOI links, citation copying, bookmarks, recent searches, pagination, and in-memory filtering functional through the normal UI.
- Keep `index.html`, `styles.css`, and `app.js` in the project root. Retain the student names, student IDs, course, section, and assignment comments near the top of each file.
- Preserve placeholders until the team supplies real student details, the Canva design, and GitHub links. Give mandatory course requirements priority if an optional behavior conflicts with them.

## Technology

- Use semantic HTML5, CSS3, vanilla JavaScript ES6+, Fetch API, async/await, LocalStorage, and the public Crossref REST API. Keep the site deployable on GitHub Pages as plain static files.
- Keep all CSS in `styles.css` and all JavaScript in `app.js`. SVG icons and static assets may live in `assets/`.
- Avoid React, Vue, Angular, Bootstrap, Tailwind, jQuery, TypeScript, application libraries, package dependencies, backends, databases, private API keys, and paid services.

## HTML, CSS, and JavaScript

- Use semantic sections, a logical heading order, and explicit form labels associated with the input IDs. Use native buttons, links, fields, and select controls.
- Give meaningful images alternative text and treat decorative icons appropriately. Keep visible keyboard focus, accessible names for icon buttons, an announced menu state, and live updates for search and citation status.
- Use CSS variables, a light canvas, navy `#0F172A`, blue `#2563EB`, and background `#F8FAFC`. Use grid or flex layouts, readable type, and subtle motion with a `prefers-reduced-motion` fallback.
- Attach listeners using `addEventListener`. Use `const` and `let`, small readable functions, and comments where they explain a decision. Keep the code approachable for students who will explain and modify it.
- Validate on a `submit` listener with `event.preventDefault()` and a `novalidate` form. Require a trimmed topic of at least three characters, optional integer years from 1900 to the current year, ordered date bounds, and an integer result count from 1 to 20. Show and clear field-level errors with `aria-invalid` and `aria-describedby`.

## API and rendering

- Call `https://api.crossref.org/works` with `URLSearchParams`. Keep the selected `query`, `rows`, publication date bounds, `sort`, `order`, and pagination `offset` aligned with the submitted search.
- Parse successful JSON through `message.items`. Check `response.ok`, throw on HTTP errors, and use `try/catch/finally` to report failures and restore controls. Prevent duplicate requests while a search is running.
- Keep the welcome, loading, results, empty, and error views distinct. Preserve a retry path and restore working controls after a failure.
- Create dynamic elements with `document.createElement()`, insert metadata with `textContent`, and append nodes. Account for absent authors, years, titles, and venue metadata, and check the available Crossref publication date fields.
- Keep paging on the executed search options, append unique records, and stop paging at exhaustion. Filter already loaded papers without new network calls.
- Retain at most five successful searches and deduplicate saved papers by DOI. Handle inaccessible or invalid LocalStorage data. Offer manual citation copying if the Clipboard API fails.

## Safety and data handling

- Treat Crossref metadata and LocalStorage as untrusted. Avoid placing their content in `innerHTML`, executable strings, or inline event handlers.
- Construct DOI links from validated DOI metadata using the HTTPS DOI resolver. Links opening another tab must use `rel="noopener noreferrer"`. Describe publication access only when the metadata supports the claim.
- Keep secrets, local settings, and private data out of tracked files.

## Responsive design and testing

- Check 1440, 1024, 768, 390, and 320 px widths. At 768 px and below, keep a working mobile menu, a stacked search layout, readable text, and touch-friendly controls. Check that wrapped titles and metadata create no horizontal scrolling.
- Serve via localhost and verify the real Crossref request, loading and success, empty and error states, retry, and pagination. Also check invalid form inputs, navigation, filter behavior, clipboard success and fallback, saved papers, and search-history persistence after refresh.
- Check syntax with `node --check app.js` when available and inspect the browser for uncaught errors. Record checks performed, controlled fault responses, and limitations accurately.
- Refresh the desktop, mobile, and four API state references in `assets/images/` after relevant visual changes.

## Documentation and AI-assisted development

- Keep the English README current and the defense guide accessible to students with short Russian explanations. Identify screenshots as references from the implemented site and add the genuine Canva link only after the team creates it.
- Describe actual AI assistance, verified test results, and real team contributions. Leave contribution placeholders until work is complete. Preserve meaningful incremental commits from the people who performed the work.
