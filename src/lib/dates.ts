// The one date format of the site: "30 Nov 2026" (in German posts "1 Okt 2026").
// Month names are spelled out by hand because Intl gives "Sept" or
// "Dez." depending on the locale data.
const months = {
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    de: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"],
};

// Post dates are calendar days stored as UTC midnight, so they are read in
// UTC; pass local for real timestamps such as comments.
export function formatDate(date: Date, lang?: string, local = false): string {
    const day = local ? date.getDate() : date.getUTCDate();
    const month = local ? date.getMonth() : date.getUTCMonth();
    const year = local ? date.getFullYear() : date.getUTCFullYear();
    return `${day} ${months[lang === "de" ? "de" : "en"][month]} ${year}`;
}
