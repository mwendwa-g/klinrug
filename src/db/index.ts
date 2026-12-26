import { config } from 'dotenv';
config({ path: '.env.local' });

import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

const rawUrl = process.env.DATABASE_URL || '';
// Strips accidental "psql '...'" wrapper if pasted directly from Neon's copy button
const cleanUrl = rawUrl.replace(/^psql\s+['"]?|['"]$/g, '').trim();

const sql = neon(cleanUrl);
export const db = drizzle(sql, { schema });
