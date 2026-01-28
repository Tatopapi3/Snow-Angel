import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertJobSchema, insertUserSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Simple login (demo - no real password hashing for MVP)
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password required" });
      }

      const user = await storage.getUserByEmail(email);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      res.json({ id: user.id, email: user.email, name: user.name, role: user.role });
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  });

  // Simple register (demo - no real password hashing for MVP)
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ error: "Email already registered" });
      }

      const user = await storage.createUser(validatedData);
      res.status(201).json({ id: user.id, email: user.email, name: user.name, role: user.role });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid user data", details: error.errors });
      }
      res.status(500).json({ error: "Registration failed" });
    }
  });

  // Get all jobs
  app.get("/api/jobs", async (req, res) => {
    try {
      const jobs = await storage.getJobs();
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch jobs" });
    }
  });

  // Get a specific job
  app.get("/api/jobs/:id", async (req, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }
      res.json(job);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch job" });
    }
  });

  // Create a new job
  app.post("/api/jobs", async (req, res) => {
    try {
      const validatedData = insertJobSchema.parse(req.body);
      const job = await storage.createJob(validatedData);
      res.status(201).json(job);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid job data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create job" });
    }
  });

  // Claim a job (helper takes the job)
  app.patch("/api/jobs/:id/claim", async (req, res) => {
    try {
      const { helperId } = req.body;
      
      if (!helperId) {
        return res.status(400).json({ error: "Helper ID is required" });
      }

      const job = await storage.getJob(req.params.id);
      
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }

      if (job.status !== "available") {
        return res.status(400).json({ error: "Job is no longer available" });
      }

      const updatedJob = await storage.updateJob(req.params.id, {
        helperId,
        status: "claimed",
      });

      res.json(updatedJob);
    } catch (error) {
      res.status(500).json({ error: "Failed to claim job" });
    }
  });

  // Complete a job
  app.patch("/api/jobs/:id/complete", async (req, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }

      if (job.status !== "claimed") {
        return res.status(400).json({ error: "Job must be claimed before completing" });
      }

      const updatedJob = await storage.updateJob(req.params.id, {
        status: "completed",
      });

      res.json(updatedJob);
    } catch (error) {
      res.status(500).json({ error: "Failed to complete job" });
    }
  });

  // Get jobs by requester
  app.get("/api/users/:userId/jobs/requested", async (req, res) => {
    try {
      const jobs = await storage.getJobsByRequesterId(req.params.userId);
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch jobs" });
    }
  });

  // Get jobs by helper
  app.get("/api/users/:userId/jobs/helping", async (req, res) => {
    try {
      const jobs = await storage.getJobsByHelperId(req.params.userId);
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch jobs" });
    }
  });

  return httpServer;
}
