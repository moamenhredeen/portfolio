/**
 * Social preview images, one per post: /og/<post id>.png, 1200×630.
 * Set like the post's title block: the heavy rule, the topic in the
 * accent, the title in Plex Sans, the description in Plex Serif, the
 * site name and date at the foot.  Drawn with satori (layout to SVG)
 * and resvg (SVG to PNG) at build time; Layout.astro links the image
 * in its Open Graph and Twitter tags.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { APIRoute, GetStaticPaths } from "astro";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { getNumberedPosts } from "../../lib/posts";
import { topicFolder, topicName } from "../../lib/topics";
import { formatDate } from "../../lib/dates";

// satori reads TTF, OTF and WOFF (not WOFF2); Fontsource ships WOFF.
const font = (pkg: string, file: string) =>
    readFileSync(resolve("node_modules", pkg, "files", `${file}.woff`));
const fonts = [
    { name: "Plex Sans", weight: 600 as const, style: "normal" as const, data: font("@fontsource/ibm-plex-sans", "ibm-plex-sans-latin-600-normal") },
    { name: "Plex Sans", weight: 400 as const, style: "normal" as const, data: font("@fontsource/ibm-plex-sans", "ibm-plex-sans-latin-400-normal") },
    { name: "Plex Serif", weight: 400 as const, style: "normal" as const, data: font("@fontsource/ibm-plex-serif", "ibm-plex-serif-latin-400-normal") },
];

// The light palette of src/styles/global.css.
const ink = "#1d2125";
const muted = "#5f6670";
const rule = "#d9dde1";
const accent = "#0e5e6f";

export const getStaticPaths = (async () =>
    (await getNumberedPosts()).map(({ entry }) => ({
        params: { slug: entry.id },
        props: { entry },
    }))) satisfies GetStaticPaths;

type Node = { type: string; props: { style?: Record<string, unknown>; children?: unknown } };
const el = (type: string, style: Record<string, unknown>, children?: unknown): Node =>
    ({ type, props: { style, children } });

export const GET: APIRoute = async ({ props }) => {
    const { title, description, date, lang } = props.entry.data as {
        title: string; description: string; date?: Date; lang?: string;
    };
    const topic = topicName(topicFolder(props.entry.id), lang);

    const svg = await satori(
        // The page, then the text block at an explicit size inside its
        // margins (satori does not subtract padding from a 100% width).
        el("div", {
            display: "flex", width: 1200, height: 630,
            background: "#ffffff", color: ink, fontFamily: "Plex Sans",
        }, el("div", {
            display: "flex", flexDirection: "column",
            width: 1040, height: 510, margin: "64px 80px 56px",
        }, [
            el("div", { height: 10, background: ink }),
            el("div", { marginTop: 36, color: accent, fontSize: 28, fontWeight: 600 }, topic),
            el("div", {
                marginTop: 14, fontSize: 68, fontWeight: 600, lineHeight: 1.1,
                letterSpacing: "-0.02em", lineClamp: 3,
            }, title),
            el("div", {
                marginTop: 24, color: muted, fontFamily: "Plex Serif", fontSize: 30,
                lineHeight: 1.45, lineClamp: 2,
            }, description),
            el("div", {
                display: "flex", justifyContent: "space-between", marginTop: "auto",
                paddingTop: 22, borderTop: `2px solid ${rule}`, fontSize: 26,
            }, [
                el("div", { fontWeight: 600 }, "Moamen Hredeen"),
                el("div", { color: muted }, date ? formatDate(date, lang) : ""),
            ]),
        ])) as unknown as Parameters<typeof satori>[0],
        { width: 1200, height: 630, fonts },
    );

    const png = new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
    return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
