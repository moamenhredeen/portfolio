/**
 * Estimate a post's reading time and store it in the frontmatter as
 * `minutesRead`, for the document facts under the title (Layout.astro).
 *
 * Counts the words of the prose (text and inline code); code listings
 * and diagrams are skimmed rather than read, so they are left out.
 * 220 words a minute is a typical rate for technical text.
 */
const WORDS_PER_MINUTE = 220;

export default function remarkReadingTime() {
    return (tree, file) => {
        let words = 0;
        const visit = (node) => {
            if (node.type === "code" || node.type === "math") return;
            if (node.type === "text" || node.type === "inlineCode") {
                words += node.value.split(/\s+/).filter(Boolean).length;
            }
            node.children?.forEach(visit);
        };
        visit(tree);
        const frontmatter = file.data.astro?.frontmatter;
        if (frontmatter) frontmatter.minutesRead = Math.max(1, Math.round(words / WORDS_PER_MINUTE));
    };
}
