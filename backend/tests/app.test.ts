import request from "supertest";
import app from "../src/app";
import { signToken } from "../src/utils/jwt";

describe("Backend API basics", () => {
  it("returns health response", async () => {
    const response = await request(app).get("/api/v1/health");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Backend is healthy");
  });

  it("returns 404 for unknown route", async () => {
    const response = await request(app).get("/api/v1/missing-route");

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Route not found");
  });

  it("protects leads endpoint when auth token is missing", async () => {
    const response = await request(app).get("/api/v1/leads");

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Authentication token missing");
  });

  it("validates registration payload before handler execution", async () => {
    const response = await request(app).post("/api/v1/auth/register").send({
      name: "A",
      email: "not-email",
      password: "weak"
    });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed");
  });

  it("rejects invalid lead id format early", async () => {
    const token = signToken({ userId: "507f1f77bcf86cd799439011", role: "sales" });
    const response = await request(app)
      .get("/api/v1/leads/not-a-valid-object-id")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
  });
});
