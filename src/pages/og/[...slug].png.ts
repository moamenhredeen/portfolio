/**
 * Social preview images, one per post: /og/<post id>.png, 1200×630.
 * Set like the top of a post: the command that opens it, the title in
 * amber, the description, then the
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
const mono = (weight: 400 | 700) => ({
    name: "JetBrains Mono", weight, style: "normal" as const,
    data: font("@fontsource/jetbrains-mono", `jetbrains-mono-latin-${weight}-normal`),
});
const fonts = [mono(400), mono(700)];

// The dark palette of src/styles/global.css.
const page = "#282828";
const text = "#ebdbb2";
const muted = "#a89984";
const rule = "#504945";
const green = "#b8bb26";
const amber = "#fabd2f";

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
    const file = props.entry.id.split("/").at(-1);

    const svg = await satori(
        // The page, then the text block at an explicit size inside its
        // margins (satori does not subtract padding from a 100% width).
        el("div", {
            display: "flex", width: 1200, height: 630,
            background: page, color: text, fontFamily: "JetBrains Mono",
        }, el("div", {
            display: "flex", flexDirection: "column",
            width: 1040, height: 510, margin: "64px 80px 56px",
        }, [
            el("div", { display: "flex", fontSize: 30 }, [
                el("div", { color: green, marginRight: 18 }, "~ $"),
                el("div", {}, `read ${file}`),
            ]),
            el("div", {
                marginTop: 44, color: amber, fontSize: 62, fontWeight: 700, lineHeight: 1.18,
                letterSpacing: "-0.03em", lineClamp: 3,
            }, title),
            el("div", { marginTop: 26, color: muted, fontSize: 28, lineHeight: 1.5, lineClamp: 2 }, description),
            el("div", {
                display: "flex", justifyContent: "space-between", marginTop: "auto",
                paddingTop: 22, borderTop: `2px solid ${rule}`, fontSize: 26,
            }, [
                el("div", {}, "Moamen Hredeen"),
                el("div", { color: muted }, [topic, date && formatDate(date, lang)].filter(Boolean).join(", ")),
            ]),
        ])) as unknown as Parameters<typeof satori>[0],
        { width: 1200, height: 630, fonts },
    );

    const png = new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
    return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
