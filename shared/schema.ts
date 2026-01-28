import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, real, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  password: text("password").notNull(),
  role: text("role").notNull().default("helper"), // "requester" or "helper"
});

export const jobs = pgTable("jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requesterId: varchar("requester_id").notNull(),
  helperId: varchar("helper_id"),
  status: text("status").notNull().default("available"), // "available", "claimed", "completed"
  services: text("services").array().notNull(), // ["driveway", "sidewalk", "walkway", "stairs", "generator"]
  isPriority: boolean("is_priority").notNull().default(false),
  price: real("price").notNull(),
  address: text("address").notNull(),
  requesterName: text("requester_name").notNull(),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  name: true,
  password: true,
  role: true,
});

export const insertJobSchema = createInsertSchema(jobs).pick({
  requesterId: true,
  services: true,
  isPriority: true,
  price: true,
  address: true,
  requesterName: true,
  lat: true,
  lng: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof jobs.$inferSelect;

export const serviceOptions = [
  { id: "driveway", label: "Driveway", icon: "home" },
  { id: "sidewalk", label: "Sidewalk", icon: "footprints" },
  { id: "walkway", label: "Walkway", icon: "route" },
  { id: "stairs", label: "Stairs", icon: "stairs" },
  { id: "generator", label: "Generator Access", icon: "zap" },
] as const;

export type ServiceType = typeof serviceOptions[number]["id"];
