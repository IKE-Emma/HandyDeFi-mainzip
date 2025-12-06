import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, boolean, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email"),
  phone: text("phone"),
  location: text("location"),
  role: varchar("role").notNull().default("client"), // 'client' or 'handyman'
  stakedAmount: decimal("staked_amount", { precision: 18, scale: 8 }).notNull().default("0"),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  onboardingCompleted: boolean("onboarding_completed").notNull().default(false),
  primaryUse: text("primary_use"), // 'main_job', 'side_project', 'personal'
  lookingFor: text("looking_for"), // 'start_project', 'specific_service', 'exploring'
  categories: text("categories").array(), // selected service categories
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const jobs = pgTable("jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull(),
  handymanId: varchar("handyman_id"),
  title: text("title").notNull(),
  description: text("description"),
  amount: decimal("amount", { precision: 18, scale: 8 }).notNull(),
  currency: varchar("currency").notNull().default("USDC"), // MOVE, USDC, WEUSD
  status: varchar("status").notNull().default("posted"),
  clientConfirmed: boolean("client_confirmed").notNull().default(false),
  handymanConfirmed: boolean("handyman_confirmed").notNull().default(false),
  totalTips: decimal("total_tips", { precision: 18, scale: 8 }).notNull().default("0"),
  escrowId: varchar("escrow_id"), // Movement Network escrow contract ID
  escrowAddress: text("escrow_address"), // Smart contract address holding funds
  contractStatus: varchar("contract_status").default("pending"), // pending, locked, released, refunded
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

export const milestones = pgTable("milestones", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  amount: decimal("amount", { precision: 18, scale: 8 }).notNull(),
  status: varchar("status").notNull().default("pending"),
  clientApproved: boolean("client_approved").notNull().default(false),
  handymanCompleted: boolean("handyman_completed").notNull().default(false),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const tips = pgTable("tips", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull(),
  senderId: varchar("sender_id").notNull(),
  amount: decimal("amount", { precision: 18, scale: 8 }).notNull(),
  message: text("message"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const stakes = pgTable("stakes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  handymanId: varchar("handyman_id").notNull(),
  amount: decimal("amount", { precision: 18, scale: 8 }).notNull(),
  status: varchar("status").notNull().default("active"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").notNull(),
  recipientId: varchar("recipient_id").notNull(),
  content: text("content").notNull(),
  encryptedContent: text("encrypted_content").notNull(),
  conversationId: varchar("conversation_id").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const privyWallets = pgTable("privy_wallets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  walletAddress: text("wallet_address").notNull(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const jobDocuments = pgTable("job_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  documentType: varchar("document_type").notNull().default("agreement"), // 'agreement', 'terms', 'specification'
  clientSigned: boolean("client_signed").notNull().default(false),
  handymanSigned: boolean("handyman_signed").notNull().default(false),
  clientSignedAt: timestamp("client_signed_at"),
  handymanSignedAt: timestamp("handyman_signed_at"),
  contentHash: text("content_hash").notNull(), // SHA256 hash of document content
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  handymanId: varchar("handyman_id").notNull(),
  jobId: varchar("job_id").notNull(),
  x: integer("x").notNull(), // 0-99
  y: integer("y").notNull(), // 0-99
  r: integer("r").notNull(), // red 0-255
  g: integer("g").notNull(), // green 0-255
  b: integer("b").notNull(), // blue 0-255
  rating: integer("rating").notNull(), // 1-5 stars
  clientName: text("client_name"),
  jobTitle: text("job_title"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const applications = pgTable("applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull(),
  freelancerId: varchar("freelancer_id").notNull(),
  status: varchar("status").notNull().default("pending"), // pending, accepted, rejected
  coverLetter: text("cover_letter"),
  proposedAmount: decimal("proposed_amount", { precision: 18, scale: 8 }),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  role: true,
});

export const insertJobSchema = createInsertSchema(jobs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  clientConfirmed: true,
  handymanConfirmed: true,
  totalTips: true,
});

export const insertMilestoneSchema = createInsertSchema(milestones).omit({
  id: true,
  createdAt: true,
  clientApproved: true,
  handymanCompleted: true,
});

export const insertTipSchema = createInsertSchema(tips).omit({
  id: true,
  createdAt: true,
});

export const insertStakeSchema = createInsertSchema(stakes).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
  isRead: true,
});

export const insertJobDocumentSchema = createInsertSchema(jobDocuments).omit({
  id: true,
  createdAt: true,
  clientSigned: true,
  handymanSigned: true,
  clientSignedAt: true,
  handymanSignedAt: true,
});

export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
  createdAt: true,
});

export const insertApplicationSchema = createInsertSchema(applications).omit({
  id: true,
  createdAt: true,
  status: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof jobs.$inferSelect;
export type InsertMilestone = z.infer<typeof insertMilestoneSchema>;
export type Milestone = typeof milestones.$inferSelect;
export type InsertTip = z.infer<typeof insertTipSchema>;
export type Tip = typeof tips.$inferSelect;
export type InsertStake = z.infer<typeof insertStakeSchema>;
export type Stake = typeof stakes.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;
export type PrivyWallet = typeof privyWallets.$inferSelect;
export type InsertPrivyWallet = {
  email: string;
  walletAddress: string;
};
export type InsertJobDocument = z.infer<typeof insertJobDocumentSchema>;
export type JobDocument = typeof jobDocuments.$inferSelect;
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type Achievement = typeof achievements.$inferSelect;
export type InsertApplication = z.infer<typeof insertApplicationSchema>;
export type Application = typeof applications.$inferSelect;

// Recommendation types for ML recommender
export type Recommendation = {
  handymanId: string;
  score: number;
  explanation: string;
  handymanRating: string;
};

export type RecommendationResponse = {
  jobId: string;
  recommendations: Recommendation[];
  totalCandidates: number;
};
