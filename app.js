/*
Student Names: [Student 1], [Student 2], [Student 3]
Student IDs: [ID 1], [ID 2], [ID 3]
Course: PED 379 — Web Programming
Section: [Section number]
Assignment: Midterm 2 Project
*/

"use strict";

const API_URL = "https://api.crossref.org/works";
const SAVED_KEY = "researchFinder.savedPapers";
const HISTORY_KEY = "researchFinder.recentSearches";
const PROFILE_KEY = "researchFinder.profile.";
const SESSION_KEY = "researchFinder.activeProfile";
const MIN_YEAR = 1900;
const CURRENT_YEAR = new Date().getFullYear();

const form = document.getElementById("search-form");
const fields = {
    topic: document.getElementById("topic"),
    fromYear: document.getElementById("from-year"),
    toYear: document.getElementById("to-year"),
    rows: document.getElementById("rows"),
    sort: document.getElementById("sort")
};
const searchButton = form.querySelector('button[type="submit"]');
const resetButton = document.getElementById("reset-filters");
const formStatus = document.getElementById("form-status");
const recentList = document.getElementById("recent-list");
const clearHistoryButton = document.getElementById("clear-history");

const resultsStatus = document.getElementById("results-status");
const resultsTopic = document.getElementById("results-topic");
const resultsContent = document.getElementById("results-content");
const initialTemplate = document.getElementById("initial-state");
const filterInput = document.getElementById("filter-results");
const filterWrap = document.getElementById("filter-wrap");
const loadMoreButton = document.getElementById("load-more");
const paginationStatus = document.getElementById("pagination-status");

const savedList = document.getElementById("saved-list");
const savedCount = document.getElementById("saved-count");
const toast = document.getElementById("toast");
const citationDialog = document.getElementById("citation-dialog");
const citationText = document.getElementById("citation-text");

const menuToggle = document.getElementById("menu-toggle");
const siteNav = document.getElementById("site-nav");

const profileButton = document.getElementById("profile-button");
const profileDialog = document.getElementById("profile-dialog");
const profileForm = document.getElementById("profile-form");
const profileName = document.getElementById("profile-name");
const profileError = document.getElementById("profile-error");
const profileSignOut = document.getElementById("profile-sign-out");

let activeProfile = readActiveProfile();
let savedPapers = loadSavedPapers();
let recentSearches = loadRecentSearches();
let activeSearch = null;
let papers = [];
let nextOffset = 0;
let hasMore = false;
let isLoading = false;
let toastTimer;

function element(tagName, className = "", content = "") {
    const node = document.createElement(tagName);
    node.className = className;
    node.textContent = content;
    return node;
}

function icon(name) {
    const namespace = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(namespace, "svg");
    const use = document.createElementNS(namespace, "use");

    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    use.setAttribute("href", "#icon-" + name);
    svg.append(use);
    return svg;
}

function actionButton(label, style, iconName) {
    const button = element("button", "button " + style);
    button.type = "button";
    if (iconName) button.append(icon(iconName));
    button.append(document.createTextNode(label));
    return button;
}

function normalizeTopic(value) {
    return value.trim().replace(/\s+/g, " ");
}

function isValidYear(value) {
    const year = Number(value);
    return Number.isInteger(year) && year >= MIN_YEAR && year <= CURRENT_YEAR;
}

function getFormErrors() {
    const errors = {};
    const topic = normalizeTopic(fields.topic.value);
    const fromYear = fields.fromYear.value;
    const toYear = fields.toYear.value;
    const rows = Number(fields.rows.value);

    if (!topic) {
        errors.topic = "Please enter a research topic.";
    } else if (Array.from(topic).length < 3) {
        errors.topic = "Your topic must contain at least 3 characters.";
    }

    if (fields.fromYear.validity.badInput || (fromYear && !isValidYear(fromYear))) {
        errors.fromYear = "Please enter a valid year.";
    }
    if (fields.toYear.validity.badInput || (toYear && !isValidYear(toYear))) {
        errors.toYear = "Please enter a valid year.";
    } else if (fromYear && toYear && !errors.fromYear && Number(toYear) < Number(fromYear)) {
        errors.toYear = "End year cannot be earlier than start year.";
    }

    if (fields.rows.validity.badInput || !Number.isInteger(rows) || rows < 1 || rows > 20) {
        errors.rows = "Number of results must be a whole number between 1 and 20.";
    }
    if (!["score", "published"].includes(fields.sort.value)) {
        errors.sort = "Please choose a sort order.";
    }

    return errors;
}

function showFieldError(field, message) {
    const error = document.getElementById(field.id + "-error");
    field.setAttribute("aria-invalid", "true");
    error.textContent = message;
    error.hidden = false;
}

function clearFieldError(field) {
    const error = document.getElementById(field.id + "-error");
    field.removeAttribute("aria-invalid");
    error.textContent = "";
    error.hidden = true;
}

function setFormStatus(message) {
    formStatus.textContent = message;
    formStatus.classList.toggle("is-success", Boolean(message));
    formStatus.hidden = !message;
}

function validateForm() {
    const errors = getFormErrors();

    for (const [name, field] of Object.entries(fields)) {
        if (errors[name]) {
            showFieldError(field, errors[name]);
        } else {
            clearFieldError(field);
        }
    }

    const invalidField = Object.keys(errors)[0];
    if (invalidField) {
        fields[invalidField].focus();
        return null;
    }

    return {
        topic: normalizeTopic(fields.topic.value),
        fromYear: fields.fromYear.value ? Number(fields.fromYear.value) : null,
        toYear: fields.toYear.value ? Number(fields.toYear.value) : null,
        rows: Number(fields.rows.value),
        sort: fields.sort.value
    };
}

function resetFormFeedback() {
    Object.values(fields).forEach(clearFieldError);
    setFormStatus("");
}

function onFieldEdit(event) {
    if (!isLoading) setFormStatus("");
    const errors = getFormErrors();

    for (const [name, field] of Object.entries(fields)) {
        const yearChanged = event.target === fields.fromYear && field === fields.toYear;
        if ((field === event.target || yearChanged) && field.hasAttribute("aria-invalid")) {
            if (errors[name]) {
                showFieldError(field, errors[name]);
            } else {
                clearFieldError(field);
            }
        }
    }
}

function buildApiUrl(search, offset) {
    const params = new URLSearchParams({
        query: search.topic,
        rows: search.rows,
        sort: search.sort,
        order: "desc",
        offset
    });

    const dates = [];
    if (search.fromYear !== null) dates.push("from-pub-date:" + search.fromYear + "-01-01");
    if (search.toYear !== null) dates.push("until-pub-date:" + search.toYear + "-12-31");
    if (dates.length) params.set("filter", dates.join(","));

    return API_URL + "?" + params.toString();
}

async function fetchPapers(search, offset) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    try {
        const response = await fetch(buildApiUrl(search, offset), { signal: controller.signal });
        if (!response.ok) throw new Error("Crossref request failed (" + response.status + ").");

        const data = await response.json();
        if (!Array.isArray(data?.message?.items)) {
            throw new Error("Crossref returned an unexpected response.");
        }
        return data.message;
    } finally {
        clearTimeout(timeout);
    }
}

function firstText(values) {
    if (!Array.isArray(values)) return "";
    return values.find(value => typeof value === "string" && value.trim())?.trim() ?? "";
}

function getPublicationYear(item) {
    const dateFields = [item.published, item["published-print"], item["published-online"], item.issued];
    for (const date of dateFields) {
        const year = date?.["date-parts"]?.[0]?.[0];
        if (Number.isInteger(year) && year > 0) return year;
    }
    return null;
}

function getAuthorNames(authors) {
    if (!Array.isArray(authors)) return [];
    return authors.map(author => {
        if (!author) return "";
        const personalName = [author.given, author.family].filter(value => typeof value === "string").join(" ");
        return (typeof author.name === "string" && author.name.trim() ? author.name : personalName).trim();
    }).filter(Boolean);
}

function normalizePaper(rawItem) {
    const item = rawItem ?? {};
    const doi = typeof item.DOI === "string" ? item.DOI.trim() : "";
    return {
        title: firstText(item.title),
        authors: getAuthorNames(item.author),
        year: getPublicationYear(item),
        journal: firstText(item["container-title"]),
        type: typeof item.type === "string" ? item.type.trim() : "",
        doi,
        citations: Number.isInteger(item["is-referenced-by-count"]) ? item["is-referenced-by-count"] : null
    };
}

function doiUrl(doi) {
    if (!doi || !/^10\.\d{4,}\/\S+$/i.test(doi)) return "";
    return "https://doi.org/" + doi.split("/").map(encodeURIComponent).join("/");
}

function paperKey(paper) {
    if (paper.doi) return paper.doi.toLowerCase();
    return JSON.stringify([paper.title, paper.authors, paper.year, paper.journal]);
}

function mergePapers(existing, incoming) {
    const combined = [...existing];
    const seen = new Set(existing.map(paperKey));

    for (const paper of incoming) {
        const key = paperKey(paper);
        if (seen.has(key)) continue;

        combined.push(paper);
        seen.add(key);
    }
    return combined;
}

function showInitialState() {
    resultsContent.replaceChildren(initialTemplate.content.cloneNode(true));
    resultsStatus.textContent = "";
    setResultsTopic("");
    filterWrap.hidden = true;
    loadMoreButton.hidden = true;
}

function statePanel(iconName, title, description, heading = "h4") {
    const panel = element("div", "state-panel");
    const symbol = element("div", "state-icon");
    symbol.append(icon(iconName));
    panel.append(symbol, element(heading, "", title), element("p", "", description));
    return panel;
}

function showLoadingState() {
    const panel = element("div", "state-panel loading-panel");
    const spinner = element("span", "spinner");
    spinner.setAttribute("aria-hidden", "true");
    panel.append(spinner, element("h4", "", "Searching academic papers..."));

    const skeletons = element("div", "skeleton-list");
    skeletons.setAttribute("aria-hidden", "true");

    for (let index = 0; index < 2; index += 1) {
        const skeleton = element("div", "skeleton-card");
        skeleton.append(
            element("div", "skeleton-line skeleton-line-short"),
            element("div", "skeleton-line"),
            element("div", "skeleton-line skeleton-line-medium")
        );
        skeletons.append(skeleton);
    }

    resultsContent.replaceChildren(panel, skeletons);
    resultsStatus.textContent = "Searching academic papers...";
}

function showEmptyState() {
    resultsStatus.textContent = "0 papers found";
    resultsContent.replaceChildren(statePanel(
        "inbox",
        "No papers found.",
        "Try a different topic or expand your year range."
    ));
}

function showErrorState(retry) {
    const panel = statePanel(
        "alert",
        "Something went wrong.",
        "We couldn't retrieve research papers. Please try again."
    );
    panel.classList.add("is-error");

    const retryButton = actionButton("Try Again", "button-secondary");
    retryButton.addEventListener("click", retry);
    panel.append(retryButton);

    resultsStatus.textContent = "Search could not be completed.";
    resultsContent.replaceChildren(panel);
}

function setLoadingState(loading) {
    isLoading = loading;
    searchButton.disabled = loading;
    resetButton.disabled = loading;
    loadMoreButton.disabled = loading;
    profileButton.disabled = loading;
    resultsContent.setAttribute("aria-busy", String(loading));
}

function setResultsTopic(topic) {
    resultsTopic.textContent = topic;
    resultsTopic.hidden = !topic;
}

function updatePagination(message, pageOffset, itemCount) {
    // The offset counts raw API items, including those already present in the list.
    nextOffset = pageOffset + itemCount;
    const total = message["total-results"];
    hasMore = itemCount > 0 && (Number.isInteger(total) ? nextOffset < total : itemCount === activeSearch.rows);
    loadMoreButton.hidden = !hasMore;
}

async function searchPapers(search) {
    if (isLoading) return;

    activeSearch = search;
    papers = [];
    nextOffset = 0;
    hasMore = false;
    filterInput.value = "";
    filterWrap.hidden = true;
    loadMoreButton.hidden = true;
    paginationStatus.replaceChildren();
    paginationStatus.classList.remove("is-error");

    setResultsTopic(search.topic);
    setFormStatus("Search request accepted. Finding academic papers...");
    setLoadingState(true);
    showLoadingState();

    try {
        const message = await fetchPapers(search, 0);
        papers = mergePapers([], message.items.map(normalizePaper));
        updatePagination(message, 0, message.items.length);
        rememberSearch(search);

        if (papers.length) {
            filterWrap.hidden = false;
            renderPapers();
        } else {
            showEmptyState();
        }
    } catch {
        showErrorState(() => searchPapers(search));
    } finally {
        setFormStatus("");
        setLoadingState(false);
    }
}

async function loadMorePapers() {
    if (isLoading || !hasMore || !activeSearch) return;

    const pageOffset = nextOffset;
    setLoadingState(true);
    paginationStatus.classList.remove("is-error");
    paginationStatus.textContent = "Loading more academic papers...";

    try {
        const message = await fetchPapers(activeSearch, pageOffset);
        const previousCount = papers.length;
        papers = mergePapers(papers, message.items.map(normalizePaper));
        updatePagination(message, pageOffset, message.items.length);
        renderPapers(previousCount);

        if (!hasMore) {
            paginationStatus.textContent = "You’ve reached the end of these results.";
        } else if (papers.length === previousCount) {
            paginationStatus.textContent = "This page contained papers you’ve already loaded.";
        } else {
            paginationStatus.textContent = "";
        }
    } catch {
        const retryButton = actionButton("Try Again", "button-secondary");
        retryButton.addEventListener("click", loadMorePapers);
        paginationStatus.classList.add("is-error");
        paginationStatus.replaceChildren(
            element("span", "", "We couldn't load more papers. Please try again."),
            retryButton
        );
    } finally {
        setLoadingState(false);
    }
}

function displayedTitle(paper) {
    return paper.title || "Untitled publication";
}

function displayedAuthors(paper) {
    return paper.authors.join(", ") || "Author not specified";
}

function displayedJournal(paper) {
    return paper.journal || "Journal not specified";
}

function displayedType(type) {
    const words = type.replace(/-/g, " ");
    return words.charAt(0).toUpperCase() + words.slice(1);
}

function updateBookmark(button, paper, inSavedSection) {
    const selected = savedPapers.some(savedPaper => paperKey(savedPaper) === paperKey(paper));
    button.classList.toggle("is-saved", selected);
    button.setAttribute("aria-pressed", String(selected));
    const verb = selected ? "Remove saved paper" : "Save paper";
    button.setAttribute("aria-label", verb + ": " + displayedTitle(paper));
    button.title = inSavedSection ? "Remove saved paper" : verb;
}

function createPaperCard(paper, inSavedSection = false) {
    const card = element("article", "paper-card");
    const meta = element("div", "paper-meta");
    if (paper.type) meta.append(element("span", "badge badge-blue paper-type", displayedType(paper.type)));
    meta.append(element("span", "badge paper-year", paper.year ? String(paper.year) : "Publication year unknown"));

    if (paper.citations !== null) {
        const label = paper.citations === 1 ? " citation" : " citations";
        meta.append(element("span", "badge paper-citations", paper.citations.toLocaleString("en") + label));
    }

    const doi = element("p", "paper-doi", paper.doi ? "DOI: " : "DOI not specified");
    const url = doiUrl(paper.doi);
    const actions = element("div", "paper-actions");

    if (url) {
        const doiLink = element("a", "", paper.doi);
        doiLink.href = url;
        doiLink.target = "_blank";
        doiLink.rel = "noopener noreferrer";
        doi.append(doiLink);

        const view = element("a", "button button-secondary", "View Paper");
        view.href = url;
        view.target = "_blank";
        view.rel = "noopener noreferrer";
        view.append(icon("arrow-up-right"));
        actions.append(view);
    } else if (paper.doi) {
        doi.append(document.createTextNode(paper.doi));
    }

    const citationButton = actionButton("Copy Citation", "button-text", "copy");
    citationButton.addEventListener("click", () => copyCitation(paper));

    const bookmark = element("button", "icon-button paper-save");
    bookmark.type = "button";
    bookmark.dataset.paperKey = paperKey(paper);
    bookmark.append(icon("bookmark"));
    updateBookmark(bookmark, paper, inSavedSection);
    bookmark.addEventListener("click", () => {
        if (savedPapers.some(savedPaper => paperKey(savedPaper) === paperKey(paper))) {
            removeSavedPaper(paper);
        } else {
            savePaper(paper);
        }
    });

    actions.append(citationButton, bookmark);
    card.append(
        meta,
        element(inSavedSection ? "h3" : "h4", "paper-title", displayedTitle(paper)),
        element("p", "paper-authors", displayedAuthors(paper)),
        element("p", "paper-journal", displayedJournal(paper)),
        doi,
        actions
    );
    return card;
}

function filterPapers(paperList = papers) {
    const query = filterInput.value.trim().toLowerCase();
    if (!query) return paperList;

    return paperList.filter(paper => {
        const searchable = [
            displayedTitle(paper), displayedAuthors(paper), displayedJournal(paper),
            paper.year, displayedType(paper.type), paper.doi
        ].join(" ");
        return searchable.toLowerCase().includes(query);
    });
}

function renderPapers(appendFrom = 0) {
    const visiblePapers = filterPapers();
    const count = visiblePapers.length;
    const noun = count === 1 ? "paper" : "papers";
    const filtered = Boolean(filterInput.value.trim());
    resultsStatus.textContent = filtered
        ? count + " of " + papers.length + " loaded papers match"
        : count + " " + noun + " found";

    if (!count) {
        resultsContent.replaceChildren(statePanel(
            "filter",
            "No loaded papers match.",
            "Change or clear your filter to see more results."
        ));
        return;
    }

    // Preserve the current cards when a new API page adds papers.
    const existingList = appendFrom && resultsContent.querySelector(".paper-list");
    if (existingList) {
        filterPapers(papers.slice(appendFrom)).forEach(paper => existingList.append(createPaperCard(paper)));
        return;
    }

    const list = element("div", "paper-list");
    visiblePapers.forEach(paper => list.append(createPaperCard(paper)));
    resultsContent.replaceChildren(list);
}

function readStoredItems(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function writeStoredItems(key, items) {
    try {
        localStorage.setItem(key, JSON.stringify(items));
        return true;
    } catch {
        return false;
    }
}

function profileItemKey(key) {
    // Keep the original keys for guest data created before profiles were added.
    return activeProfile ? key + ".profile." + activeProfile.toLowerCase() : key;
}

function loadSavedPapers() {
    return mergePapers([], readStoredItems(profileItemKey(SAVED_KEY)).filter(isStoredPaper));
}

function loadRecentSearches() {
    return readStoredItems(profileItemKey(HISTORY_KEY)).filter(isStoredSearch).slice(0, 5);
}

function isValidProfileName(name) {
    return typeof name === "string" && name.length >= 2 && name.length <= 32;
}

function profileRecordKey(name) {
    return PROFILE_KEY + name.toLowerCase();
}

function readActiveProfile() {
    try {
        const name = sessionStorage.getItem(SESSION_KEY);
        return isValidProfileName(name) && localStorage.getItem(profileRecordKey(name)) === name ? name : "";
    } catch {
        return "";
    }
}

function renderProfileControls() {
    document.getElementById("profile-button-label").textContent = activeProfile || "Profiles";
    profileButton.setAttribute("aria-label", activeProfile ? "Local profile: " + activeProfile : "Local profiles");
    profileForm.hidden = Boolean(activeProfile);
    document.getElementById("profile-current").hidden = !activeProfile;
    document.getElementById("profile-current-name").textContent = activeProfile;
}

function selectProfile(name) {
    try {
        if (name) {
            sessionStorage.setItem(SESSION_KEY, name);
        } else {
            sessionStorage.removeItem(SESSION_KEY);
        }
    } catch {
        // The selected profile remains usable in memory if session storage is blocked.
    }
    activeProfile = name;
    savedPapers = loadSavedPapers();
    recentSearches = loadRecentSearches();
    renderSavedPapers();
    renderRecentSearches();
    if (!filterWrap.hidden) renderPapers();
    renderProfileControls();
    profileDialog.close();
    showToast(name ? "Signed in as " + name + "." : "Signed out. Using guest mode.");
}

function setProfileError(message) {
    profileError.textContent = message;
    if (message) {
        profileName.setAttribute("aria-invalid", "true");
        profileName.focus();
    } else {
        profileName.removeAttribute("aria-invalid");
    }
}

function submitProfile(event) {
    event.preventDefault();
    const name = normalizeTopic(profileName.value);
    if (!isValidProfileName(name)) {
        setProfileError("Enter a profile name between 2 and 32 characters.");
        return;
    }

    const creating = event.submitter?.id === "profile-register";
    const key = profileRecordKey(name);
    let existingName;
    try {
        existingName = localStorage.getItem(key);
        if (creating && existingName !== null) {
            setProfileError("That profile already exists. Sign in or choose another name.");
            return;
        }
        if (!creating && (!isValidProfileName(existingName) || profileRecordKey(existingName) !== key)) {
            setProfileError("Profile not found in this browser. Check the name or create a profile.");
            return;
        }
        if (creating) localStorage.setItem(key, name);
    } catch {
        setProfileError("Profile storage is unavailable in this browser.");
        return;
    }
    selectProfile(creating ? name : existingName);
}

function isStoredPaper(paper) {
    return paper && typeof paper.title === "string"
        && Array.isArray(paper.authors) && paper.authors.every(author => typeof author === "string")
        && (paper.year === null || Number.isInteger(paper.year))
        && typeof paper.journal === "string"
        && typeof paper.type === "string"
        && typeof paper.doi === "string"
        && (paper.citations === null || Number.isInteger(paper.citations));
}

function isStoredSearch(search) {
    return search && typeof search.topic === "string" && Array.from(normalizeTopic(search.topic)).length >= 3
        && (search.fromYear === null || (Number.isInteger(search.fromYear) && isValidYear(search.fromYear)))
        && (search.toYear === null || (Number.isInteger(search.toYear) && isValidYear(search.toYear)))
        && !(search.fromYear && search.toYear && search.toYear < search.fromYear)
        && Number.isInteger(search.rows) && search.rows >= 1 && search.rows <= 20
        && ["score", "published"].includes(search.sort);
}

function renderSavedPapers() {
    savedCount.textContent = String(savedPapers.length);
    if (!savedPapers.length) {
        savedList.replaceChildren(statePanel(
            "bookmark",
            "No saved papers yet.",
            "Use the bookmark on a search result to save it here.",
            "h3"
        ));
        return;
    }

    const list = element("div", "paper-list");
    savedPapers.forEach(paper => list.append(createPaperCard(paper, true)));
    savedList.replaceChildren(list);
}

function refreshBookmarkButtons(paper) {
    const key = paperKey(paper);
    for (const button of resultsContent.querySelectorAll(".paper-save")) {
        if (button.dataset.paperKey === key) updateBookmark(button, paper, false);
    }
}

function savePaper(paper) {
    savedPapers = mergePapers(savedPapers, [paper]);
    const stored = writeStoredItems(profileItemKey(SAVED_KEY), savedPapers);
    renderSavedPapers();
    refreshBookmarkButtons(paper);
    showToast(stored ? "Paper saved!" : "Paper saved for this visit. Browser storage is unavailable.");
}

function removeSavedPaper(paper) {
    const activeBookmark = savedList.contains(document.activeElement);
    const key = paperKey(paper);
    const removedIndex = savedPapers.findIndex(savedPaper => paperKey(savedPaper) === key);
    savedPapers = savedPapers.filter(savedPaper => paperKey(savedPaper) !== key);

    const stored = writeStoredItems(profileItemKey(SAVED_KEY), savedPapers);
    renderSavedPapers();
    refreshBookmarkButtons(paper);

    if (activeBookmark) {
        const remaining = savedList.querySelectorAll(".paper-save");
        if (remaining.length) {
            remaining[Math.min(removedIndex, remaining.length - 1)].focus();
        } else {
            savedList.tabIndex = -1;
            savedList.focus();
        }
    }

    showToast(stored ? "Paper removed." : "Paper removed for this visit. Browser storage is unavailable.");
}

function formatCitation(paper) {
    const parts = [
        displayedAuthors(paper),
        "(" + (paper.year ?? "n.d.") + ")",
        displayedTitle(paper),
        paper.journal
    ].filter(Boolean).map(part => /[.?!]$/.test(part) ? part : part + ".");
    const url = doiUrl(paper.doi);
    if (url) parts.push(url);
    return parts.join(" ");
}

async function copyCitation(paper) {
    const citation = formatCitation(paper);

    try {
        await navigator.clipboard.writeText(citation);
        showToast("Citation copied!");
    } catch {
        citationText.value = citation;
        if (!citationDialog.open) citationDialog.showModal();
        citationText.focus();
        citationText.select();
    }
}

function showToast(message) {
    clearTimeout(toastTimer);
    toast.hidden = false;
    toast.textContent = message;
    toastTimer = setTimeout(() => {
        toast.textContent = "";
        toast.hidden = true;
    }, 3500);
}

function searchKey(search) {
    return JSON.stringify([
        normalizeTopic(search.topic).toLowerCase(), search.fromYear, search.toYear, search.rows, search.sort
    ]);
}

function rememberSearch(search) {
    const key = searchKey(search);
    recentSearches = [search, ...recentSearches.filter(previous => searchKey(previous) !== key)].slice(0, 5);
    writeStoredItems(profileItemKey(HISTORY_KEY), recentSearches);
    renderRecentSearches();
}

function restoreSearch(search) {
    resetFormFeedback();
    fields.topic.value = search.topic;
    fields.fromYear.value = search.fromYear ?? "";
    fields.toYear.value = search.toYear ?? "";
    fields.rows.value = search.rows;
    fields.sort.value = search.sort;
    fields.topic.focus();
}

function renderRecentSearches() {
    recentList.replaceChildren();
    clearHistoryButton.hidden = !recentSearches.length;

    for (const search of recentSearches) {
        const item = element("li");
        const button = element("button", "recent-button");
        button.type = "button";
        button.title = "Restore search: " + search.topic;
        button.append(icon("clock"), element("span", "", search.topic));
        button.addEventListener("click", () => restoreSearch(search));
        item.append(button);
        recentList.append(item);
    }
}

function clearHistory() {
    recentSearches = [];
    const stored = writeStoredItems(profileItemKey(HISTORY_KEY), recentSearches);
    renderRecentSearches();
    fields.topic.focus();
    showToast(stored ? "Search history cleared." : "History cleared for this visit. Browser storage is unavailable.");
}

function setMenu(open) {
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    siteNav.classList.toggle("is-open", open);
}

function updateActiveLink() {
    const current = location.hash || "#home";

    for (const link of siteNav.querySelectorAll("a")) {
        const active = link.getAttribute("href") === current;
        link.classList.toggle("is-active", active);
        if (active) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    }
}

form.addEventListener("submit", event => {
    event.preventDefault();
    if (isLoading) return;

    const search = validateForm();
    if (search) searchPapers(search);
});

form.addEventListener("input", onFieldEdit);
form.addEventListener("change", onFieldEdit);
form.addEventListener("reset", resetFormFeedback);
resetButton.addEventListener("click", event => {
    event.preventDefault();
    form.reset();
    fields.topic.focus();
});

resultsContent.addEventListener("click", event => {
    const example = event.target.closest("[data-topic]");
    if (!example) return;

    fields.topic.value = example.dataset.topic;
    clearFieldError(fields.topic);
    fields.topic.focus();
});

filterInput.addEventListener("input", () => renderPapers());
loadMoreButton.addEventListener("click", loadMorePapers);
clearHistoryButton.addEventListener("click", clearHistory);
document.getElementById("citation-close").addEventListener("click", () => citationDialog.close());

profileButton.addEventListener("click", () => {
    profileForm.reset();
    setProfileError("");
    profileDialog.showModal();
    (activeProfile ? profileSignOut : profileName).focus();
});
profileForm.addEventListener("submit", submitProfile);
profileName.addEventListener("input", () => setProfileError(""));
profileSignOut.addEventListener("click", () => selectProfile(""));
document.getElementById("profile-close").addEventListener("click", () => profileDialog.close());

menuToggle.addEventListener("click", () => {
    setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
});
siteNav.addEventListener("click", event => {
    if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuToggle.focus();
    }
});
window.matchMedia("(max-width: 768px)").addEventListener("change", () => setMenu(false));
window.addEventListener("hashchange", updateActiveLink);

fields.fromYear.max = CURRENT_YEAR;
fields.toYear.max = CURRENT_YEAR;
toast.hidden = true;
setMenu(false);
updateActiveLink();
showInitialState();
renderSavedPapers();
renderRecentSearches();
renderProfileControls();
// Get the total number of saved papers.
function getSavedPapersCount() {
    return savedPapers.length;
}