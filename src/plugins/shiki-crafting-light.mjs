/**
 * Light Shiki theme using the code colours of craftinginterpreters.com
 * (its `.codehilite` classes: k keyword, n name, s string, e escape,
 * c comment, a annotation, i identifier, t type).
 */
export default {
    name: "crafting-light",
    type: "light",
    colors: {
        "editor.background": "#faf8f5",
        "editor.foreground": "#595959",
    },
    tokenColors: [
        {
            scope: ["comment", "punctuation.definition.comment"],
            settings: { foreground: "#aaa9a7", fontStyle: "italic" },
        },
        {
            scope: ["keyword", "storage", "storage.type", "storage.modifier", "constant.language"],
            settings: { foreground: "#0099e6" },
        },
        {
            scope: ["entity.name.function", "support.function", "meta.function-call", "variable.function"],
            settings: { foreground: "#dd713c" },
        },
        {
            scope: ["string", "punctuation.definition.string"],
            settings: { foreground: "#c38e22" },
        },
        {
            scope: ["constant.character.escape", "string.regexp"],
            settings: { foreground: "#e8ba30" },
        },
        {
            scope: ["meta.decorator", "meta.annotation", "storage.type.annotation", "punctuation.decorator"],
            settings: { foreground: "#9966cc" },
        },
        {
            scope: ["constant.numeric", "variable.other.constant", "support.constant"],
            settings: { foreground: "#1b6e98" },
        },
        {
            scope: ["entity.name.type", "entity.name.class", "support.type", "support.class", "entity.other.inherited-class"],
            settings: { foreground: "#00a4b3" },
        },
        {
            scope: ["markup.inserted"],
            settings: { foreground: "#5a7a2e" },
        },
        {
            scope: ["markup.deleted"],
            settings: { foreground: "#b8441f" },
        },
    ],
};
