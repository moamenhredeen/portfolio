// A post's topic is its folder under src/pages/blog, shown by its
// display name in the post header and the social image.
// A folder not listed here is shown capitalised.
const topics: Record<string, { en: string; de: string }> = {
    architecture: { en: "Architecture", de: "Architektur" },
    data: { en: "Data", de: "Daten" },
    frontend: { en: "Frontend", de: "Frontend" },
    java: { en: "Java", de: "Java" },
    typescript: { en: "TypeScript", de: "TypeScript" },
};

// The folder of a post, from its collection id ("typescript/type-equality").
export const topicFolder = (id: string) => id.split("/")[0];

export function topicName(folder: string, lang?: string): string {
    return topics[folder]?.[lang === "de" ? "de" : "en"]
        ?? folder.charAt(0).toUpperCase() + folder.slice(1);
}
