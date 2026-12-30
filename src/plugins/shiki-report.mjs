/**
 * Shiki themes from the terminal palette of global.css.  Few colours,
 * each with one job, as in Gruvbox: keywords red, strings green, numbers
 * and literals purple, comments in grey italics; everything else is the text colour.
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
            settings: { foreground: keyword },
        },
    ],
});

export const reportLight = theme("report-light", "light", {
    fg: "#3c3836",
    bg: "#f2e5bc",
    keyword: "#9d0006",
    string: "#6c670c",
    literal: "#8f3f71",
    comment: "#665c54",
});

export const reportDark = theme("report-dark", "dark", {
    fg: "#ebdbb2",
    bg: "#1d2021",
    keyword: "#fb4934",
    string: "#b8bb26",
    literal: "#d3869b",
    comment: "#a89984",
});
