import { getDatabasePool } from '../lib/db.js';

const pool = getDatabasePool();

async function test() {
    try {
        const { rows } = await pool.query('SELECT features FROM tools WHERE id = 20');
        console.log('--- DB RESPONSE ---');
        console.log(JSON.stringify(rows[0], null, 2));
    } catch (e) {
        console.error(e);
    } finally {
        await pool.end();
    }
}

test();
