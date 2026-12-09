/**
 * Shiki themes for the report layout.  Few colours, each with one job:
 * keywords in the accent teal, strings in olive, numbers and literals
 * in rust, comments in grey italics; everything else is the text colour.
 * The listing's tinted background comes from global.css (--code-bg).
 */
const theme = (name, type, { fg, bg, keyword, string, literal, comment }) => ({
    name,
    type,
    colors: {
        "editor.background": bg,
        "editor.foreground": fg,
    },
    tokenColors: [
        {
            scope: ["comment", "punctuation.definition.comment"],
            settings: { foreground: comment, fontStyle: "italic" },
        },
        {
            // Word-like keywords only; operators (=, =>, ?) stay plain.
            scope: [
                "keyword.control",
                "keyword.other",
                "keyword.operator.expression",
                "keyword.operator.new",
                "keyword.declaration",
                "storage",
                "storage.type",
                "storage.modifier",
                "variable.language",
            ],
            settings: { foreground: keyword },
        },
        {
            scope: ["string", "string.quoted", "string.template", "markup.inline.raw"],
            settings: { foreground: string },
        },
        {
            scope: ["constant.numeric", "constant.language", "constant.character.escape"],
            settings: { foreground: literal },
        },
        {
            scope: ["markup.inserted"],
            settings: { foreground: string },
        },
        {
            scope: ["markup.deleted"],
            settings: { foreground: literal },
        },
    ],
});

export const reportLight = theme("report-light", "light", {
    fg: "#1d2125",
    bg: "#f6f7f8",
    keyword: "#0e5e6f",
    string: "#5a6b1f",
    literal: "#9a4a12",
    comment: "#6b737c",
});

export const reportDark = theme("report-dark", "dark", {
    fg: "#dde2e6",
    bg: "#1f2428",
    keyword: "#6cc0d0",
    string: "#a9bc6e",
    literal: "#e39a63",
    comment: "#8e98a2",
});
