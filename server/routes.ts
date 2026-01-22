import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { insertWriterProfileSchema, insertNewsletterSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication (must be before other routes)
  await setupAuth(app);
  registerAuthRoutes(app);

  // Public routes
  
  // Get all writers
  app.get("/api/writers", async (req, res) => {
    try {
      const writers = await storage.getAllWriterProfiles();
      
      // Add subscriber and newsletter counts
      const writersWithStats = await Promise.all(
        writers.map(async (writer) => {
          const subs = await storage.getSubscriptionsByWriter(writer.id);
          const newsletters = await storage.getPublishedNewslettersByWriter(writer.id);
          return {
            ...writer,
            subscriberCount: subs.filter((s) => s.status === "active").length,
            newsletterCount: newsletters.length,
          };
        })
      );
      
      res.json(writersWithStats);
    } catch (error) {
      console.error("Error fetching writers:", error);
      res.status(500).json({ message: "Failed to fetch writers" });
    }
  });

  // Get single writer
  app.get("/api/writers/:id", async (req, res) => {
    try {
      const writer = await storage.getWriterProfile(req.params.id);
      if (!writer) {
        return res.status(404).json({ message: "Writer not found" });
      }
      
      const subs = await storage.getSubscriptionsByWriter(writer.id);
      res.json({
        ...writer,
        subscriberCount: subs.filter((s) => s.status === "active").length,
      });
    } catch (error) {
      console.error("Error fetching writer:", error);
      res.status(500).json({ message: "Failed to fetch writer" });
    }
  });

  // Get writer's published newsletters
  app.get("/api/writers/:id/newsletters", async (req, res) => {
    try {
      const newsletters = await storage.getPublishedNewslettersByWriter(req.params.id);
      res.json(newsletters);
    } catch (error) {
      console.error("Error fetching newsletters:", error);
      res.status(500).json({ message: "Failed to fetch newsletters" });
    }
  });

  // Get single newsletter (public/preview)
  app.get("/api/newsletters/:id", async (req, res) => {
    try {
      const newsletter = await storage.getNewsletter(req.params.id);
      if (!newsletter) {
        return res.status(404).json({ message: "Newsletter not found" });
      }

      const writer = await storage.getWriterProfile(newsletter.writerId);
      if (!writer) {
        return res.status(404).json({ message: "Writer not found" });
      }

      // Check if user has access
      let hasAccess = false;
      let isWriter = false;
      const user = (req as any).user;
      
      if (user?.claims?.sub) {
        const userId = user.claims.sub;
        
        // Check if user is the writer
        const userProfile = await storage.getWriterProfileByUserId(userId);
        if (userProfile && userProfile.id === newsletter.writerId) {
          hasAccess = true;
          isWriter = true;
        } else {
          // Check subscription
          const subscription = await storage.getSubscription(userId, newsletter.writerId);
          hasAccess = subscription?.status === "active";
        }
      }

      // Only allow access to unpublished drafts if user is the writer
      if (!newsletter.isPublished && !isWriter) {
        return res.status(404).json({ message: "Newsletter not found" });
      }

      res.json({
        newsletter: hasAccess ? newsletter : {
          ...newsletter,
          content: newsletter.previewContent, // Only show preview for non-subscribers
        },
        writer,
        hasAccess,
      });
    } catch (error) {
      console.error("Error fetching newsletter:", error);
      res.status(500).json({ message: "Failed to fetch newsletter" });
    }
  });

  // Protected routes - require authentication

  // Get current user's writer profile
  app.get("/api/writer/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getWriterProfileByUserId(userId);
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  // Create writer profile - use schema-derived validation
  const createProfileBodySchema = insertWriterProfileSchema.pick({
    displayName: true,
    bio: true,
    monthlyPrice: true,
  }).extend({
    displayName: z.string().min(1, "Display name is required"),
  });

  app.post("/api/writer/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate request body using drizzle-zod schema
      const validationResult = createProfileBodySchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Invalid input", 
          errors: validationResult.error.errors 
        });
      }
      
      // Check if profile already exists
      const existing = await storage.getWriterProfileByUserId(userId);
      if (existing) {
        return res.status(400).json({ message: "Profile already exists" });
      }

      const { displayName, bio, monthlyPrice } = validationResult.data;
      const data = {
        userId,
        displayName,
        bio: bio || null,
        monthlyPrice: monthlyPrice || "5.00",
        avatarUrl: req.user.claims.profile_image_url || null,
      };

      const profile = await storage.createWriterProfile(data);
      res.json(profile);
    } catch (error) {
      console.error("Error creating profile:", error);
      res.status(500).json({ message: "Failed to create profile" });
    }
  });

  // Update writer profile
  app.patch("/api/writer/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getWriterProfileByUserId(userId);
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }

      const updated = await storage.updateWriterProfile(profile.id, {
        displayName: req.body.displayName,
        bio: req.body.bio,
        monthlyPrice: req.body.monthlyPrice,
      });
      
      res.json(updated);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Get writer's newsletters (including drafts)
  app.get("/api/writer/newsletters", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getWriterProfileByUserId(userId);
      
      if (!profile) {
        return res.json([]);
      }

      const newsletters = await storage.getNewslettersByWriter(profile.id);
      res.json(newsletters);
    } catch (error) {
      console.error("Error fetching newsletters:", error);
      res.status(500).json({ message: "Failed to fetch newsletters" });
    }
  });

  // Get single newsletter for editing
  app.get("/api/writer/newsletters/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getWriterProfileByUserId(userId);
      
      if (!profile) {
        return res.status(403).json({ message: "Not a writer" });
      }

      const newsletter = await storage.getNewsletter(req.params.id);
      if (!newsletter || newsletter.writerId !== profile.id) {
        return res.status(404).json({ message: "Newsletter not found" });
      }

      res.json(newsletter);
    } catch (error) {
      console.error("Error fetching newsletter:", error);
      res.status(500).json({ message: "Failed to fetch newsletter" });
    }
  });

  // Create newsletter - use schema-derived validation
  const createNewsletterBodySchema = insertNewsletterSchema.pick({
    title: true,
    content: true,
    previewContent: true,
  }).extend({
    title: z.string().min(1, "Title is required"),
    content: z.string().min(1, "Content is required"),
  });

  app.post("/api/writer/newsletters", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getWriterProfileByUserId(userId);
      
      if (!profile) {
        return res.status(403).json({ message: "Create a writer profile first" });
      }

      // Validate request body using drizzle-zod schema
      const validationResult = createNewsletterBodySchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Invalid input", 
          errors: validationResult.error.errors 
        });
      }

      const { title, content, previewContent } = validationResult.data;
      const newsletter = await storage.createNewsletter({
        writerId: profile.id,
        title,
        content,
        previewContent: previewContent || content.slice(0, 300),
        isPublished: false,
      });
      
      res.json(newsletter);
    } catch (error) {
      console.error("Error creating newsletter:", error);
      res.status(500).json({ message: "Failed to create newsletter" });
    }
  });

  // Update newsletter
  app.patch("/api/writer/newsletters/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getWriterProfileByUserId(userId);
      
      if (!profile) {
        return res.status(403).json({ message: "Not a writer" });
      }

      const newsletter = await storage.getNewsletter(req.params.id);
      if (!newsletter || newsletter.writerId !== profile.id) {
        return res.status(404).json({ message: "Newsletter not found" });
      }

      const updated = await storage.updateNewsletter(req.params.id, {
        title: req.body.title,
        content: req.body.content,
        previewContent: req.body.previewContent,
      });
      
      res.json(updated);
    } catch (error) {
      console.error("Error updating newsletter:", error);
      res.status(500).json({ message: "Failed to update newsletter" });
    }
  });

  // Delete newsletter
  app.delete("/api/writer/newsletters/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getWriterProfileByUserId(userId);
      
      if (!profile) {
        return res.status(403).json({ message: "Not a writer" });
      }

      const newsletter = await storage.getNewsletter(req.params.id);
      if (!newsletter || newsletter.writerId !== profile.id) {
        return res.status(404).json({ message: "Newsletter not found" });
      }

      await storage.deleteNewsletter(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting newsletter:", error);
      res.status(500).json({ message: "Failed to delete newsletter" });
    }
  });

  // Publish newsletter
  app.post("/api/writer/newsletters/:id/publish", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getWriterProfileByUserId(userId);
      
      if (!profile) {
        return res.status(403).json({ message: "Not a writer" });
      }

      const newsletter = await storage.getNewsletter(req.params.id);
      if (!newsletter || newsletter.writerId !== profile.id) {
        return res.status(404).json({ message: "Newsletter not found" });
      }

      const published = await storage.publishNewsletter(req.params.id);
      
      // In production, this would trigger email notifications to subscribers
      console.log(`Newsletter "${newsletter.title}" published - would notify subscribers`);
      
      res.json(published);
    } catch (error) {
      console.error("Error publishing newsletter:", error);
      res.status(500).json({ message: "Failed to publish newsletter" });
    }
  });

  // Get writer's subscribers
  app.get("/api/writer/subscribers", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getWriterProfileByUserId(userId);
      
      if (!profile) {
        return res.json([]);
      }

      const subscribers = await storage.getSubscriptionsByWriter(profile.id);
      res.json(subscribers);
    } catch (error) {
      console.error("Error fetching subscribers:", error);
      res.status(500).json({ message: "Failed to fetch subscribers" });
    }
  });

  // Subscription routes

  // Get user's subscriptions
  app.get("/api/subscriptions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const subs = await storage.getSubscriptionsBySubscriber(userId);
      
      // Add writer details
      const subsWithWriters = await Promise.all(
        subs.map(async (sub) => {
          const writer = await storage.getWriterProfile(sub.writerId);
          return { ...sub, writer };
        })
      );
      
      res.json(subsWithWriters);
    } catch (error) {
      console.error("Error fetching subscriptions:", error);
      res.status(500).json({ message: "Failed to fetch subscriptions" });
    }
  });

  // Check subscription to specific writer
  app.get("/api/subscriptions/:writerId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const subscription = await storage.getSubscription(userId, req.params.writerId);
      res.json(subscription || null);
    } catch (error) {
      console.error("Error fetching subscription:", error);
      res.status(500).json({ message: "Failed to fetch subscription" });
    }
  });

  // Subscribe to a writer
  app.post("/api/subscriptions/:writerId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const writerId = req.params.writerId;

      // Check if writer exists
      const writer = await storage.getWriterProfile(writerId);
      if (!writer) {
        return res.status(404).json({ message: "Writer not found" });
      }

      // Check if user is trying to subscribe to themselves
      const userProfile = await storage.getWriterProfileByUserId(userId);
      if (userProfile && userProfile.id === writerId) {
        return res.status(400).json({ message: "Cannot subscribe to yourself" });
      }

      // Check existing subscription
      const existing = await storage.getSubscription(userId, writerId);
      if (existing?.status === "active") {
        return res.status(400).json({ message: "Already subscribed" });
      }

      // In production, this would create a Stripe subscription
      // For MVP, we create a direct subscription
      const subscription = await storage.createSubscription({
        subscriberId: userId,
        writerId,
        status: "active",
        startDate: new Date(),
      });

      res.json(subscription);
    } catch (error) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ message: "Failed to subscribe" });
    }
  });

  // Cancel subscription
  app.delete("/api/subscriptions/:writerId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.cancelSubscription(userId, req.params.writerId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error cancelling subscription:", error);
      res.status(500).json({ message: "Failed to cancel subscription" });
    }
  });

  // Get feed (newsletters from subscribed writers)
  app.get("/api/feed", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const feed = await storage.getSubscriberFeed(userId);
      res.json(feed);
    } catch (error) {
      console.error("Error fetching feed:", error);
      res.status(500).json({ message: "Failed to fetch feed" });
    }
  });

  return httpServer;
}
