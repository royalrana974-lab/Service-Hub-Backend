import { Injectable } from '@nestjs/common';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from './schema';

@Injectable()
export class DrizzleService {
  public db;

  constructor() {
    const client = new Client({
      connectionString: process.env.PG_DB,
      ssl: {
        rejectUnauthorized: false,
      },
    });
    client.connect();
    this.db = drizzle(client, { schema });
  }
}
