import { type User, type InsertUser, type Job, type InsertJob } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getJobs(): Promise<Job[]>;
  getJob(id: string): Promise<Job | undefined>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: string, updates: Partial<Job>): Promise<Job | undefined>;
  getJobsByRequesterId(requesterId: string): Promise<Job[]>;
  getJobsByHelperId(helperId: string): Promise<Job[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private jobs: Map<string, Job>;

  constructor() {
    this.users = new Map();
    this.jobs = new Map();
    
    // Seed with demo data
    this.seedDemoData();
  }

  private seedDemoData() {
    // Create demo users
    const requester1: User = {
      id: "demo-user-1",
      email: "mrs.thompson@example.com",
      name: "Mrs. Thompson",
      password: "demo123",
      role: "requester",
    };
    
    const requester2: User = {
      id: "demo-user-2",
      email: "mr.johnson@example.com",
      name: "Mr. Johnson",
      password: "demo123",
      role: "requester",
    };

    const helper1: User = {
      id: "demo-helper-1",
      email: "helper@example.com",
      name: "Alex Helper",
      password: "demo123",
      role: "helper",
    };

    this.users.set(requester1.id, requester1);
    this.users.set(requester2.id, requester2);
    this.users.set(helper1.id, helper1);

    // Create demo jobs
    const jobs: Job[] = [
      {
        id: randomUUID(),
        requesterId: "demo-user-1",
        helperId: null,
        status: "available",
        services: ["driveway", "sidewalk"],
        isPriority: true,
        price: 45,
        address: "123 Maple Street, Boston, MA 02101",
        requesterName: "Mrs. Thompson",
        lat: 37.7749 + 0.01,
        lng: -122.4194 + 0.005,
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        requesterId: "demo-user-2",
        helperId: null,
        status: "available",
        services: ["walkway", "stairs"],
        isPriority: false,
        price: 25,
        address: "456 Oak Avenue, Boston, MA 02102",
        requesterName: "Mr. Johnson",
        lat: 37.7749 - 0.008,
        lng: -122.4194 - 0.012,
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        requesterId: "demo-user-1",
        helperId: null,
        status: "available",
        services: ["generator"],
        isPriority: true,
        price: 60,
        address: "789 Pine Road, Boston, MA 02103",
        requesterName: "Mrs. Thompson",
        lat: 37.7749 + 0.02,
        lng: -122.4194 - 0.015,
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        requesterId: "demo-user-2",
        helperId: null,
        status: "available",
        services: ["driveway"],
        isPriority: false,
        price: 30,
        address: "321 Elm Street, Boston, MA 02104",
        requesterName: "Mr. Johnson",
        lat: 37.7749 - 0.015,
        lng: -122.4194 + 0.02,
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        requesterId: "demo-user-1",
        helperId: null,
        status: "available",
        services: ["sidewalk", "walkway", "stairs"],
        isPriority: false,
        price: 55,
        address: "654 Birch Lane, Boston, MA 02105",
        requesterName: "Mrs. Thompson",
        lat: 37.7749 + 0.005,
        lng: -122.4194 + 0.018,
        createdAt: new Date(),
      },
    ];

    jobs.forEach((job) => this.jobs.set(job.id, job));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      role: insertUser.role || "helper",
    };
    this.users.set(id, user);
    return user;
  }

  async getJobs(): Promise<Job[]> {
    return Array.from(this.jobs.values()).sort((a, b) => {
      const aTime = a.createdAt?.getTime() || 0;
      const bTime = b.createdAt?.getTime() || 0;
      return bTime - aTime;
    });
  }

  async getJob(id: string): Promise<Job | undefined> {
    return this.jobs.get(id);
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const id = randomUUID();
    const job: Job = {
      ...insertJob,
      id,
      helperId: null,
      status: "available",
      isPriority: insertJob.isPriority ?? false,
      createdAt: new Date(),
    };
    this.jobs.set(id, job);
    return job;
  }

  async updateJob(id: string, updates: Partial<Job>): Promise<Job | undefined> {
    const job = this.jobs.get(id);
    if (!job) return undefined;
    
    const updatedJob = { ...job, ...updates };
    this.jobs.set(id, updatedJob);
    return updatedJob;
  }

  async getJobsByRequesterId(requesterId: string): Promise<Job[]> {
    return Array.from(this.jobs.values()).filter(
      (job) => job.requesterId === requesterId
    );
  }

  async getJobsByHelperId(helperId: string): Promise<Job[]> {
    return Array.from(this.jobs.values()).filter(
      (job) => job.helperId === helperId
    );
  }
}

export const storage = new MemStorage();
