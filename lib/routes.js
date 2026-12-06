// URLs are the source of truth for directory navigation, including shared links.
export const legalTypes = ['terms', 'privacy', 'disclaimer', 'accessibility', 'dmca', 'cookies', 'imprint', 'contact', 'editorial', 'disclosure'];

export const categorySlug = (category) => category
    .normalize('NFKC')
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, '-')
    .replace(/^-+|-+$/g, '') || category.trim().toLowerCase();

export const categoryPath = (category) => category === 'All'
    ? '/'
    : '/category/' + encodeURIComponent(categorySlug(category));

const home = (category = null) => ({ view: 'home', category });

function parsePage(path) {
    if (path === '/favorites') return { view: 'favorites' };
    if (path === '/submit') return { view: 'submit' };
    const toolMatch = /^\/tool\/(\d+)$/.exec(path);
    if (toolMatch) {
        const id = Number(toolMatch[1]);
        if (Number.isSafeInteger(id) && id > 0) return { view: 'tool-details', id };
    }
    const type = path.startsWith('/legal/') && path.slice('/legal/'.length);
    if (type && legalTypes.includes(type)) return { view: 'legal', type };
    const categoryMatch = /^\/category\/([^/]+)$/.exec(path);
    if (categoryMatch) {
        try {
            const slug = decodeURIComponent(categoryMatch[1]);
            if (!slug.includes('/')) return home(categorySlug(slug));
        } catch {
            // Malformed user-entered URL: render the directory rather than throw.
        }
    }
    return null;
}

export function readRoute({ pathname, hash = '' }) {
    const path = pathname.replace(/\/+$/, '') || '/';
    // Keep published #tool/... and other old links working; #main-content is just an anchor.
    if (path === '/' && hash.startsWith('#')) {
        const legacy = parsePage('/' + hash.slice(1));
        if (legacy) return legacy;
    }
    return parsePage(path) || home();
}
