// Projects on the Projects page (/work, src/pages/work.astro), one list per
// kind, ordered by status (in the order of `statuses`), then as below.
//
// kind: "use" for software built to be used, "learn" for exercises and
// sandboxes built to learn a language, a book or a technique (listed
// separately, below the others).

export const statuses = {
    active: "Active",     // working on it now
    early: "Early",       // just started, not usable yet
    paused: "Paused",     // on hold, planned to come back to
    done: "Done",         // finished or feature-complete; small fixes only
    archived: "Archived", // no longer developed
} as const;

export type Status = keyof typeof statuses;

export interface Project {
    name: string;
    url: string;
    language: string;
    kind: "use" | "learn";
    status: Status;
    description: string;
}

const github = (repo: string) => `https://github.com/moamenhredeen/${repo}`;

export const projects: Project[] = [
    {
        name: "Zack",
        url: github("zack"),
        status: "paused",
        language: "Rust",
        kind: "use",
        description: "A fast HTTP testing tool and API client, for sending requests and automating checks against REST APIs.",
    },
    {
        name: "OpenCollection",
        url: github("opencollection"),
        status: "paused",
        language: "Rust",
        kind: "use",
        description: "A typed data model and YAML reader and writer for the OpenCollection API-collection format, written for Zack.",
    },
    {
        name: "Glossa",
        url: github("glossa"),
        status: "paused",
        language: "Rust",
        kind: "use",
        description: "An offline desktop dictionary with several Wiktionary editions, built on the kaikki.org data and the iced toolkit.",
    },
    {
        name: "Iqraa",
        url: github("Iqraa"),
        status: "active",
        language: "Rust",
        kind: "use",
        description: "An RSS feed reader.",
    },
    {
        name: "Guad",
        url: github("guad"),
        status: "paused",
        language: "Java",
        kind: "use",
        description: "A task manager based on Getting Things Done (GTD).",
    },
    {
        name: "Keyboard Manager",
        url: github("keyboard-manager"),
        status: "active",
        language: "Rust",
        kind: "use",
        description: "A keyboard remapper and hotkey manager for Windows, configured in Lua and running from the system tray.",
    },
    {
        name: "orgsite",
        url: github("orgsite"),
        status: "active",
        language: "Emacs Lisp",
        kind: "use",
        description: "A dependency-free static site generator in Emacs Lisp that turns a directory of Org files into HTML pages for blogs and portfolios.",
    },
    {
        name: "Memex",
        url: github("memex"),
        status: "early",
        language: "Rust",
        kind: "use",
        description: "Read a textbook and take notes beside it: a desktop app that ties Org-mode notes to the pages of PDF books.",
    },
    {
        name: "jlox",
        url: github("jlox"),
        status: "paused",
        language: "Java",
        kind: "learn",
        description: "The Lox language from Robert Nystrom's Crafting Interpreters, as a tree-walking interpreter.",
    },
    {
        name: "Kata",
        url: github("kata"),
        status: "active",
        language: "Rust",
        kind: "learn",
        description: "Competitive programming solutions: algorithms, data structures and problem solving.",
    },
    {
        name: "Advent of Code",
        url: github("advent-of-code"),
        status: "active",
        language: "Rust",
        kind: "learn",
        description: "Solutions to the Advent of Code puzzles, 2023 and 2026.",
    },
    {
        name: "Pollster",
        url: github("pollster"),
        status: "active",
        language: "Java",
        kind: "learn",
        description: "A polling and voting service in Spring Boot, a sandbox for trying out caching, real-time updates and rate limiting before using them in production.",
    },
];
