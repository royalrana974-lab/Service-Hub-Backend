import { pgTable, serial, integer, timestamp, text } from 'drizzle-orm/pg-core';
import { providers } from './provider.schema';

export const providerServices = pgTable('services', {
  id: serial('id').primaryKey(),
  providerId: integer('provider_id').references(() => providers.id),
  service: text('service').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});
