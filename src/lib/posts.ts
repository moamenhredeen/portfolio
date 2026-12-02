import { getCollection, type CollectionEntry } from "astro:content";

export interface NumberedPost {
    entry: CollectionEntry<"posts">;
    // Chapter-style number shown beside the title and on section headings.
    number: number;
    href: string;
}

// Posts in publication order, numbered like book chapters: the oldest post
// is 1, so a post keeps its number when newer ones are published. Undated
// posts go last; same-day posts are ordered by title.
export async function getNumberedPosts(): Promise<NumberedPost[]> {
    const posts = await getCollection("posts");
    return posts
        .sort((a, b) =>
            (a.data.date?.getTime() ?? Infinity) - (b.data.date?.getTime() ?? Infinity)
            || a.data.title.localeCompare(b.data.title))
        .map((entry, i) => ({ entry, number: i + 1, href: `/blog/${entry.id}/` }));
}
