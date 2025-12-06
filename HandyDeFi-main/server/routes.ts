import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { sendOTPEmail } from "./email-service";
import { generateContentHash, createAgreementContent } from "@shared/document-utils";
import { insertJobSchema, insertMilestoneSchema, insertTipSchema, insertStakeSchema, insertMessageSchema, insertJobDocumentSchema, insertAchievementSchema, insertApplicationSchema, stakes } from "@shared/schema";
import { randomUUID } from "crypto";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // OTP Authentication routes
  app.post("/api/auth/send-otp", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Email is required" });
      }

      const code = await storage.createOTP(email);
      console.log(`Generated OTP for ${email}: ${code}`);
      
      // Send OTP via email
      const emailSent = await sendOTPEmail(email, code);
      
      if (!emailSent && process.env.NODE_ENV === 'production') {
        return res.status(500).json({ error: "Failed to send OTP email" });
      }

      res.json({ 
        success: true, 
        message: `Verification code sent to ${email}`,
        // Only return code in development for testing
        code: process.env.NODE_ENV === 'development' ? code : undefined
      });
    } catch (error) {
      console.error('Send OTP error:', error);
      res.status(500).json({ error: "Failed to send OTP" });
    }
  });

  app.post("/api/auth/verify-otp", async (req, res) => {
    try {
      const { email, code } = req.body;
      if (!email || !code) {
        return res.status(400).json({ error: "Email and code are required" });
      }

      const isValid = await storage.verifyOTP(email, code);
      if (!isValid) {
        return res.status(401).json({ error: "Invalid or expired OTP" });
      }

      res.json({ success: true, verified: true });
    } catch (error) {
      console.error('Verify OTP error:', error);
      res.status(500).json({ error: "Failed to verify OTP" });
    }
  });

  // User profile routes - keyed by email
  app.put("/api/profile", async (req, res) => {
    try {
      const { email, phone, location, role } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Email is required" });
      }
      
      // Store profile data in server storage indexed by email
      const updates = { 
        email, 
        phone: phone || null,
        location: location || null, 
        role: role || 'client' 
      };
      
      const updated = await storage.updateUserProfileByEmail(email, updates);
      res.json({ success: true, profile: updated });
    } catch (error) {
      console.error('Profile update error:', error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  app.get("/api/profile/:email", async (req, res) => {
    try {
      const profile = await storage.getUserProfileByEmail(req.params.email);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  // Onboarding route
  app.post("/api/user/onboarding", async (req, res) => {
    try {
      const { email, userRole, primaryUse, lookingFor, categories } = req.body;
      if (!email || !userRole) {
        return res.status(400).json({ error: "Email and userRole are required" });
      }
      const result = await storage.updateUserOnboarding(email, {
        userRole,
        primaryUse,
        lookingFor,
        categories: categories || [],
      });
      res.json({ success: true, profile: result });
    } catch (error) {
      console.error('Onboarding error:', error);
      res.status(500).json({ error: "Failed to complete onboarding" });
    }
  });

  // Job routes
  app.post("/api/jobs", async (req, res) => {
    try {
      const job = insertJobSchema.parse(req.body);
      const created = await storage.createJob(job);
      
      // Auto-create job agreement document using shared utility
      const agreementContent = createAgreementContent({
        title: created.title,
        amount: created.amount.toString(),
        currency: created.currency || "USDC",
        description: created.description || undefined,
        createdAt: created.createdAt.toISOString(),
      });
      const contentHash = generateContentHash(agreementContent);
      
      await storage.createJobDocument({
        jobId: created.id,
        name: `Job Agreement - ${created.title}`,
        description: "Digital agreement for this job on Movement Network",
        documentType: "agreement",
        contentHash,
      });
      
      res.json(created);
    } catch (error) {
      res.status(400).json({ error: "Invalid job data" });
    }
  });

  app.get("/api/jobs", async (req, res) => {
    try {
      const jobs = await storage.getJobs();
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch jobs" });
    }
  });

  app.get("/api/jobs/:id", async (req, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job) return res.status(404).json({ error: "Job not found" });
      res.json(job);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch job" });
    }
  });

  app.post("/api/jobs/:id/accept", async (req, res) => {
    try {
      const { handymanId } = req.body;
      if (!handymanId) {
        return res.status(400).json({ error: "handymanId required" });
      }
      const updated = await storage.updateUser(handymanId, {});
      const job = await storage.updateJobStatus(req.params.id, "posted");
      if (!job) return res.status(404).json({ error: "Job not found" });
      const accepted = { ...job, handymanId, status: "in_progress" };
      res.json(accepted);
    } catch (error) {
      res.status(500).json({ error: "Failed to accept job" });
    }
  });

  app.post("/api/jobs/:id/confirm", async (req, res) => {
    try {
      const { userId, userRole } = req.body;
      if (!userId || !userRole) {
        return res.status(400).json({ error: "userId and userRole required" });
      }
      const job = await storage.confirmJobCompletion(req.params.id, userId, userRole);
      if (!job) return res.status(404).json({ error: "Job not found or unauthorized" });
      res.json(job);
    } catch (error) {
      res.status(500).json({ error: "Failed to confirm job" });
    }
  });

  // Milestone routes
  app.post("/api/milestones", async (req, res) => {
    try {
      const milestone = insertMilestoneSchema.parse(req.body);
      const created = await storage.createMilestone(milestone);
      res.json(created);
    } catch (error) {
      res.status(400).json({ error: "Invalid milestone data" });
    }
  });

  app.get("/api/jobs/:jobId/milestones", async (req, res) => {
    try {
      const milestones = await storage.getMilestonesByJob(req.params.jobId);
      res.json(milestones);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch milestones" });
    }
  });

  app.post("/api/milestones/:id/approve", async (req, res) => {
    try {
      const { clientId } = req.body;
      if (!clientId) {
        return res.status(400).json({ error: "clientId required" });
      }
      const milestone = await storage.approveMilestone(req.params.id, clientId);
      if (!milestone) return res.status(404).json({ error: "Milestone not found or unauthorized" });
      res.json(milestone);
    } catch (error) {
      res.status(500).json({ error: "Failed to approve milestone" });
    }
  });

  app.post("/api/milestones/:id/complete", async (req, res) => {
    try {
      const { handymanId } = req.body;
      if (!handymanId) {
        return res.status(400).json({ error: "handymanId required" });
      }
      const milestone = await storage.completeMilestone(req.params.id, handymanId);
      if (!milestone) return res.status(404).json({ error: "Milestone not found or unauthorized" });
      res.json(milestone);
    } catch (error) {
      res.status(500).json({ error: "Failed to complete milestone" });
    }
  });

  // Tips routes
  app.post("/api/tips", async (req, res) => {
    try {
      const tip = insertTipSchema.parse(req.body);
      const created = await storage.createTip(tip);
      res.json(created);
    } catch (error) {
      res.status(400).json({ error: "Invalid tip data" });
    }
  });

  app.get("/api/jobs/:jobId/tips", async (req, res) => {
    try {
      const tips = await storage.getTipsByJob(req.params.jobId);
      res.json(tips);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tips" });
    }
  });

  // Stakes routes
  app.post("/api/stakes", async (req, res) => {
    try {
      const stake = insertStakeSchema.parse(req.body);
      const created = await storage.createStake(stake);
      res.json(created);
    } catch (error) {
      res.status(400).json({ error: "Invalid stake data" });
    }
  });

  app.get("/api/handymen/:handymanId/stakes", async (req, res) => {
    try {
      const stakes = await storage.getStakesByHandyman(req.params.handymanId);
      res.json(stakes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stakes" });
    }
  });

  app.post("/api/stakes/:id/slash", async (req, res) => {
    try {
      const { amount } = req.body;
      if (!amount) {
        return res.status(400).json({ error: "amount required" });
      }
      const stake = await storage.slashStake(req.params.id, amount);
      if (!stake) return res.status(404).json({ error: "Stake not found" });
      res.json(stake);
    } catch (error) {
      res.status(500).json({ error: "Failed to slash stake" });
    }
  });

  // Chat routes
  app.post("/api/messages", async (req, res) => {
    try {
      const messageData = insertMessageSchema.parse(req.body);
      const message = await storage.createMessage(messageData);
      res.json(message);
    } catch (error) {
      res.status(400).json({ error: "Invalid message data" });
    }
  });

  app.get("/api/conversations/:userId", async (req, res) => {
    try {
      const conversations = await storage.getConversations(req.params.userId);
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  app.get("/api/conversations/:conversationId/messages", async (req, res) => {
    try {
      const messages = await storage.getMessages(req.params.conversationId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  app.post("/api/conversations/:conversationId/read", async (req, res) => {
    try {
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({ error: "userId required" });
      }
      await storage.markMessagesAsRead(req.params.conversationId, userId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to mark messages as read" });
    }
  });

  // Wallet routes - for persistent wallet recovery across browsers
  app.post("/api/wallet/get-or-create", async (req, res) => {
    try {
      const { email, walletAddress } = req.body;
      if (!email || !walletAddress) {
        return res.status(400).json({ error: "email and walletAddress required" });
      }
      const wallet = await storage.createOrGetWallet(email, walletAddress);
      res.json({ address: wallet.walletAddress, email: wallet.email });
    } catch (error) {
      res.status(500).json({ error: "Failed to manage wallet" });
    }
  });

  app.get("/api/wallet/:email", async (req, res) => {
    try {
      const wallet = await storage.getWalletByEmail(req.params.email);
      if (!wallet) {
        return res.status(404).json({ error: "Wallet not found" });
      }
      res.json({ address: wallet.walletAddress, email: wallet.email });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch wallet" });
    }
  });

  // Unstaking routes
  app.get("/api/stakes/:handymanId", async (req, res) => {
    try {
      const stakes = await storage.getStakesByHandyman(req.params.handymanId);
      res.json(stakes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stakes" });
    }
  });

  app.post("/api/stakes/unstake/:stakeId", async (req, res) => {
    try {
      const { handymanId, percentage = 100 } = req.body;
      if (!handymanId) {
        return res.status(400).json({ error: "handymanId required" });
      }
      if (percentage < 1 || percentage > 100) {
        return res.status(400).json({ error: "percentage must be between 1 and 100" });
      }
      const stake = await storage.unstakeStake(req.params.stakeId, handymanId, percentage);
      if (!stake) {
        return res.status(404).json({ error: "Stake not found or already unstaked" });
      }
      res.json({ success: true, stake });
    } catch (error) {
      res.status(500).json({ error: "Failed to unstake" });
    }
  });

  // Job Document routes
  app.post("/api/job-documents", async (req, res) => {
    try {
      const doc = insertJobDocumentSchema.parse(req.body);
      const created = await storage.createJobDocument(doc);
      res.json(created);
    } catch (error) {
      res.status(400).json({ error: "Invalid document data" });
    }
  });

  app.get("/api/job-documents/job/:jobId", async (req, res) => {
    try {
      const docs = await storage.getJobDocuments(req.params.jobId);
      res.json(docs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch documents" });
    }
  });

  app.post("/api/job-documents/:docId/sign", async (req, res) => {
    try {
      const { userId, userRole } = req.body;
      if (!userId || !userRole) {
        return res.status(400).json({ error: "userId and userRole required" });
      }
      const signed = await storage.signJobDocument(req.params.docId, userId, userRole);
      if (!signed) {
        return res.status(404).json({ error: "Document not found" });
      }
      res.json({ success: true, document: signed });
    } catch (error) {
      res.status(500).json({ error: "Failed to sign document" });
    }
  });

  // Achievement endpoints
  app.post("/api/achievements", async (req, res) => {
    try {
      const result = insertAchievementSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid achievement data" });
      }
      const achievement = await storage.createAchievement(result.data);
      res.json(achievement);
    } catch (error) {
      res.status(500).json({ error: "Failed to create achievement" });
    }
  });

  app.get("/api/achievements/:handymanId", async (req, res) => {
    try {
      const achievements = await storage.getAchievementsByHandyman(req.params.handymanId);
      res.json(achievements);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch achievements" });
    }
  });

  // Application routes
  app.post("/api/jobs/:jobId/apply", async (req, res) => {
    try {
      const application = insertApplicationSchema.parse(req.body);
      const created = await storage.createApplication(application);
      res.json(created);
    } catch (error) {
      res.status(400).json({ error: "Invalid application data" });
    }
  });

  app.get("/api/jobs/:jobId/applications", async (req, res) => {
    try {
      const apps = await storage.getApplicationsForJob(req.params.jobId);
      res.json(apps);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch applications" });
    }
  });

  app.get("/api/freelancer/:freelancerId/applications", async (req, res) => {
    try {
      const apps = await storage.getApplicationsByFreelancer(req.params.freelancerId);
      res.json(apps);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch applications" });
    }
  });

  app.post("/api/applications/:appId/accept", async (req, res) => {
    try {
      const app = await storage.updateApplicationStatus(req.params.appId, "accepted");
      if (!app) return res.status(404).json({ error: "Application not found" });
      res.json(app);
    } catch (error) {
      res.status(500).json({ error: "Failed to accept application" });
    }
  });

  app.post("/api/applications/:appId/reject", async (req, res) => {
    try {
      const app = await storage.updateApplicationStatus(req.params.appId, "rejected");
      if (!app) return res.status(404).json({ error: "Application not found" });
      res.json(app);
    } catch (error) {
      res.status(500).json({ error: "Failed to reject application" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
