/**
 * Render ```d2 code fences to inline SVG at build time.
 *
 * Uses D2.js (@d2lang/d2), the WASM build of D2, so no `d2` binary
 * is needed. A fence written as
 *
 *   ```d2 caption="Roles connected to their permissions"
 *   users -> roles -> permissions
 *   ```
 *
 * becomes <figure class="figure d2-diagram"> with the SVG and a
 * <figcaption>, numbered "Figure N." like captioned images. Without a
 * caption it is a plain <div class="d2-diagram">. A `wide` flag in the
 * fence meta (```d2 wide caption="…") adds the `wide` class, which spans
 * the text column and its right margin.
 *
 * Diagrams are laid out with ELK, set in Iosevka (subset TTFs in
 * ./d2-fonts), and coloured from the site palettes: craftinginterpreters.com in light
 * mode, modus-vivendi in dark mode. Prefer leaving colours to the theme;
 * a hard-coded `style.fill` will not follow the dark mode switch.
 */
import { readFileSync } from "node:fs";
import { D2 } from "@d2lang/d2";

// D2 theme colour slots: N* neutrals (N1 text, N7 background), B* the
// base hue (B1 strokes, B4-B6 fills), AA*/AB* accents.
const lightPalette = {
    N1: "#222222", N2: "#595959", N3: "#717170", N4: "#dad8d6",
    N5: "#dee9ed", N6: "#f5f3f0", N7: "#ffffff",
    B1: "#1481b8", B2: "#1481b8", B3: "#7aa0b8", B4: "#dee9ed",
    B5: "#eef4f7", B6: "#faf8f5",
    AA2: "#9966cc", AA4: "#fcf6e8", AA5: "#f6f8f2",
    AB4: "#e4eef1", AB5: "#eef4f7",
};

const darkPalette = {
    N1: "#ffffff", N2: "#989898", N3: "#c6daff", N4: "#646464",
    N5: "#535353", N6: "#2f2f2f", N7: "#000000",
    B1: "#79a8ff", B2: "#79a8ff", B3: "#646464", B4: "#2f2f2f",
    B5: "#262626", B6: "#1e1e1e",
    AA2: "#b6a0ff", AA4: "#2f0c3f", AA5: "#2f0c3f",
    AB4: "#12154a", AB5: "#042837",
};

const toD2Map = (palette) =>
    Object.entries(palette).map(([key, value]) => `${key}: "${value}"`).join("; ");

const themeVars =
    `vars: { d2-config: { theme-overrides: { ${toD2Map(lightPalette)} }; ` +
    `dark-theme-overrides: { ${toD2Map(darkPalette)} } } }\n`;

// D2.js only accepts fonts as plain number arrays.
const font = (name) =>
    Array.from(readFileSync(new URL(`./d2-fonts/Iosevka-${name}.ttf`, import.meta.url)));

let d2;
let fonts;
let queue = Promise.resolve();

// One D2 worker serves every file, and it mixes up replies to
// overlapping calls, so diagrams are rendered one at a time.
function renderDiagram(source) {
    const job = queue.then(() => renderNow(source));
    queue = job.catch(() => {});
    return job;
}

async function renderNow(source) {
    d2 ??= new D2();
    fonts ??= {
        fontRegular: font("Regular"),
        fontItalic: font("Italic"),
        fontBold: font("Bold"),
        fontSemibold: font("SemiBold"),
    };
    const result = await d2.compile(themeVars + source, {
        layout: "elk",
        themeID: 0,
        darkThemeID: 200,
        pad: 0,
        noXMLTag: true,
        ...fonts,
    });
    return d2.render(result.diagram, result.renderOptions);
}

// D2 scopes its dark palette to `prefers-color-scheme`. Repeat those
// rules for the site's theme toggle, which sets `data-theme` on <html>.
function followThemeToggle(svg) {
    const start = svg.indexOf("@media screen and (prefers-color-scheme:dark)");
    if (start < 0) return svg;
    const open = svg.indexOf("{", start);
    let end = open;
    for (let depth = 0; end < svg.length; end++) {
        if (svg[end] === "{") depth++;
        else if (svg[end] === "}" && --depth === 0) break;
    }
    const rules = svg.slice(open + 1, end);
    const scope = (prefix) =>
        rules.replace(/([^{}]+)\{/g, (_, selectors) =>
            selectors.split(",").map((s) => `${prefix} ${s.trim()}`).join(", ") + "{");
    return (
        svg.slice(0, start) +
        `@media screen and (prefers-color-scheme:dark){${scope(':root:not([data-theme="light"])')}}` +
        scope(':root[data-theme="dark"]') +
        svg.slice(end + 1)
    );
}

// The outer <svg> only has a viewBox; give it the diagram's natural size
// so small diagrams are not stretched to the column width.
function setNaturalSize(svg) {
    return svg.replace(/^<svg([^>]*?) viewBox="0 0 ([\d.]+) ([\d.]+)"/, (_, attrs, width, height) =>
        `<svg${attrs} width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"`);
}

const escapeHtml = (text) =>
    text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export default function remarkD2() {
    return async (tree, file) => {
        const fences = [];
        const visit = (node, parent) => {
            if (node.type === "code" && node.lang === "d2") fences.push({ node, parent });
            node.children?.forEach((child) => visit(child, node));
        };
        visit(tree);

        for (const { node, parent } of fences) {
            let svg;
            try {
                svg = setNaturalSize(followThemeToggle(await renderDiagram(node.value)));
            } catch (error) {
                const line = node.position?.start.line;
                throw new Error(`D2 diagram in ${file.path}:${line} failed: ${error.message ?? error}`);
            }
            const caption = node.meta?.match(/(?:caption|title)="([^"]*)"/)?.[1];
            // Drop quoted values first, so a caption containing "wide" is no flag.
            const wide = /(?:^|\s)wide(?:\s|$)/.test(node.meta?.replace(/"[^"]*"/g, "") ?? "");
            const classes = wide ? "d2-diagram wide" : "d2-diagram";
            const html = caption
                ? `<figure class="figure ${classes}">${svg}<figcaption>${escapeHtml(caption)}</figcaption></figure>`
                : `<div class="${classes}">${svg}</div>`;
            parent.children[parent.children.indexOf(node)] = { type: "html", value: html };
        }
    };
}
