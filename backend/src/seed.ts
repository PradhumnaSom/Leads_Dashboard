import mongoose from "mongoose";
import { connectDb } from "./config/db";
import { Lead } from "./models/Lead";
import { User } from "./models/User";

const seed = async (): Promise<void> => {
  await connectDb();

  await Promise.all([User.deleteMany({}), Lead.deleteMany({})]);

  const admin = await User.create({
    name: "System Admin",
    email: "admin@smartleads.com",
    password: "Admin1234",
    role: "admin"
  });

  const sales = await User.create({
    name: "Sales User",
    email: "sales@smartleads.com",
    password: "Sales1234",
    role: "sales"
  });

  await Lead.insertMany([
    {
      name: "Aarav Sharma",
      email: "aarav@example.com",
      status: "New",
      source: "Website",
      createdBy: sales._id
    },
    {
      name: "Mia Johnson",
      email: "mia@example.com",
      status: "Contacted",
      source: "Instagram",
      createdBy: sales._id
    },
    {
      name: "Noah Williams",
      email: "noah@example.com",
      status: "Qualified",
      source: "Referral",
      createdBy: admin._id
    }
  ]);

  // eslint-disable-next-line no-console
  console.log("Seed complete");
  // eslint-disable-next-line no-console
  console.log("Admin: admin@smartleads.com / Admin1234");
  // eslint-disable-next-line no-console
  console.log("Sales: sales@smartleads.com / Sales1234");

  await mongoose.disconnect();
};

seed().catch(async (error) => {
  // eslint-disable-next-line no-console
  console.error("Seed failed", error);
  await mongoose.disconnect();
  process.exit(1);
});
