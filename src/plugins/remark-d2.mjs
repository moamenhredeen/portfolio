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
 * <figcaption>, numbered "Figure N:" like captioned images. Without a
 * caption it is a plain <div class="d2-diagram">. A `wide` flag in the
 * fence meta (```d2 wide caption="…") adds the `wide` class, which lets
 * the figure grow past the text column on wide screens.
 *
 * Diagrams are drawn like figures in a report: thin lines in the accent
 * teal, shapes lightly tinted, containers open, labels in the sans
 * (IBM Plex Sans) at a regular weight, crossing lines drawn through. Prefer leaving colours to the theme; a
 * hard-coded `style.fill` will not follow the dark mode switch.
 */
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { D2 } from "@d2lang/d2";

// D2 theme colour slots: N* neutrals (N1 text, N7 background), B* the
// base hue (B1 strokes, B4-B6 fills), AA*/AB* accents.
// The page's colours (src/styles/global.css): text in the text colour,
// lines in the accent, shapes (B6, person icons B3) filled with the
// tint of the abstract box; containers and every other fill slot are
// the page colour, so containers are open outlines.
const fills = (page, tint) => ({
    N4: page, N5: page, N6: page, N7: page,
    B3: tint, B4: page, B5: page, B6: tint,
    AA4: page, AA5: page, AB4: page, AB5: page,
});

const lightPalette = {
    N1: "#1d2125", N2: "#5f6670", N3: "#5f6670",
    B1: "#0e5e6f", B2: "#0e5e6f", AA2: "#3a4047",
    ...fills("#ffffff", "#eef5f6"),
};

const darkPalette = {
    N1: "#dde2e6", N2: "#959ea8", N3: "#959ea8",
    B1: "#6cc0d0", B2: "#6cc0d0", AA2: "#c3c9cf",
    ...fills("#181b1e", "#1b2a2e"),
};

const toD2Map = (palette) =>
    Object.entries(palette).map(([key, value]) => `${key}: "${value}"`).join("; ");

const themeVars =
    `vars: { d2-config: { theme-overrides: { ${toD2Map(lightPalette)} }; ` +
    `dark-theme-overrides: { ${toD2Map(darkPalette)} } } }\n`;

// House style for every diagram, before the diagram's own source so a
// diagram can still override it: regular-weight labels of one size
// (D2 sets container titles larger and shape labels in bold), and thin
// lines.
const houseStyle = [
    "**.style.bold: false",
    "**.style.font-size: 16",
    "**.style.stroke-width: 1",
    "(** -> **)[*].style.stroke-width: 1",
    "",
].join("\n");

// D2 needs sfnt fonts (TTF/OTF) as plain number arrays; Fontsource ships
// IBM Plex Sans as WOFF, which is the same tables, each zlib-compressed.
function woffToSfnt(woff) {
    const count = woff.readUInt16BE(12);
    const tables = [];
    for (let i = 0; i < count; i++) {
        const entry = 44 + 20 * i;
        const offset = woff.readUInt32BE(entry + 4);
        const compressed = woff.readUInt32BE(entry + 8);
        const original = woff.readUInt32BE(entry + 12);
        const raw = woff.subarray(offset, offset + compressed);
        tables.push({
            tag: woff.toString("latin1", entry, entry + 4),
            checksum: woff.readUInt32BE(entry + 16),
            data: compressed < original ? inflateSync(raw) : Buffer.from(raw),
        });
    }
    let power = 1;
    let log = 0;
    while (power * 2 <= count) {
        power *= 2;
        log++;
    }
    const header = Buffer.alloc(12 + 16 * count);
    header.write(woff.toString("latin1", 4, 8), 0, "latin1");
    header.writeUInt16BE(count, 4);
    header.writeUInt16BE(power * 16, 6);
    header.writeUInt16BE(log, 8);
    header.writeUInt16BE(count * 16 - power * 16, 10);
    const parts = [header];
    let position = header.length;
    tables.forEach(({ tag, checksum, data }, i) => {
        const record = 12 + 16 * i;
        header.write(tag, record, "latin1");
        header.writeUInt32BE(checksum, record + 4);
        header.writeUInt32BE(position, record + 8);
        header.writeUInt32BE(data.length, record + 12);
        const padding = (4 - (data.length % 4)) % 4;
        parts.push(data, Buffer.alloc(padding));
        position += data.length + padding;
    });
    return Buffer.concat(parts);
}

// The same IBM Plex Sans files the page uses (astro.config.mjs), so the
// labels D2 measures are exactly the labels the browser draws.
const font = (file) =>
    Array.from(woffToSfnt(readFileSync(new URL(
        `../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-${file}.woff`,
        import.meta.url,
    ))));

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
        fontRegular: font("400-normal"),
        fontItalic: font("400-italic"),
        fontBold: font("600-normal"),
        fontSemibold: font("600-normal"),
    };
    const result = await d2.compile(themeVars + houseStyle + source, {
        layout: "elk",
        themeID: 0,
        darkThemeID: 100,
        pad: 0,
        noXMLTag: true,
        ...fonts,
    });
    return d2.render(result.diagram, result.renderOptions);
}

// D2 embeds the fonts it was given. The page already loads IBM Plex
// Sans, so drop the copies and point the labels at the page's face.
// Monospace faces stay.
function usePageFont(svg) {
    const faces = { regular: "", semibold: ";font-weight:600", bold: ";font-weight:600", italic: ";font-style:italic" };
    return svg
        .replace(/@font-face\{font-family:d2-\d+-font-(?:regular|bold|semibold|italic);src:url\([^)]*\)\}/g, "")
        .replace(/font-family:d2-\d+-font-(regular|bold|semibold|italic)/g,
            (_, face) => `font-family:var(--font-sans)${faces[face]}`);
}

// Where two connections cross, D2 cuts a small gap into one of them (a
// mask with a circle per crossing). A figure in a report just draws the
// crossing, so use the plain mask instead.
function drawCrossings(svg) {
    return svg
        .replace(/ mask="url\(#(d2-\d+)-cg\d+\)"/g, ' mask="url(#$1)"')
        .replace(/<mask id="d2-\d+-cg\d+"[\s\S]*?<\/mask>/g, "");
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
                svg = await renderDiagram(node.value);
                svg = setNaturalSize(followThemeToggle(drawCrossings(usePageFont(svg))));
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
