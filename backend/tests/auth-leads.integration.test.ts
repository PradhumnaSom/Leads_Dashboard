import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import app from "../src/app";
import { Lead } from "../src/models/Lead";
import { User } from "../src/models/User";

interface AuthResult {
  token: string;
  userId: string;
}

const registerSalesAndLogin = async (suffix: string): Promise<AuthResult> => {
  const email = `sales-${suffix}@example.com`;
  const password = "Sales1234";

  const register = await request(app)
    .post("/api/v1/auth/register")
    .send({
      name: `Sales ${suffix}`,
      email,
      password
    });

  expect(register.status).toBe(201);
  expect(register.body.data.user.role).toBe("sales");

  const login = await request(app).post("/api/v1/auth/login").send({ email, password });
  expect(login.status).toBe(200);

  return {
    token: login.body.data.token,
    userId: login.body.data.user._id as string
  };
};

describe("Auth + Leads integration", () => {
  let mongoServer: MongoMemoryServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  afterEach(async () => {
    await Promise.all([User.deleteMany({}), Lead.deleteMany({})]);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it("blocks public admin registration by default", async () => {
    const response = await request(app).post("/api/v1/auth/register").send({
      name: "Admin Attempt",
      email: "admin-attempt@example.com",
      password: "Admin1234",
      role: "admin"
    });

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Public admin registration is disabled");
  });

  it("allows sales user to create and query only owned leads", async () => {
    const sales = await registerSalesAndLogin("one");

    const create = await request(app)
      .post("/api/v1/leads")
      .set("Authorization", `Bearer ${sales.token}`)
      .send({
        name: "  Priya   Rao  ",
        email: "  PRIYA@example.com  ",
        status: "New",
        source: "Website"
      });

    expect(create.status).toBe(201);
    expect(create.body.data.name).toBe("Priya Rao");
    expect(create.body.data.email).toBe("priya@example.com");

    const list = await request(app)
      .get("/api/v1/leads")
      .query({ search: "priya", page: 1, limit: 10, sort: "latest" })
      .set("Authorization", `Bearer ${sales.token}`);

    expect(list.status).toBe(200);
    expect(Array.isArray(list.body.data)).toBe(true);
    expect(list.body.data).toHaveLength(1);
    expect(list.body.meta.total).toBe(1);

    const deniedDelete = await request(app)
      .delete(`/api/v1/leads/${create.body.data._id as string}`)
      .set("Authorization", `Bearer ${sales.token}`);

    expect(deniedDelete.status).toBe(403);
  });

  it("allows admin to view all leads and delete any lead", async () => {
    const sales = await registerSalesAndLogin("two");

    const created = await request(app)
      .post("/api/v1/leads")
      .set("Authorization", `Bearer ${sales.token}`)
      .send({
        name: "Noah Carter",
        email: "noah@example.com",
        status: "Contacted",
        source: "Referral"
      });

    expect(created.status).toBe(201);

    await User.create({
      name: "System Admin",
      email: "system-admin@example.com",
      password: "Admin1234",
      role: "admin"
    });

    const adminLogin = await request(app).post("/api/v1/auth/login").send({
      email: "system-admin@example.com",
      password: "Admin1234"
    });

    expect(adminLogin.status).toBe(200);
    const adminToken = adminLogin.body.data.token as string;

    const adminList = await request(app)
      .get("/api/v1/leads")
      .query({ page: 1, limit: 10, sort: "latest" })
      .set("Authorization", `Bearer ${adminToken}`);

    expect(adminList.status).toBe(200);
    expect(adminList.body.meta.total).toBe(1);

    const remove = await request(app)
      .delete(`/api/v1/leads/${created.body.data._id as string}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(remove.status).toBe(200);

    const afterDelete = await request(app)
      .get("/api/v1/leads")
      .query({ page: 1, limit: 10, sort: "latest" })
      .set("Authorization", `Bearer ${adminToken}`);

    expect(afterDelete.status).toBe(200);
    expect(afterDelete.body.meta.total).toBe(0);
  });
});
