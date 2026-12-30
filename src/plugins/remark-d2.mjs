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
 * Diagrams look like a terminal program: square boxes in the grey of the
 * tables, containers as dashed panels with their title on the border,
 * blue connections with square corners, labels in JetBrains Mono. Three
 * classes add meaning: `class: good` (green), `class: bad` (red, dashed)
 * and `class: key` (double border). Use rectangles, and leave colours to
 * the classes; a hard-coded colour does not follow the theme switch.
 */
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { D2 } from "@d2lang/d2";

// D2 theme colour slots: N* neutrals (N1 text, N7 background), B* the
// base hue (B1 strokes, B4-B6 fills), AA*/AB* accents.
// The page's colours (src/styles/global.css): text in the text colour,
// lines in the muted grey, every fill the page colour, so all boxes are
// open outlines.
const fills = (page) => ({
    N4: page, N5: page, N6: page, N7: page,
    B3: page, B4: page, B5: page, B6: page,
    AA4: page, AA5: page, AB4: page, AB5: page,
});

const lightPalette = {
    N1: "#3c3836", N2: "#665c54", N3: "#665c54",
    B1: "#665c54", B2: "#665c54", AA2: "#504945",
    ...fills("#fbf1c7"),
};

const darkPalette = {
    N1: "#ebdbb2", N2: "#a89984", N3: "#a89984",
    B1: "#a89984", B2: "#a89984", AA2: "#d5c4a1",
    ...fills("#282828"),
};

const toD2Map = (palette) =>
    Object.entries(palette).map(([key, value]) => `${key}: "${value}"`).join("; ");

const themeVars =
    `vars: { d2-config: { theme-overrides: { ${toD2Map(lightPalette)} }; ` +
    `dark-theme-overrides: { ${toD2Map(darkPalette)} } } }\n`;

// D2 only takes fixed colours in a diagram. These stand for the page's
// colours; global.css (.d2-diagram) replaces them with the variables.
const colour = { accent: "#0000a1", title: "#0000a2", good: "#0000a3", bad: "#0000a4" };

// House style for every diagram, before the diagram's own source so a
// diagram can still override it: regular-weight labels of one size
// (D2 sets container titles larger and shape labels in bold), thin
// lines, and containers as dashed panels.
const houseStyle = [
    `classes: {
        good: {style: {stroke: "${colour.good}"; font-color: "${colour.good}"}}
        bad: {style: {stroke: "${colour.bad}"; font-color: "${colour.bad}"; stroke-dash: 3}}
        key: {style.double-border: true}
    }`,
    `**: {
        &leaf: false
        label.near: border-top-left
        style.stroke-dash: 3
        style.font-color: "${colour.title}"
    }`,
    `(** -> **)[*].style.stroke: "${colour.accent}"`,
    "**.style.bold: false",
    "**.style.font-size: 16",
    "**.style.stroke-width: 1",
    "(** -> **)[*].style.stroke-width: 1",
    "",
].join("\n");

// D2 needs sfnt fonts (TTF/OTF) as plain number arrays; Fontsource ships
// JetBrains Mono as WOFF, which is the same tables, each zlib-compressed.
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

// The same JetBrains Mono files the page uses (astro.config.mjs), so the
// labels D2 measures are exactly the labels the browser draws.
const font = (file) =>
    Array.from(woffToSfnt(readFileSync(new URL(
        `../../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-${file}.woff`,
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
        fontBold: font("700-normal"),
        fontSemibold: font("700-normal"),
    };
    const result = await d2.compile(themeVars + houseStyle + source, {
        layout: "elk",
        themeID: 0,
        darkThemeID: 100,
        pad: 0,
        noXMLTag: true,
        ...fonts,
    });
    branchGridConnections(result.diagram);
    return d2.render(result.diagram, result.renderOptions);
}

// In a grid D2 draws connections as straight lines at any angle. Draw
// left-to-right ones as `tree` would: one line out of each box, a trunk
// down the gap, a branch to every target. Each source has its own trunk
// and its own place on the target's side, so lines never overlap.
function branchGridConnections({ shapes, connections }) {
    const byId = new Map(shapes.map((shape) => [shape.id, shape]));
    const sloped = connections.filter(({ src, dst, route }) => {
        const [from, to] = [byId.get(src), byId.get(dst)];
        return route.length === 2 && route[0].y !== route[1].y
            && from.pos.x + from.width < to.pos.x;
    });
    // All connections between the columns of a sloped one, so that the
    // level ones among them join the same trunk.
    const sources = new Set(sloped.map(({ src }) => src));
    const drawn = connections.filter(({ src, route }) => sources.has(src) && route.length === 2);
    const top = (id) => byId.get(id).pos.y;
    const trunks = [...sources].sort((a, b) => top(a) - top(b));

    for (const connection of drawn) {
        const [from, to] = [byId.get(connection.src), byId.get(connection.dst)];
        const incoming = drawn.filter(({ dst }) => dst === connection.dst)
            .map(({ src }) => src).sort((a, b) => top(a) - top(b));
        const x1 = from.pos.x + from.width;
        const x2 = to.pos.x;
        const y1 = from.pos.y + from.height / 2;
        const y2 = to.pos.y + to.height * (incoming.indexOf(connection.src) + 1) / (incoming.length + 1);
        const trunk = x1 + (x2 - x1) * (trunks.indexOf(connection.src) + 1) / (trunks.length + 1);
        connection.route = y1 === y2
            ? [{ x: x1, y: y1 }, { x: x2, y: y2 }]
            : [{ x: x1, y: y1 }, { x: trunk, y: y1 }, { x: trunk, y: y2 }, { x: x2, y: y2 }];
        connection.isCurve = false;
    }
}

// D2 embeds the fonts it was given. The page already loads
// JetBrains Mono, so drop the copies and point the labels at the page's face.
// Monospace faces stay.
function usePageFont(svg) {
    const faces = { regular: "", semibold: ";font-weight:700", bold: ";font-weight:700", italic: ";font-style:italic" };
    return svg
        .replace(/@font-face\{font-family:d2-\d+-font-(?:regular|bold|semibold|italic);src:url\([^)]*\)\}/g, "")
        .replace(/font-family:d2-\d+-font-(regular|bold|semibold|italic)/g,
            (_, face) => `font-family:var(--font-mono)${faces[face]}`);
}

// Where two connections cross, D2 cuts a small gap into one of them (a
// mask with a circle per crossing). A figure in a report just draws the
// crossing, so use the plain mask instead.
function drawCrossings(svg) {
    return svg
        .replace(/ mask="url\(#(d2-\d+)-cg\d+\)"/g, ' mask="url(#$1)"')
        .replace(/<mask id="d2-\d+-cg\d+"[\s\S]*?<\/mask>/g, "");
}

// D2 rounds the corners of connections (S around a corner, C where a line
// steps aside); lines in a terminal turn at a right angle.
function squareCorners(svg) {
    const square = (d) => d
        .replace(/S (\S+) (\S+) /g, "L $1 $2 L ")
        .replace(/C (\S+) (\S+) (\S+) (\S+) (\S+) (\S+)/g, (_, ...points) => {
            const [x1, y1, x2, y2, x, y] = points.map(Number);
            const [midX, midY] = [(x1 + x2) / 2, (y1 + y2) / 2];
            return y2 === y
                ? `L ${midX} ${y1} L ${midX} ${y} L ${x} ${y}`
                : `L ${x1} ${midY} L ${x} ${midY} L ${x} ${y}`;
        });
    return svg.replace(/<path d="([^"]*)"([^>]*class="connection)/g,
        (_, d, rest) => `<path d="${square(d)}"${rest}`)
        // The common part of connections that leave from one point.
        .replace(/<g [^>]*class="shared-shaft[\s\S]*?<\/g>/g,
            (group) => group.replace(/ d="([^"]*)"/g, (_, d) => ` d="${square(d)}"`));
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
                svg = setNaturalSize(followThemeToggle(squareCorners(drawCrossings(usePageFont(svg)))));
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
