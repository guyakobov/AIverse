import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Pool } from 'pg';
import listTools from '../api/tools.js';
import submitSuggestion from '../api/submit-suggestion.js';
import { getDatabasePool } from '../lib/db.js';

function response() {
    return {
        headers: {},
        setHeader(name, value) { this.headers[name] = value; },
        status(code) { this.statusCode = code; return this; },
        json(body) { this.body = body; return this; }
    };
}

test('the two APIs use one DATABASE_URL pool and preserve their responses', async (t) => {
    const previousUrl = process.env.DATABASE_URL;
    t.after(() => {
        if (previousUrl === undefined) delete process.env.DATABASE_URL;
        else process.env.DATABASE_URL = previousUrl;
    });
    delete process.env.DATABASE_URL;
    assert.throws(() => getDatabasePool(), /DATABASE_URL is missing/);

    const methodRejected = response();
    await submitSuggestion({ method: 'GET' }, methodRejected);
    assert.equal(methodRejected.statusCode, 405);

    const incomplete = response();
    await submitSuggestion({ method: 'POST', body: {} }, incomplete);
    assert.equal(incomplete.statusCode, 400);

    const suppliedUrl = 'postgresql://example.invalid/aiverse?sslmode=require';
    process.env.DATABASE_URL = suppliedUrl;
    const calls = [];
    t.mock.method(Pool.prototype, 'query', function (sql, args) {
        calls.push({ pool: this, sql, args });
        return Promise.resolve({
            rows: sql.includes('INSERT INTO suggestions')
                ? [{ id: 42 }]
                : [{ id: 1, name: 'Example', category: 'Writing', pricing: 'Free', links: [] }]
        });
    });

    const catalog = response();
    await listTools({ query: { q: 'Writing' } }, catalog);
    assert.equal(catalog.statusCode, 200);
    assert.equal(catalog.body[0].name, 'Example');
    assert.match(catalog.headers['Cache-Control'], /no-store/);
    assert.match(calls[0].sql, /FROM tools/);
    assert.deepEqual(calls[0].args, ['writing', '%writing%']);

    const submission = {
        name: "Writer's helper", description: 'Example for testing', category: 'Writing',
        url: 'https://example.invalid/', pricing: 'Freemium', tags: ['writing']
    };
    const suggestion = response();
    await submitSuggestion({ method: 'POST', body: submission }, suggestion);
    assert.equal(suggestion.statusCode, 201);
    assert.equal(suggestion.body.id, 42);
    assert.equal(suggestion.body.success, true);
    assert.equal(calls.length, 2);
    assert.equal(calls[0].pool, calls[1].pool);
    assert.equal(calls[1].pool.options.connectionString, suppliedUrl);
    assert.match(calls[1].sql, /VALUES \(\$1, \$2, \$3, \$4, \$5, \$6\)/);
    assert.ok(!calls[1].sql.includes(submission.name));
    assert.deepEqual(calls[1].args, Object.values(submission));
});
