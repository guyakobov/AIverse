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

export const toolPath = (id, category = null) => {
    const parent = category ? categoryPath(category) : '/';
    return (parent === '/' ? '' : parent) + '/tool/' + id;
};

export const toolParentPath = (route, returnTo) => {
    if (route.view === 'tool-details' && route.category) return categoryPath(route.category);
    return returnTo === '/favorites' ? '/favorites' : '/';
};

const home = (category = null) => ({ view: 'home', category });

function parseToolId(value) {
    const id = Number(value);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function parsePage(path) {
    if (path === '/favorites') return { view: 'favorites' };
    if (path === '/submit') return { view: 'submit' };
    const toolMatch = /^\/tool\/(\d+)$/.exec(path);
    if (toolMatch) {
        const id = parseToolId(toolMatch[1]);
        if (id) return { view: 'tool-details', id, category: null };
    }
    const type = path.startsWith('/legal/') && path.slice('/legal/'.length);
    if (type && legalTypes.includes(type)) return { view: 'legal', type };
    const categoryMatch = /^\/category\/([^/]+)(?:\/tool\/(\d+))?$/.exec(path);
    if (categoryMatch) {
        try {
            const slug = decodeURIComponent(categoryMatch[1]);
            if (slug.includes('/') || !slug.trim()) return null;
            const category = categorySlug(slug);
            if (!categoryMatch[2]) return home(category);
            const id = parseToolId(categoryMatch[2]);
            if (id) return { view: 'tool-details', id, category };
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
