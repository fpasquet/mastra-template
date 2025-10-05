import { LibSQLStore } from '@mastra/libsql';
import { PostgresStore } from '@mastra/pg';

import { DATABASE_URL, ENVIRONMENT } from '../constants/environments';

export const libSQLStore = new LibSQLStore({
  url: ENVIRONMENT === 'production' ? ':memory:' : 'file:./mastra.db',
});

export const postgresStore = new PostgresStore({
  connectionString: DATABASE_URL,
});
