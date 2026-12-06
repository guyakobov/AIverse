import test from 'node:test';
import assert from 'node:assert/strict';
import { categoryPath, categorySlug, readRoute, toolParentPath, toolPath } from '../lib/routes.js';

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
        ['tool/39', { view: 'tool-details', id: 39, category: null }],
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

test('tools opened under any category keep the parent directory in the URL', () => {
    assert.equal(toolPath(38, 'MCP'), '/category/mcp/tool/38');
    assert.equal(toolPath(39, 'Web Design'), '/category/web-design/tool/39');
    for (const category of ['MCP', 'AI Courses', 'Web Design', 'עיצוב אתרים']) {
        const nested = toolPath(38, category);
        assert.deepEqual(routeAt(nested), { view: 'tool-details', id: 38, category: categorySlug(category) });
        assert.equal(toolParentPath(routeAt(nested)), categoryPath(category));
        assert.equal(toolParentPath(routeAt(nested), '/favorites'), categoryPath(category));
    }
    assert.deepEqual(routeAt('/category/mcp/tool/38/?utm_source=share#main-content'), { view: 'tool-details', id: 38, category: 'mcp' });
});

test('unfiltered, favorite, and legacy links remain usable without category context', () => {
    assert.equal(toolPath(38), '/tool/38');
    assert.equal(toolPath(38, 'All'), '/tool/38');
    assert.equal(toolParentPath(routeAt('/tool/38'), '/favorites'), '/favorites');
    assert.equal(toolParentPath(routeAt('/tool/38')), '/');
    assert.equal(toolParentPath(routeAt('/#tool/38')), '/');
    for (const invalid of ['/category/mcp/tool/0', '/category/mcp/tool/38bad', '/category/%2F/tool/38', '/category/%E0%A4%A/tool/38']) {
        assert.deepEqual(routeAt(invalid), { view: 'home', category: null });
    }
});
