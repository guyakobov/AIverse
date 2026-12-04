import 'dotenv/config';
import { Pool } from 'pg';

let pool;

export function getDatabasePool() {
    if (!pool) {
        const connectionString = process.env.DATABASE_URL?.trim();
        if (!connectionString) {
            throw new Error('DATABASE_URL is missing from environment variables');
        }

        pool = new Pool({ connectionString, ssl: true });
    }

    return pool;
}
