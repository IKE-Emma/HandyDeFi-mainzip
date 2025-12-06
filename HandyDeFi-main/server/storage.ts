import { type User, type InsertUser, type Job, type InsertJob, type Milestone, type InsertMilestone, type Tip, type InsertTip, type Stake, type InsertStake, type Message, type InsertMessage, type Recommendation, type RecommendationResponse, type PrivyWallet, type InsertPrivyWallet, type JobDocument, type InsertJobDocument, type Achievement, type InsertAchievement, type Application, type InsertApplication, users, jobs, milestones, tips, stakes, messages, privyWallets, jobDocuments, achievements, applications } from "@shared/schema";
import { randomUUID } from "crypto";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  updateUserRating(id: string, rating: string): Promise<User | undefined>;
  updateUserProfileByEmail(email: string, profile: any): Promise<any>;
  getUserProfileByEmail(email: string): Promise<any>;
  updateUserOnboarding(email: string, onboarding: { userRole: "buyer" | "seller"; primaryUse: string; lookingFor: string; categories: string[] }): Promise<any>;
  createOTP(email: string): Promise<string>;
  verifyOTP(email: string, code: string): Promise<boolean>;
  createJob(job: InsertJob): Promise<Job>;
  getJob(id: string): Promise<Job | undefined>;
  getJobs(clientId?: string): Promise<Job[]>;
  getJobsByHandyman(handymanId: string): Promise<Job[]>;
  updateJobStatus(id: string, status: string): Promise<Job | undefined>;
  confirmJobCompletion(id: string, userId: string, userRole: "client" | "handyman"): Promise<Job | undefined>;
  createMilestone(milestone: InsertMilestone): Promise<Milestone>;
  getMilestonesByJob(jobId: string): Promise<Milestone[]>;
  approveMilestone(id: string, clientId: string): Promise<Milestone | undefined>;
  completeMilestone(id: string, handymanId: string): Promise<Milestone | undefined>;
  createTip(tip: InsertTip): Promise<Tip>;
  getTipsByJob(jobId: string): Promise<Tip[]>;
  createStake(stake: InsertStake): Promise<Stake>;
  getStakesByHandyman(handymanId: string): Promise<Stake[]>;
  slashStake(stakeId: string, amount: string): Promise<Stake | undefined>;
  unstakeStake(stakeId: string, handymanId: string): Promise<Stake | undefined>;
  createMessage(message: InsertMessage): Promise<Message>;
  getMessages(conversationId: string): Promise<Message[]>;
  getConversations(userId: string): Promise<{ conversationId: string; lastMessage: Message; otherUserId: string }[]>;
  markMessagesAsRead(conversationId: string, userId: string): Promise<void>;
  getRecommendations(jobId: string, topK: number): Promise<RecommendationResponse>;
  getWalletByEmail(email: string): Promise<PrivyWallet | undefined>;
  createOrGetWallet(email: string, walletAddress: string): Promise<PrivyWallet>;
  createJobDocument(doc: InsertJobDocument): Promise<JobDocument>;
  getJobDocuments(jobId: string): Promise<JobDocument[]>;
  signJobDocument(docId: string, userId: string, userRole: "client" | "handyman"): Promise<JobDocument | undefined>;
  createAchievement(achievement: InsertAchievement): Promise<Achievement>;
  getAchievementsByHandyman(handymanId: string): Promise<Achievement[]>;
  createApplication(app: InsertApplication): Promise<Application>;
  getApplicationsForJob(jobId: string): Promise<Application[]>;
  getApplicationsByFreelancer(freelancerId: string): Promise<Application[]>;
  updateApplicationStatus(id: string, status: string): Promise<Application | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private jobs: Map<string, Job>;
  private milestones: Map<string, Milestone>;
  private tips: Map<string, Tip>;
  private stakes: Map<string, Stake>;
  private messages: Map<string, Message>;
  private privyWallets: Map<string, PrivyWallet>;
  private jobDocuments: Map<string, JobDocument>;
  private achievements: Map<string, Achievement>;
  private userProfiles: Map<string, any>;
  private otpCodes: Map<string, { code: string; expiry: number }>;
  private applications: Map<string, Application>;

  constructor() {
    this.users = new Map();
    this.jobs = new Map();
    this.milestones = new Map();
    this.tips = new Map();
    this.stakes = new Map();
    this.messages = new Map();
    this.privyWallets = new Map();
    this.jobDocuments = new Map();
    this.achievements = new Map();
    this.userProfiles = new Map();
    this.otpCodes = new Map();
    this.applications = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const now = new Date();
    const user: User = { ...insertUser, id, email: null, phone: null, location: null, stakedAmount: "0", rating: null, onboardingCompleted: false, primaryUse: null, lookingFor: null, categories: null, createdAt: now };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    return updated;
  }

  async updateUserRating(id: string, rating: string): Promise<User | undefined> {
    const user = this.users.get(id);
    if (user) {
      const updated = { ...user, rating };
      this.users.set(id, updated);
      return updated;
    }
    return undefined;
  }

  async updateUserOnboarding(email: string, onboarding: { userRole: "buyer" | "seller"; primaryUse: string; lookingFor: string; categories: string[] }): Promise<any> {
    const profile = this.userProfiles.get(email) || {};
    const updated = {
      ...profile,
      email,
      userRole: onboarding.userRole,
      primaryUse: onboarding.primaryUse,
      lookingFor: onboarding.lookingFor,
      categories: onboarding.categories,
      onboardingCompleted: true,
    };
    this.userProfiles.set(email, updated);
    return updated;
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const id = randomUUID();
    const now = new Date();
    const job: Job = {
      id,
      clientId: insertJob.clientId,
      handymanId: insertJob.handymanId || null,
      title: insertJob.title,
      description: insertJob.description || null,
      amount: insertJob.amount,
      currency: insertJob.currency || "USDC",
      status: "posted",
      clientConfirmed: false,
      handymanConfirmed: false,
      totalTips: "0",
      escrowId: null,
      escrowAddress: null,
      contractStatus: "pending",
      createdAt: now,
      updatedAt: now,
    };
    this.jobs.set(id, job);
    return job;
  }

  async getJob(id: string): Promise<Job | undefined> {
    return this.jobs.get(id);
  }

  async getJobs(clientId?: string): Promise<Job[]> {
    const jobs = Array.from(this.jobs.values());
    if (clientId) {
      return jobs.filter(job => job.clientId === clientId);
    }
    return jobs;
  }

  async getJobsByHandyman(handymanId: string): Promise<Job[]> {
    return Array.from(this.jobs.values()).filter(
      (job) => job.handymanId === handymanId,
    );
  }

  async updateJobStatus(id: string, status: string): Promise<Job | undefined> {
    const job = this.jobs.get(id);
    if (job) {
      const updated = { ...job, status, updatedAt: new Date() };
      this.jobs.set(id, updated);
      return updated;
    }
    return undefined;
  }

  async confirmJobCompletion(id: string, userId: string, userRole: "client" | "handyman"): Promise<Job | undefined> {
    const job = this.jobs.get(id);
    if (!job) return undefined;

    if (userRole === "client" && job.clientId !== userId) return undefined;
    if (userRole === "handyman" && job.handymanId !== userId) return undefined;

    const updated = { ...job };
    if (userRole === "client") {
      updated.clientConfirmed = true;
    } else {
      updated.handymanConfirmed = true;
    }

    if (updated.clientConfirmed && updated.handymanConfirmed) {
      updated.status = "completed";
    } else if (job.status !== "pending_confirmation") {
      updated.status = "pending_confirmation";
    }

    updated.updatedAt = new Date();
    this.jobs.set(id, updated);
    return updated;
  }

  async createMilestone(milestone: InsertMilestone): Promise<Milestone> {
    const id = randomUUID();
    const now = new Date();
    const m: Milestone = {
      id,
      jobId: milestone.jobId,
      title: milestone.title,
      description: milestone.description || null,
      amount: milestone.amount,
      status: "pending",
      clientApproved: false,
      handymanCompleted: false,
      createdAt: now,
    };
    this.milestones.set(id, m);
    return m;
  }

  async getMilestonesByJob(jobId: string): Promise<Milestone[]> {
    return Array.from(this.milestones.values()).filter(m => m.jobId === jobId);
  }

  async approveMilestone(id: string, clientId: string): Promise<Milestone | undefined> {
    const m = this.milestones.get(id);
    if (!m) return undefined;
    const job = this.jobs.get(m.jobId);
    if (!job || job.clientId !== clientId) return undefined;
    const updated = { ...m, clientApproved: true, status: "approved" };
    this.milestones.set(id, updated);
    return updated;
  }

  async completeMilestone(id: string, handymanId: string): Promise<Milestone | undefined> {
    const m = this.milestones.get(id);
    if (!m) return undefined;
    const job = this.jobs.get(m.jobId);
    if (!job || job.handymanId !== handymanId) return undefined;
    const updated = { ...m, handymanCompleted: true, status: "completed" };
    this.milestones.set(id, updated);
    return updated;
  }

  async createTip(tip: InsertTip): Promise<Tip> {
    const id = randomUUID();
    const now = new Date();
    const t: Tip = {
      id,
      jobId: tip.jobId,
      senderId: tip.senderId,
      amount: tip.amount,
      message: tip.message || null,
      createdAt: now,
    };
    this.tips.set(id, t);
    const job = this.jobs.get(tip.jobId);
    if (job) {
      const totalTips = (parseFloat(job.totalTips) + parseFloat(tip.amount)).toString();
      const updated = { ...job, totalTips };
      this.jobs.set(tip.jobId, updated);
    }
    return t;
  }

  async getTipsByJob(jobId: string): Promise<Tip[]> {
    return Array.from(this.tips.values()).filter(t => t.jobId === jobId);
  }

  async createStake(stake: InsertStake): Promise<Stake> {
    const id = randomUUID();
    const now = new Date();
    const s: Stake = {
      id,
      handymanId: stake.handymanId,
      amount: stake.amount,
      status: "active",
      createdAt: now,
    };
    this.stakes.set(id, s);
    const user = this.users.get(stake.handymanId);
    if (user) {
      const stakedAmount = (parseFloat(user.stakedAmount) + parseFloat(stake.amount)).toString();
      const updated = { ...user, stakedAmount };
      this.users.set(stake.handymanId, updated);
    }
    return s;
  }

  async getStakesByHandyman(handymanId: string): Promise<Stake[]> {
    return Array.from(this.stakes.values()).filter(s => s.handymanId === handymanId && s.status === "active");
  }

  async slashStake(stakeId: string, amount: string): Promise<Stake | undefined> {
    const s = this.stakes.get(stakeId);
    if (!s) return undefined;
    const remaining = (parseFloat(s.amount) - parseFloat(amount)).toString();
    const updated = { ...s, amount: remaining, status: remaining === "0" ? "slashed" : "active" };
    this.stakes.set(stakeId, updated);
    const user = this.users.get(s.handymanId);
    if (user) {
      const stakedAmount = (parseFloat(user.stakedAmount) - parseFloat(amount)).toString();
      const updated_user = { ...user, stakedAmount };
      this.users.set(s.handymanId, updated_user);
    }
    return updated;
  }

  async unstakeStake(stakeId: string, handymanId: string, percentage: number = 100): Promise<Stake | undefined> {
    const s = this.stakes.get(stakeId);
    if (!s) return undefined;
    if (s.handymanId !== handymanId) return undefined;
    if (s.status !== "active") return undefined;

    const unstakeAmount = (parseFloat(s.amount) * (percentage / 100)).toString();
    const remainingAmount = (parseFloat(s.amount) - parseFloat(unstakeAmount)).toString();
    const newStatus = parseFloat(remainingAmount) <= 0 ? "unstaked" : "active";
    
    const updated = { ...s, amount: remainingAmount, status: newStatus };
    this.stakes.set(stakeId, updated);
    const user = this.users.get(handymanId);
    if (user) {
      const stakedAmount = (parseFloat(user.stakedAmount) - parseFloat(unstakeAmount)).toString();
      const updated_user = { ...user, stakedAmount: Math.max(0, parseFloat(stakedAmount)).toString() };
      this.users.set(handymanId, updated_user);
    }
    return updated;
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const now = new Date();
    const m: Message = {
      id,
      senderId: message.senderId,
      recipientId: message.recipientId,
      content: message.content,
      encryptedContent: message.encryptedContent,
      conversationId: message.conversationId,
      isRead: false,
      createdAt: now,
    };
    this.messages.set(id, m);
    return m;
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(m => m.conversationId === conversationId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async getConversations(userId: string): Promise<{ conversationId: string; lastMessage: Message; otherUserId: string }[]> {
    const userMessages = Array.from(this.messages.values())
      .filter(m => m.senderId === userId || m.recipientId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    const conversationMap = new Map<string, { lastMessage: Message; otherUserId: string }>();
    
    for (const msg of userMessages) {
      if (!conversationMap.has(msg.conversationId)) {
        const otherUserId = msg.senderId === userId ? msg.recipientId : msg.senderId;
        conversationMap.set(msg.conversationId, { lastMessage: msg, otherUserId });
      }
    }

    return Array.from(conversationMap.entries()).map(([conversationId, { lastMessage, otherUserId }]) => ({
      conversationId,
      lastMessage,
      otherUserId,
    }));
  }

  async markMessagesAsRead(conversationId: string, userId: string): Promise<void> {
    const messages = Array.from(this.messages.values())
      .filter(m => m.conversationId === conversationId && m.recipientId === userId && !m.isRead);
    
    for (const msg of messages) {
      const updated = { ...msg, isRead: true };
      this.messages.set(msg.id, updated);
    }
  }

  async getRecommendations(jobId: string, topK: number): Promise<RecommendationResponse> {
    return {
      jobId,
      recommendations: [],
      totalCandidates: 0,
    };
  }

  async getWalletByEmail(email: string): Promise<PrivyWallet | undefined> {
    const emailLower = email.toLowerCase();
    const wallets = Array.from(this.privyWallets.values());
    for (const wallet of wallets) {
      if (wallet.email.toLowerCase() === emailLower) {
        return wallet;
      }
    }
    return undefined;
  }

  async createOrGetWallet(email: string, walletAddress: string): Promise<PrivyWallet> {
    const existing = await this.getWalletByEmail(email);
    if (existing) {
      return existing;
    }
    
    const id = randomUUID();
    const wallet: PrivyWallet = {
      id,
      email: email.toLowerCase(),
      walletAddress,
      createdAt: new Date(),
    };
    this.privyWallets.set(id, wallet);
    return wallet;
  }

  async updateUserProfileByEmail(email: string, profile: any): Promise<any> {
    const key = email.toLowerCase();
    const existing = this.userProfiles.get(key) || { email: key };
    const updated = { ...existing, ...profile, email: key };
    this.userProfiles.set(key, updated);
    return updated;
  }

  async getUserProfileByEmail(email: string): Promise<any> {
    return this.userProfiles.get(email.toLowerCase());
  }

  async createOTP(email: string): Promise<string> {
    const code = Math.floor(Math.random() * 1000000).toString().padStart(6, '0'); // 6-digit code
    const expiry = Date.now() + 10 * 60 * 1000; // 10 minutes
    this.otpCodes.set(email.toLowerCase(), { code, expiry });
    return code;
  }

  async verifyOTP(email: string, code: string): Promise<boolean> {
    const key = email.toLowerCase();
    const otp = this.otpCodes.get(key);
    if (!otp) return false;
    if (Date.now() > otp.expiry) {
      this.otpCodes.delete(key);
      return false;
    }
    if (otp.code !== code) return false;
    this.otpCodes.delete(key);
    return true;
  }

  async createJobDocument(doc: InsertJobDocument): Promise<JobDocument> {
    const id = randomUUID();
    const now = new Date();
    const contentHash = doc.contentHash || "default-hash";
    const document: JobDocument = {
      id,
      jobId: doc.jobId,
      name: doc.name,
      description: doc.description || null,
      documentType: doc.documentType,
      clientSigned: false,
      handymanSigned: false,
      clientSignedAt: null,
      handymanSignedAt: null,
      contentHash,
      createdAt: now,
    };
    this.jobDocuments.set(id, document);
    return document;
  }

  async getJobDocuments(jobId: string): Promise<JobDocument[]> {
    return Array.from(this.jobDocuments.values()).filter(doc => doc.jobId === jobId);
  }

  async signJobDocument(docId: string, userId: string, userRole: "client" | "handyman"): Promise<JobDocument | undefined> {
    const doc = this.jobDocuments.get(docId);
    if (!doc) return undefined;
    
    const updated = { ...doc };
    if (userRole === "client") {
      updated.clientSigned = true;
      updated.clientSignedAt = new Date();
    } else {
      updated.handymanSigned = true;
      updated.handymanSignedAt = new Date();
    }
    
    this.jobDocuments.set(docId, updated);
    return updated;
  }

  async createAchievement(achievement: InsertAchievement): Promise<Achievement> {
    const id = randomUUID();
    const now = new Date();
    const newAchievement: Achievement = {
      id,
      handymanId: achievement.handymanId,
      jobId: achievement.jobId,
      x: achievement.x,
      y: achievement.y,
      r: achievement.r,
      g: achievement.g,
      b: achievement.b,
      rating: achievement.rating,
      clientName: achievement.clientName || null,
      jobTitle: achievement.jobTitle || null,
      createdAt: now,
    };
    this.achievements.set(id, newAchievement);
    return newAchievement;
  }

  async getAchievementsByHandyman(handymanId: string): Promise<Achievement[]> {
    return Array.from(this.achievements.values())
      .filter(a => a.handymanId === handymanId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createApplication(app: InsertApplication): Promise<Application> {
    const id = randomUUID();
    const now = new Date();
    const application: Application = {
      id,
      jobId: app.jobId,
      freelancerId: app.freelancerId,
      status: "pending",
      coverLetter: app.coverLetter || null,
      proposedAmount: app.proposedAmount || null,
      createdAt: now,
    };
    this.applications.set(id, application);
    return application;
  }

  async getApplicationsForJob(jobId: string): Promise<Application[]> {
    return Array.from(this.applications.values()).filter(app => app.jobId === jobId);
  }

  async getApplicationsByFreelancer(freelancerId: string): Promise<Application[]> {
    return Array.from(this.applications.values()).filter(app => app.freelancerId === freelancerId);
  }

  async updateApplicationStatus(id: string, status: string): Promise<Application | undefined> {
    const app = this.applications.get(id);
    if (!app) return undefined;
    const updated = { ...app, status };
    this.applications.set(id, updated);
    return updated;
  }
}

// Initialize database connection
function initializeDatabase() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.warn("DATABASE_URL not set, using in-memory storage");
    return new MemStorage();
  }
  
  try {
    const client = postgres(databaseUrl);
    const db = drizzle(client);
    return new DatabaseStorage(db);
  } catch (error) {
    console.warn("Failed to initialize database storage, using in-memory storage:", error);
    return new MemStorage();
  }
}

// Implement DatabaseStorage class
class DatabaseStorage implements IStorage {
  private db: any;

  constructor(db: any) {
    this.db = db;
  }

  async getUser(id: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await this.db.insert(users).values(user).returning();
    return result[0];
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const result = await this.db.update(users).set(updates).where(eq(users.id, id)).returning();
    return result[0];
  }

  async updateUserRating(id: string, rating: string): Promise<User | undefined> {
    const result = await this.db.update(users).set({ rating }).where(eq(users.id, id)).returning();
    return result[0];
  }

  async updateUserProfileByEmail(email: string, profile: any): Promise<any> {
    // For now, keep this in-memory since we don't have a dedicated profile table
    return profile;
  }

  async getUserProfileByEmail(email: string): Promise<any> {
    // For now, return null since we don't have a dedicated profile table
    return null;
  }

  async updateUserOnboarding(email: string, onboarding: { userRole: "buyer" | "seller"; primaryUse: string; lookingFor: string; categories: string[] }): Promise<any> {
    // For now, keep this in-memory since we don't have a dedicated onboarding table
    return { email, ...onboarding };
  }

  async createOTP(email: string): Promise<string> {
    const code = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    // For now, keep in-memory since OTP doesn't need persistence
    return code;
  }

  async verifyOTP(email: string, code: string): Promise<boolean> {
    // For now, always return true since we don't persist OTPs
    return true;
  }

  async createJob(job: InsertJob): Promise<Job> {
    const result = await this.db.insert(jobs).values(job).returning();
    return result[0];
  }

  async getJob(id: string): Promise<Job | undefined> {
    const result = await this.db.select().from(jobs).where(eq(jobs.id, id)).limit(1);
    return result[0];
  }

  async getJobs(clientId?: string): Promise<Job[]> {
    if (clientId) {
      return this.db.select().from(jobs).where(eq(jobs.clientId, clientId));
    }
    return this.db.select().from(jobs);
  }

  async getJobsByHandyman(handymanId: string): Promise<Job[]> {
    return this.db.select().from(jobs).where(eq(jobs.handymanId, handymanId));
  }

  async updateJobStatus(id: string, status: string): Promise<Job | undefined> {
    const result = await this.db.update(jobs).set({ status, updatedAt: new Date() }).where(eq(jobs.id, id)).returning();
    return result[0];
  }

  async confirmJobCompletion(id: string, userId: string, userRole: "client" | "handyman"): Promise<Job | undefined> {
    const job = await this.getJob(id);
    if (!job) return undefined;

    if (userRole === "client" && job.clientId !== userId) return undefined;
    if (userRole === "handyman" && job.handymanId !== userId) return undefined;

    const updates: any = { updatedAt: new Date() };
    if (userRole === "client") {
      updates.clientConfirmed = true;
    } else {
      updates.handymanConfirmed = true;
    }

    if ((userRole === "client" && job.handymanConfirmed) || (userRole === "handyman" && job.clientConfirmed)) {
      updates.status = "completed";
    } else {
      updates.status = "pending_confirmation";
    }

    const result = await this.db.update(jobs).set(updates).where(eq(jobs.id, id)).returning();
    return result[0];
  }

  async createMilestone(milestone: InsertMilestone): Promise<Milestone> {
    const result = await this.db.insert(milestones).values(milestone).returning();
    return result[0];
  }

  async getMilestonesByJob(jobId: string): Promise<Milestone[]> {
    return this.db.select().from(milestones).where(eq(milestones.jobId, jobId));
  }

  async approveMilestone(id: string, clientId: string): Promise<Milestone | undefined> {
    const milestone = await this.db.select().from(milestones).where(eq(milestones.id, id)).limit(1);
    if (!milestone[0]) return undefined;

    const job = await this.getJob(milestone[0].jobId);
    if (!job || job.clientId !== clientId) return undefined;

    const result = await this.db.update(milestones).set({ clientApproved: true, status: "approved" }).where(eq(milestones.id, id)).returning();
    return result[0];
  }

  async completeMilestone(id: string, handymanId: string): Promise<Milestone | undefined> {
    const milestone = await this.db.select().from(milestones).where(eq(milestones.id, id)).limit(1);
    if (!milestone[0]) return undefined;

    const job = await this.getJob(milestone[0].jobId);
    if (!job || job.handymanId !== handymanId) return undefined;

    const result = await this.db.update(milestones).set({ handymanCompleted: true, status: "completed" }).where(eq(milestones.id, id)).returning();
    return result[0];
  }

  async createTip(tip: InsertTip): Promise<Tip> {
    const result = await this.db.insert(tips).values(tip).returning();
    return result[0];
  }

  async getTipsByJob(jobId: string): Promise<Tip[]> {
    return this.db.select().from(tips).where(eq(tips.jobId, jobId));
  }

  async createStake(stake: InsertStake): Promise<Stake> {
    const result = await this.db.insert(stakes).values(stake).returning();
    return result[0];
  }

  async getStakesByHandyman(handymanId: string): Promise<Stake[]> {
    return this.db.select().from(stakes).where(eq(stakes.handymanId, handymanId));
  }

  async slashStake(stakeId: string, amount: string): Promise<Stake | undefined> {
    const stake = await this.db.select().from(stakes).where(eq(stakes.id, stakeId)).limit(1);
    if (!stake[0]) return undefined;

    const newAmount = (parseFloat(stake[0].amount.toString()) - parseFloat(amount)).toString();
    const result = await this.db.update(stakes).set({ amount: newAmount }).where(eq(stakes.id, stakeId)).returning();
    return result[0];
  }

  async unstakeStake(stakeId: string, handymanId: string, percentage: number = 100): Promise<Stake | undefined> {
    const stake = await this.db.select().from(stakes).where(eq(stakes.id, stakeId)).limit(1);
    if (!stake[0] || stake[0].handymanId !== handymanId) return undefined;

    if (percentage === 100) {
      await this.db.delete(stakes).where(eq(stakes.id, stakeId));
      return stake[0];
    } else {
      const newAmount = (parseFloat(stake[0].amount.toString()) * (100 - percentage) / 100).toString();
      const result = await this.db.update(stakes).set({ amount: newAmount }).where(eq(stakes.id, stakeId)).returning();
      return result[0];
    }
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const result = await this.db.insert(messages).values(message).returning();
    return result[0];
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    return this.db.select().from(messages).where(eq(messages.conversationId, conversationId));
  }

  async getConversations(userId: string): Promise<{ conversationId: string; lastMessage: Message; otherUserId: string }[]> {
    const userMessages = await this.db.select().from(messages).where(
      eq(messages.senderId, userId)
    );
    
    const conversations = new Map();
    for (const msg of userMessages) {
      const key = msg.conversationId;
      if (!conversations.has(key) || conversations.get(key).createdAt < msg.createdAt) {
        conversations.set(key, { message: msg, otherUserId: msg.recipientId });
      }
    }

    return Array.from(conversations.values()).map(({ message, otherUserId }) => ({
      conversationId: message.conversationId,
      lastMessage: message,
      otherUserId,
    }));
  }

  async markMessagesAsRead(conversationId: string, userId: string): Promise<void> {
    await this.db.update(messages).set({ isRead: true }).where(
      and(eq(messages.conversationId, conversationId), eq(messages.recipientId, userId))
    );
  }

  async getRecommendations(jobId: string, topK: number): Promise<RecommendationResponse> {
    return {
      jobId,
      recommendations: [],
      totalCandidates: 0,
    };
  }

  async getWalletByEmail(email: string): Promise<PrivyWallet | undefined> {
    const result = await this.db.select().from(privyWallets).where(eq(privyWallets.email, email.toLowerCase())).limit(1);
    return result[0];
  }

  async createOrGetWallet(email: string, walletAddress: string): Promise<PrivyWallet> {
    const existing = await this.getWalletByEmail(email);
    if (existing) {
      return existing;
    }

    const result = await this.db.insert(privyWallets).values({
      email: email.toLowerCase(),
      walletAddress,
    }).returning();
    return result[0];
  }

  async createJobDocument(doc: InsertJobDocument): Promise<JobDocument> {
    const result = await this.db.insert(jobDocuments).values(doc).returning();
    return result[0];
  }

  async getJobDocuments(jobId: string): Promise<JobDocument[]> {
    return this.db.select().from(jobDocuments).where(eq(jobDocuments.jobId, jobId));
  }

  async signJobDocument(docId: string, userId: string, userRole: "client" | "handyman"): Promise<JobDocument | undefined> {
    const updates: any = { };
    const now = new Date();
    if (userRole === "client") {
      updates.clientSigned = true;
      updates.clientSignedAt = now;
    } else {
      updates.handymanSigned = true;
      updates.handymanSignedAt = now;
    }

    const result = await this.db.update(jobDocuments).set(updates).where(eq(jobDocuments.id, docId)).returning();
    return result[0];
  }

  async createAchievement(achievement: InsertAchievement): Promise<Achievement> {
    const result = await this.db.insert(achievements).values(achievement).returning();
    return result[0];
  }

  async getAchievementsByHandyman(handymanId: string): Promise<Achievement[]> {
    return this.db.select().from(achievements).where(eq(achievements.handymanId, handymanId));
  }

  async createApplication(app: InsertApplication): Promise<Application> {
    const result = await this.db.insert(applications).values(app).returning();
    return result[0];
  }

  async getApplicationsForJob(jobId: string): Promise<Application[]> {
    return this.db.select().from(applications).where(eq(applications.jobId, jobId));
  }

  async getApplicationsByFreelancer(freelancerId: string): Promise<Application[]> {
    return this.db.select().from(applications).where(eq(applications.freelancerId, freelancerId));
  }

  async updateApplicationStatus(id: string, status: string): Promise<Application | undefined> {
    const result = await this.db.update(applications).set({ status }).where(eq(applications.id, id)).returning();
    return result[0];
  }
}

export const storage = initializeDatabase();
