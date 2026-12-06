import test from 'node:test';
import assert from 'node:assert/strict';
import { categoryPath, categorySlug, readRoute } from '../lib/routes.js';

const routeAt = (path) => readRoute(new URL(path, 'https://www.aiverse.site'));

test('category links cover built-in and newly discovered names', () => {
    const categories = ['Ecosystem', 'Video', 'Image', 'Coding', 'Vibe Coding', 'Audio', 'Writing', 'Open Source', 'AI Courses', 'MCP', 'Web Design'];
    assert.equal(categoryPath('All'), '/');
    assert.equal(categoryPath('MCP'), '/category/mcp');
    assert.equal(categoryPath('Web Design'), '/category/web-design');
    assert.equal(new Set(categories.map(categoryPath)).size, categories.length);
    for (const category of [...categories, 'עיצוב אתרים', '3D & Animation']) {
        assert.deepEqual(routeAt(categoryPath(category)), { view: 'home', category: categorySlug(category) });
    }
});

test('a fresh load restores the category independent of anchors or query text', () => {
    assert.deepEqual(routeAt('/category/mcp/?utm_source=share#main-content'), { view: 'home', category: 'mcp' });
    assert.deepEqual(routeAt('/category/%E0%A4%A'), { view: 'home', category: null });
    assert.deepEqual(routeAt('/#'), { view: 'home', category: null });
});

test('internal destinations use paths and published hash links still work', () => {
    for (const [path, expected] of [
        ['tool/39', { view: 'tool-details', id: 39 }],
        ['favorites', { view: 'favorites' }],
        ['submit', { view: 'submit' }],
        ['legal/privacy', { view: 'legal', type: 'privacy' }]
    ]) {
        assert.deepEqual(routeAt('/' + path), expected);
        assert.deepEqual(routeAt('/#' + path), expected);
    }
    for (const invalid of ['/tool/39junk', '/tool/0', '/tool/9007199254740999', '/legal/unknown', '/#main-content']) {
        assert.deepEqual(routeAt(invalid), { view: 'home', category: null });
    }
});
