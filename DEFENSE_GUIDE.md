# Research Paper Finder defense guide

PED 379 — Web Programming · Midterm 2 · SDU University

## Architecture

The browser loads `index.html`, applies `styles.css`, and runs `app.js`. The HTML supplies the initial interface and form. The JavaScript validates inputs, requests Crossref data, and creates publication cards. The browser retains bookmarks and recent searches through LocalStorage. The static host serves files and the browser contacts Crossref directly.

**Русское пояснение.** HTML задаёт структуру, CSS оформляет её, JavaScript отвечает за поиск и действия пользователя. Данные о публикациях приходят из Crossref, закладки и история хранятся в браузере.

## HTML structure and accessibility

The header contains the brand and navigation. The main content holds the hero and the Search, Saved Papers, and About sections. The footer holds course and project details. A consistent heading hierarchy makes sections discoverable. A label's `for` attribute points to its input's `id`. Publication records are rendered as `article` elements. Form messages are linked to fields for assistive technology, and live regions announce changing statuses.

**Русское пояснение.** Семантические теги описывают назначение областей страницы. Связь `for` и `id` помогает браузеру и скринридеру понять, к какому полю относится подпись.

## CSS Grid, Flexbox, and media queries

Grid controls the relationship between the search sidebar and the results column. Flexbox arranges items within a row or column, such as the navigation and actions on a publication card. The media query for widths up to 768 px stacks the search areas and makes the mobile navigation available. CSS custom properties store recurring colors and other design values. The reduced-motion setting respects the user's browser or operating system preference.

**Русское пояснение.** Grid делит пространство между крупными областями, Flexbox выравнивает элементы внутри них. Media query меняет расположение при уменьшении ширины экрана.

## Submission and client-side validation

The `submit` listener handles clicks and keyboard submission. `event.preventDefault()` stops the browser's normal form submission, which would navigate away and reload the page. `novalidate` lets the script show its own field messages. `getFormErrors()` checks the topic, year bounds, and count. `validateForm()` displays those errors and returns search settings when the form is valid. The submit listener uses those settings to start the request. When a user corrects a field, its error and invalid state update.

**Русское пояснение.** `preventDefault()` отменяет стандартную отправку формы с переходом страницы. Скрипт сначала проверяет данные и только затем отправляет запрос.

## Fetch, async/await, and error handling

`buildApiUrl()` uses `URLSearchParams` to encode the topic and search options. `fetch()` returns a promise for the HTTP response. `await` lets the asynchronous function continue once the response is available while the browser remains interactive. Check `response.ok` before reading the body because an HTTP 404 or 500 can produce a regular response object. `response.json()` is asynchronous too. A thrown error reaches `catch`, where the app shows a recovery path. `finally` restores controls even after a failed request.

**Русское пояснение.** `await` приостанавливает выполнение конкретной асинхронной функции, а интерфейс продолжает работать. `catch` обрабатывает ошибку, `finally` возвращает кнопки в рабочее состояние.

## JSON and DOM manipulation

JSON is a text format used for structured data. After parsing, the application reads the JavaScript array at `data.message.items`. A result may omit fields, so use fallbacks and look for publication dates in multiple supported fields. To add a paper, use `document.createElement()`, assign text with `textContent`, and append child elements. Metadata inserted through `textContent` is displayed as text even if it contains markup characters.

**Русское пояснение.** JSON приходит по сети как текст. После разбора из него можно получить массив статей. DOM — это представление страницы, через которое JavaScript добавляет и обновляет карточки.

## LocalStorage and clipboard

LocalStorage stores string values for the current origin. Use `JSON.stringify()` before writing arrays and `JSON.parse()` when reading them. The application handles storage failures. `paperKey()` normalizes a DOI to lowercase before comparing records. The clipboard feature builds a citation from the available metadata. When the Clipboard API fails, the app offers selectable citation text.

Local profiles use separate storage keys for bookmarks and history. Guest mode keeps the original keys. SessionStorage remembers the selected profile during a reload of the same tab. A profile name serves as a selector for browser data, so there is no password or server-side authentication.

**Русское пояснение.** LocalStorage сохраняет закладки и историю даже после обновления страницы. Для массива используется преобразование в JSON и обратно. DOI служит устойчивым идентификатором статьи.

## Search states

| API state | Trigger and visible behavior |
| --- | --- |
| Loading | A valid request is in progress. The page shows progress and prevents a second submission. |
| Success | Crossref returns papers. The page renders cards and displays the current topic and count. |
| Empty | Crossref returns a successful response with an empty items array. The page suggests changing the topic or widening the year range. |
| Error | The request or response fails. The page shows a retry path. |

The initial welcome state appears before any request and offers example topics. To demonstrate the error state, temporarily block the Crossref request in browser tools, then restore the connection and use Try Again. For a deterministic empty-state demonstration, prepare a controlled browser test with an empty items response and identify it as a test. For the success demonstration, use the live API.

**Русское пояснение.** Loading — запрос идёт, Success — есть статьи, Empty — запрос выполнен, но подходящих статей нет, Error — запрос не удалось завершить. Начальный экран показывается до отправки формы.

## 30 possible questions

| # | Question | Suggested answer |
| --- | --- | --- |
| 1 | What problem does your project solve? | It helps students discover scholarly records, organize a reading list, and prepare citations. |
| 2 | Why can the application run on GitHub Pages? | The host serves static files, the browser sends requests to a public API, and user preferences are kept in browser storage. |
| 3 | What are the three main source files? | `index.html` defines content, `styles.css` defines presentation, and `app.js` defines behavior. |
| 4 | Why use semantic elements? | Elements such as `nav`, `main`, and `article` communicate the purpose of the content to browsers and assistive technologies. |
| 5 | How does a label connect to a control? | Its `for` value matches the input's `id`. Activating the label focuses its control. |
| 6 | Where do Grid and Flexbox help? | Grid organizes the form and results columns. Flexbox aligns groups such as navigation links and card actions. |
| 7 | What does the 768 px breakpoint do? | It stacks the main search areas and switches the desktop navigation to a mobile menu. |
| 8 | How does the mobile menu communicate its state? | Its button uses `aria-expanded` to indicate whether the navigation is expanded. |
| 9 | Why listen for `submit` on the form? | It handles normal form submission from either the submit button or the keyboard. |
| 10 | What does `event.preventDefault()` do? | It stops the browser's default form submission, so JavaScript can validate the inputs and update the current page. |
| 11 | What does `novalidate` do? | It lets the submit handler control validation feedback and field-level messages. |
| 12 | How do you validate the research topic? | Trim outer whitespace, require a value, and check that the trimmed topic has at least three characters. |
| 13 | How do you validate the year range? | Check every supplied year for integer type and bounds, then require the end year to be at least the start year when both are supplied. |
| 14 | Why validate on the client? | It gives users immediate feedback and avoids sending requests for inputs that fail the form rules. |
| 15 | Why use `URLSearchParams`? | It safely encodes query terms with spaces or special characters and provides clear named parameters. |
| 16 | Which parameters change when you switch sorting? | The `sort` parameter changes from `score` to `published`. Both modes use descending order. |
| 17 | What does `await` suspend? | It suspends the current async function until the promise settles. Other browser work can continue. |
| 18 | Why check `response.ok`? | `fetch()` can resolve with a response for HTTP errors. `response.ok` identifies successful HTTP statuses. |
| 19 | What do `catch` and `finally` do? | `catch` handles failures and provides feedback. `finally` restores the request controls after either outcome. |
| 20 | Where are the papers in the JSON? | In the `items` array inside the `message` object. |
| 21 | How do you handle records with missing metadata? | Use readable fallback labels and check available Crossref date fields when extracting the year. |
| 22 | Why use `textContent` for API data? | It inserts content as text. Markup inside a title or author name cannot become executable HTML. |
| 23 | How do you distinguish empty from error? | Empty means a successful response contains zero papers. Error means a request or response failed. |
| 24 | What is a DOI? | A persistent identifier for a digital work. The `doi.org` resolver directs the user to the record associated with it. |
| 25 | How does Load More know where to start? | It keeps the executed search settings and advances the `offset` based on items already received. |
| 26 | What is the difference between search and filtering? | Search requests matches from Crossref. Filtering checks the records already held in the browser. |
| 27 | What prevents duplicate saved papers? | The saved collection compares DOI identifiers. Distinct records can share the same title. |
| 28 | Why serialize before using LocalStorage? | LocalStorage stores strings. JSON preserves array and object structure when writing and reading. |
| 29 | What happens when clipboard access fails? | The user gets selectable citation text for manual copying. |
| 30 | How should you describe AI assistance and student work? | State which tasks used Codex, then identify actual changes, tests, and commits completed by each student. |

**Русское пояснение.** Во время защиты покажите конкретный пример из кода. Для валидации отправьте неверные данные, затем исправьте их. Для хранения добавьте статью в закладки и обновите страницу.

## Small code changes to practice

1. **Change the default result count.** In `index.html`, find the number input with `id="rows"` and change `value="10"` to `value="5"`. Reload the site and verify the form shows 5. Change the control value again and use Reset Filters to see `form.reset()` restore the HTML default.
2. **Adjust search field spacing.** In `styles.css`, locate the rule controlling the form gap. Change the value by a few pixels and check both a desktop width and 390 px. Explain why narrower layouts need sufficient space for labels and errors.
3. **Add a sample topic.** In `index.html`, add `<button type="button" data-topic="Digital Literacy">Digital Literacy</button>` alongside the existing example topics. Verify that selecting it fills the topic field.
4. **Improve an empty-state hint.** In `app.js`, find `showEmptyState()` and its text `Try a different topic or expand your year range.` Change it to `Try a broader topic or expand your year range.` Check it using a controlled empty response.

**Русское пояснение.** Для защиты потренируйтесь менять одно значение за раз и сразу показывать результат в интерфейсе. После репетиции верните значения, требуемые заданием.

## Five-minute presentation for three students

| Time | Speaker | Demonstration |
| --- | --- | --- |
| 0:00–1:25 | Student 1 | Introduce the research problem, audience, and page structure. Show the desktop layout, then switch to a mobile width and open the navigation. Describe one Grid rule, one Flexbox rule, and the breakpoint. |
| 1:25–2:55 | Student 2 | Submit a blank or short topic and show the inline error. Repair it, choose year and count settings, and explain `preventDefault()`. Use a saved result from a practice run to show bookmarks and explain LocalStorage and recent searches. |
| 2:55–4:35 | Student 3 | Run a live query and show the request in the Network panel. Explain the query parameters, loading, JSON parsing, and result rendering. Use Load More and filter the existing results. Open or copy a citation, then show the prepared empty and error references if the API responds normally. |
| 4:35–5:00 | Whole team | Identify the Canva design and GitHub Pages links if completed. Each student names one change or verification they personally performed. |

**Русское пояснение.** Первый студент показывает интерфейс, второй — форму и сохранение, третий — запрос Crossref и карточки. Уложитесь в пять минут, проговорите собственный вклад и подготовьте один пример изменения кода.
