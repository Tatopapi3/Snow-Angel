import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, real, integer, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  password: text("password").notNull(),
  role: text("role").notNull().default("helper"), // "requester" or "helper"
  phone: text("phone"), // For SMS notifications
  accessibilityTags: text("accessibility_tags").array(), // ["wheelchair_user", "elderly", "chronic_pain", "caregiver"]
  isVerified: boolean("is_verified").notNull().default(false), // For manual approval
});

// Define the payment info type separately
export const paymentInfo = {
  jobId: varchar("payment_job_id"),
  helperId: varchar("payment_helper_id"),
  requesterId: varchar("payment_requester_id"),
  grossAmount: real("gross_amount"),
  serviceFee: real("service_fee"),
  netPaymentToHelper: real("net_payment_to_helper"),
  transactionId: varchar("transaction_id"),
  status: text("payment_status"),
  processedAt: timestamp("payment_processed_at"),
};

export const jobs = pgTable("jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requesterId: varchar("requester_id").notNull(),
  helperId: varchar("helper_id"),
  status: text("status").notNull().default("available"), // "available", "claimed", "completed", "cancelled"
  services: text("services").array().notNull(), // ["driveway", "sidewalk", "curb_ramp", "stairs"]
  priorityTags: text("priority_tags").array(), // ["accessibility", "elderly", "urgent"]
  isPriority: boolean("is_priority").notNull().default(false), // For mobility-critical jobs
  price: real("price").notNull(),
  address: text("address").notNull(),
  requesterName: text("requester_name").notNull(),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  notes: text("notes"), // For additional accessibility info
  // Payment information
  paymentInfo: json("payment_info"), // Store payment details as JSON
});

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  name: true,
  password: true,
  role: true,
  phone: true,
  accessibilityTags: true,
});

export const insertJobSchema = createInsertSchema(jobs).omit({
  id: true,
  helperId: true,
  status: true,
  createdAt: true,
  completedAt: true,
  paymentInfo: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof jobs.$inferSelect;

export const serviceOptions = [
  { id: "driveway", label: "Driveway", icon: "home" },
  { id: "sidewalk", label: "Sidewalk", icon: "footprints" },
  { id: "curb_ramp", label: "Curb Ramp", icon: "ramp" },
  { id: "stairs", label: "Stairs", icon: "stairs" },
] as const;

export type ServiceType = typeof serviceOptions[number]["id"];

export const priorityTagOptions = [
  { id: "accessibility", label: "♿ Accessibility Priority", icon: "wheelchair" },
  { id: "elderly", label: "🧓 Elderly", icon: "user" },
  { id: "urgent", label: "⏱ Urgent", icon: "clock" },
] as const;

export type PriorityTagType = typeof priorityTagOptions[number]["id"];
