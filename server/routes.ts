import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage.js";
import { insertJobSchema, insertUserSchema } from "../shared/schema.js";
import { z } from "zod";
import { hashPassword, publicUser, verifyPassword } from "./password.js";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Login. Passwords are stored as scrypt hashes (see password.ts).
  // There are still no sessions or tokens, so this is a demo-grade login.
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
        return res.status(400).json({ error: "Email and password required" });
      }

      const user = await storage.getUserByEmail(email);

      if (!user || !verifyPassword(password, user.password)) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      res.json({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone,
        accessibilityTags: user.accessibilityTags,
        isVerified: user.isVerified
      });
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  });

  // Register. The password is hashed before it is stored.
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);

      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ error: "Email already registered" });
      }

      const user = await storage.createUser({ ...validatedData, password: hashPassword(validatedData.password) });
      res.status(201).json({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone,
        accessibilityTags: user.accessibilityTags,
        isVerified: user.isVerified
      });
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

      if (!updatedJob) {
        return res.status(500).json({ error: "Failed to update job" });
      }

      // Automatically trigger payment processing after job completion
      // In a real system, this would happen asynchronously
      try {
        const paymentResult = {
          jobId: updatedJob.id,
          helperId: updatedJob.helperId,
          requesterId: updatedJob.requesterId,
          amount: updatedJob.price,
          grossAmount: updatedJob.price,
          serviceFee: parseFloat((updatedJob.price * 0.075).toFixed(2)), // 7.5% service fee
          netPaymentToHelper: parseFloat((updatedJob.price - (updatedJob.price * 0.075)).toFixed(2)),
          transactionId: `txn_${Date.now()}_${updatedJob.id}`,
          status: "processed",
          processedAt: new Date()
        };

        // Update job with payment information
        await storage.updateJob(req.params.id, {
          paymentInfo: paymentResult
        });
      } catch (paymentError) {
        console.error("Payment processing error:", paymentError);
        // Don't fail the job completion if payment processing fails
      }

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

  // Update user profile
  app.patch("/api/users/:id", async (req, res) => {
    try {
      const userId = req.params.id;
      const { phone, accessibilityTags } = req.body;

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const updatedUser = await storage.updateUser(userId, { phone, accessibilityTags });
      res.json(updatedUser ? publicUser(updatedUser) : updatedUser);
    } catch (error) {
      res.status(500).json({ error: "Failed to update user profile" });
    }
  });

  // Process payment for completed job
  app.post("/api/payments/process", async (req, res) => {
    try {
      // Everything that matters (who, how much) comes from the stored job,
      // never from the request body: a client-supplied amount or helper id
      // would let anyone mint payments. Job completion already records a
      // payment, so this is idempotent and only fills one in if it is missing.
      const { jobId } = req.body;

      if (typeof jobId !== "string" || !jobId) {
        return res.status(400).json({ error: "jobId is required" });
      }

      const job = await storage.getJob(jobId);
      if (!job || job.status !== "completed" || !job.helperId) {
        return res.status(400).json({ error: "Job must be completed to process payment" });
      }
      if (job.paymentInfo) {
        return res.status(409).json({ error: "Payment already processed", paymentInfo: job.paymentInfo });
      }

      const helperId = job.helperId;
      const requesterId = job.requesterId;
      const amount = job.price;

      // Calculate service fee (5-10% as specified in PRD)
      const serviceFeePercentage = 0.075; // 7.5% as middle ground
      const serviceFee = amount * serviceFeePercentage;
      const helperPayment = amount - serviceFee;

      // In a real system, this would integrate with a payment processor like Stripe
      // For this MVP, we'll just simulate the payment processing
      const paymentResult = {
        jobId,
        helperId,
        requesterId,
        grossAmount: amount,
        serviceFee: parseFloat(serviceFee.toFixed(2)),
        netPaymentToHelper: parseFloat(helperPayment.toFixed(2)),
        transactionId: `txn_${Date.now()}`,
        status: "processed",
        processedAt: new Date()
      };

      // Update job with payment information
      await storage.updateJob(jobId, {
        paymentInfo: paymentResult
      });

      res.json(paymentResult);
    } catch (error) {
      res.status(500).json({ error: "Failed to process payment" });
    }
  });

  return httpServer;
}
