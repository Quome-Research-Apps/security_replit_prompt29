import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Re-export auth models
export * from "./models/auth";

// Writer profiles - extends the auth user with writer-specific info
export const writerProfiles = pgTable("writer_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  displayName: text("display_name").notNull(),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  monthlyPrice: decimal("monthly_price", { precision: 10, scale: 2 }).notNull().default("5.00"),
  stripeAccountId: text("stripe_account_id"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const writerProfilesRelations = relations(writerProfiles, ({ many }) => ({
  newsletters: many(newsletters),
  subscriptions: many(subscriptions),
}));

// Newsletters published by writers
export const newsletters = pgTable("newsletters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  writerId: varchar("writer_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  previewContent: text("preview_content").notNull(),
  isPublished: boolean("is_published").notNull().default(false),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const newslettersRelations = relations(newsletters, ({ one }) => ({
  writer: one(writerProfiles, {
    fields: [newsletters.writerId],
    references: [writerProfiles.id],
  }),
}));

// Subscriptions - connects subscribers to writers
export const subscriptions = pgTable("subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subscriberId: varchar("subscriber_id").notNull(),
  writerId: varchar("writer_id").notNull(),
  status: text("status").notNull().default("active"), // active, cancelled, expired
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  writer: one(writerProfiles, {
    fields: [subscriptions.writerId],
    references: [writerProfiles.id],
  }),
}));

// Email notifications (for tracking sent emails)
export const emailNotifications = pgTable("email_notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subscriberId: varchar("subscriber_id").notNull(),
  newsletterId: varchar("newsletter_id").notNull(),
  sentAt: timestamp("sent_at").defaultNow(),
  status: text("status").notNull().default("pending"), // pending, sent, failed
});

// Insert schemas
export const insertWriterProfileSchema = createInsertSchema(writerProfiles).omit({
  id: true,
  createdAt: true,
});

export const insertNewsletterSchema = createInsertSchema(newsletters).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSubscriptionSchema = createInsertSchema(subscriptions).omit({
  id: true,
  createdAt: true,
});

// Types
export type WriterProfile = typeof writerProfiles.$inferSelect;
export type InsertWriterProfile = z.infer<typeof insertWriterProfileSchema>;

export type Newsletter = typeof newsletters.$inferSelect;
export type InsertNewsletter = z.infer<typeof insertNewsletterSchema>;

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;

export type EmailNotification = typeof emailNotifications.$inferSelect;
