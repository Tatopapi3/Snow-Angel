import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import express from "express";
import { registerRoutes } from "../server/routes.js";
import { hashPassword, verifyPassword } from "../server/password.js";

let server: Server;
let base = "";

async function call(method: string, path: string, body?: unknown) {
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, json: await res.json().catch(() => null) };
}

before(async () => {
  const app = express();
  app.use(express.json());
  server = createServer(app);
  await registerRoutes(server, app);
  await new Promise<void>((resolve) => server.listen(0, resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(() => new Promise<void>((resolve) => server.close(() => resolve())));

describe("password hashing", () => {
  it("round-trips and never stores plaintext", () => {
    const stored = hashPassword("hunter2");
    assert.ok(stored.startsWith("scrypt$"));
    assert.ok(!stored.includes("hunter2"));
    assert.equal(verifyPassword("hunter2", stored), true);
    assert.equal(verifyPassword("wrong", stored), false);
  });
  it("salts every hash", () => {
    assert.notEqual(hashPassword("same"), hashPassword("same"));
  });
  it("rejects malformed stored values instead of throwing", () => {
    assert.equal(verifyPassword("x", "demo123"), false);
    assert.equal(verifyPassword("x", ""), false);
  });
});

describe("auth", () => {
  it("logs in a seeded demo user without leaking the hash", async () => {
    const r = await call("POST", "/api/auth/login", { email: "helper@example.com", password: "demo123" });
    assert.equal(r.status, 200);
    assert.equal(r.json.email, "helper@example.com");
    assert.equal("password" in r.json, false);
  });
  it("rejects a wrong password and non-string input", async () => {
    assert.equal((await call("POST", "/api/auth/login", { email: "helper@example.com", password: "nope" })).status, 401);
    assert.equal((await call("POST", "/api/auth/login", { email: { $ne: 1 }, password: ["x"] })).status, 400);
  });
  it("registers, then logs in with the new password", async () => {
    const email = `new-${Date.now()}@example.com`;
    const reg = await call("POST", "/api/auth/register", { email, name: "New User", password: "s3cret-pass", role: "helper" });
    assert.equal(reg.status, 201);
    assert.equal("password" in reg.json, false);
    assert.equal((await call("POST", "/api/auth/login", { email, password: "s3cret-pass" })).status, 200);
    assert.equal((await call("POST", "/api/auth/login", { email, password: "S3CRET-PASS" })).status, 401);
    assert.equal((await call("POST", "/api/auth/register", { email, name: "Dup", password: "x", role: "helper" })).status, 400);
  });
  it("profile update does not return the password hash", async () => {
    const r = await call("PATCH", "/api/users/demo-helper-1", { phone: "+15550000000" });
    assert.equal(r.status, 200);
    assert.equal(r.json.phone, "+15550000000");
    assert.equal("password" in r.json, false);
  });
});

describe("job lifecycle and payments", () => {
  const newJob = { requesterId: "demo-user-1", services: ["driveway"], price: 40, address: "1 Test St", lat: 40.7, lng: -74.0, requesterName: "Mrs. Thompson" };

  it("rejects invalid jobs", async () => {
    assert.equal((await call("POST", "/api/jobs", { price: "free" })).status, 400);
  });

  it("claims, completes, and pays from the stored price (7.5% fee)", async () => {
    const created = await call("POST", "/api/jobs", newJob);
    assert.equal(created.status, 201);
    const id = created.json.id;

    assert.equal((await call("PATCH", `/api/jobs/${id}/complete`)).status, 400, "cannot complete an unclaimed job");
    assert.equal((await call("PATCH", `/api/jobs/${id}/claim`, { helperId: "demo-helper-1" })).status, 200);
    assert.equal((await call("PATCH", `/api/jobs/${id}/claim`, { helperId: "someone-else" })).status, 400, "cannot double-claim");

    const done = await call("PATCH", `/api/jobs/${id}/complete`);
    assert.equal(done.status, 200);

    const job = (await call("GET", `/api/jobs/${id}`)).json;
    assert.equal(job.paymentInfo.grossAmount, 40);
    assert.equal(job.paymentInfo.serviceFee, 3);
    assert.equal(job.paymentInfo.netPaymentToHelper, 37);
  });

  it("payments endpoint ignores client-supplied amounts and is idempotent", async () => {
    const id = (await call("POST", "/api/jobs", newJob)).json.id;
    await call("PATCH", `/api/jobs/${id}/claim`, { helperId: "demo-helper-1" });
    // Not completed yet: refused even with a made-up amount.
    assert.equal((await call("POST", "/api/payments/process", { jobId: id, helperId: "evil", requesterId: "evil", amount: 99999 })).status, 400);
    await call("PATCH", `/api/jobs/${id}/complete`);
    // Completion already recorded a payment: a second attempt is a conflict, not a new payment.
    const again = await call("POST", "/api/payments/process", { jobId: id, helperId: "evil", requesterId: "evil", amount: 99999 });
    assert.equal(again.status, 409);
    assert.equal((await call("GET", `/api/jobs/${id}`)).json.paymentInfo.grossAmount, 40);
  });
});
