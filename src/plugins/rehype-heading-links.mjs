/**
 * Make each heading a link to itself, as in Crafting Interpreters:
 *
 *   <h2 id="debounce"><a class="heading-link" href="#debounce">Debounce</a></h2>
 *
 * The § that appears in the left margin on hover is drawn by CSS
 * (`.heading-link::before`). Needs heading ids, so it runs after
 * `rehypeHeadingIds` in the plugin list. The footnote list's label
 * heading, and headings that already contain a link (links can't nest),
 * are left alone.
 */
const HEADINGS = new Set(["h2", "h3", "h4", "h5", "h6"]);

const containsLink = (node) =>
    node.children?.some((child) =>
        (child.type === "element" && child.tagName === "a") || containsLink(child)) ?? false;

export default function rehypeHeadingLinks() {
    return (tree) => {
        const visit = (node) => {
            if (node?.type === "element" && HEADINGS.has(node.tagName)) {
                const id = node.properties?.id;
                if (typeof id === "string" && id !== "footnote-label" && !containsLink(node)) {
                    node.children = [
                        {
                            type: "element",
                            tagName: "a",
                            properties: { className: ["heading-link"], href: `#${id}` },
                            children: node.children,
                        },
                    ];
                }
                return;
            }

            if (Array.isArray(node?.children)) {
                node.children.forEach(visit);
            }
        };

        visit(tree);
    };
}
