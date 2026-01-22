import {
  writerProfiles,
  newsletters,
  subscriptions,
  emailNotifications,
  type WriterProfile,
  type InsertWriterProfile,
  type Newsletter,
  type InsertNewsletter,
  type Subscription,
  type InsertSubscription,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // Writer profiles
  getWriterProfile(id: string): Promise<WriterProfile | undefined>;
  getWriterProfileByUserId(userId: string): Promise<WriterProfile | undefined>;
  getAllWriterProfiles(): Promise<WriterProfile[]>;
  createWriterProfile(profile: InsertWriterProfile): Promise<WriterProfile>;
  updateWriterProfile(id: string, data: Partial<InsertWriterProfile>): Promise<WriterProfile | undefined>;

  // Newsletters
  getNewsletter(id: string): Promise<Newsletter | undefined>;
  getNewslettersByWriter(writerId: string): Promise<Newsletter[]>;
  getPublishedNewslettersByWriter(writerId: string): Promise<Newsletter[]>;
  createNewsletter(newsletter: InsertNewsletter): Promise<Newsletter>;
  updateNewsletter(id: string, data: Partial<InsertNewsletter>): Promise<Newsletter | undefined>;
  deleteNewsletter(id: string): Promise<void>;
  publishNewsletter(id: string): Promise<Newsletter | undefined>;

  // Subscriptions
  getSubscription(subscriberId: string, writerId: string): Promise<Subscription | undefined>;
  getSubscriptionsBySubscriber(subscriberId: string): Promise<Subscription[]>;
  getSubscriptionsByWriter(writerId: string): Promise<Subscription[]>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  cancelSubscription(subscriberId: string, writerId: string): Promise<void>;

  // Feed
  getSubscriberFeed(subscriberId: string): Promise<{ newsletter: Newsletter; writer: WriterProfile }[]>;
}

export class DatabaseStorage implements IStorage {
  // Writer profiles
  async getWriterProfile(id: string): Promise<WriterProfile | undefined> {
    const [profile] = await db.select().from(writerProfiles).where(eq(writerProfiles.id, id));
    return profile;
  }

  async getWriterProfileByUserId(userId: string): Promise<WriterProfile | undefined> {
    const [profile] = await db.select().from(writerProfiles).where(eq(writerProfiles.userId, userId));
    return profile;
  }

  async getAllWriterProfiles(): Promise<WriterProfile[]> {
    return db.select().from(writerProfiles).where(eq(writerProfiles.isActive, true));
  }

  async createWriterProfile(profile: InsertWriterProfile): Promise<WriterProfile> {
    const [created] = await db.insert(writerProfiles).values(profile).returning();
    return created;
  }

  async updateWriterProfile(id: string, data: Partial<InsertWriterProfile>): Promise<WriterProfile | undefined> {
    const [updated] = await db.update(writerProfiles).set(data).where(eq(writerProfiles.id, id)).returning();
    return updated;
  }

  // Newsletters
  async getNewsletter(id: string): Promise<Newsletter | undefined> {
    const [newsletter] = await db.select().from(newsletters).where(eq(newsletters.id, id));
    return newsletter;
  }

  async getNewslettersByWriter(writerId: string): Promise<Newsletter[]> {
    return db.select().from(newsletters).where(eq(newsletters.writerId, writerId)).orderBy(desc(newsletters.createdAt));
  }

  async getPublishedNewslettersByWriter(writerId: string): Promise<Newsletter[]> {
    return db
      .select()
      .from(newsletters)
      .where(and(eq(newsletters.writerId, writerId), eq(newsletters.isPublished, true)))
      .orderBy(desc(newsletters.publishedAt));
  }

  async createNewsletter(newsletter: InsertNewsletter): Promise<Newsletter> {
    const [created] = await db.insert(newsletters).values(newsletter).returning();
    return created;
  }

  async updateNewsletter(id: string, data: Partial<InsertNewsletter>): Promise<Newsletter | undefined> {
    const [updated] = await db
      .update(newsletters)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(newsletters.id, id))
      .returning();
    return updated;
  }

  async deleteNewsletter(id: string): Promise<void> {
    await db.delete(newsletters).where(eq(newsletters.id, id));
  }

  async publishNewsletter(id: string): Promise<Newsletter | undefined> {
    const [updated] = await db
      .update(newsletters)
      .set({ isPublished: true, publishedAt: new Date() })
      .where(eq(newsletters.id, id))
      .returning();
    return updated;
  }

  // Subscriptions
  async getSubscription(subscriberId: string, writerId: string): Promise<Subscription | undefined> {
    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(and(eq(subscriptions.subscriberId, subscriberId), eq(subscriptions.writerId, writerId)));
    return subscription;
  }

  async getSubscriptionsBySubscriber(subscriberId: string): Promise<Subscription[]> {
    return db.select().from(subscriptions).where(eq(subscriptions.subscriberId, subscriberId));
  }

  async getSubscriptionsByWriter(writerId: string): Promise<Subscription[]> {
    return db.select().from(subscriptions).where(eq(subscriptions.writerId, writerId));
  }

  async createSubscription(subscription: InsertSubscription): Promise<Subscription> {
    const [created] = await db.insert(subscriptions).values(subscription).returning();
    return created;
  }

  async cancelSubscription(subscriberId: string, writerId: string): Promise<void> {
    await db
      .update(subscriptions)
      .set({ status: "cancelled", endDate: new Date() })
      .where(and(eq(subscriptions.subscriberId, subscriberId), eq(subscriptions.writerId, writerId)));
  }

  // Feed
  async getSubscriberFeed(subscriberId: string): Promise<{ newsletter: Newsletter; writer: WriterProfile }[]> {
    const subs = await this.getSubscriptionsBySubscriber(subscriberId);
    const activeWriterIds = subs.filter((s) => s.status === "active").map((s) => s.writerId);

    if (activeWriterIds.length === 0) return [];

    const feed: { newsletter: Newsletter; writer: WriterProfile }[] = [];

    for (const writerId of activeWriterIds) {
      const writer = await this.getWriterProfile(writerId);
      if (!writer) continue;

      const writerNewsletters = await this.getPublishedNewslettersByWriter(writerId);
      for (const newsletter of writerNewsletters) {
        feed.push({ newsletter, writer });
      }
    }

    // Sort by published date
    feed.sort((a, b) => {
      const dateA = a.newsletter.publishedAt ? new Date(a.newsletter.publishedAt).getTime() : 0;
      const dateB = b.newsletter.publishedAt ? new Date(b.newsletter.publishedAt).getTime() : 0;
      return dateB - dateA;
    });

    return feed.slice(0, 20);
  }
}

export const storage = new DatabaseStorage();
