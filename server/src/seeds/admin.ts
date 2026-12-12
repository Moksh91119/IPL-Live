import "dotenv/config";

import mongoose from "mongoose";
import argon2 from "argon2";

import { connectDatabase } from "../config/database.js";
import { User } from "../models/User.js";

async function seedAdmin() {
  try {
    const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!username || !password || password.length < 12) {
      throw new Error(
        "Set ADMIN_USERNAME and an ADMIN_PASSWORD of at least 12 characters",
      );
    }

    await connectDatabase();

    const passwordHash = await argon2.hash(password, {
      type: argon2.argon2id,
    });

    const existingAdmin = await User.findOne({ username });

    if (existingAdmin) {
      existingAdmin.role = "admin";
      existingAdmin.passwordHash = passwordHash;
      await existingAdmin.save();

      console.log("Existing account promoted to admin.");
    } else {
      await User.create({
        username,
        passwordHash,
        role: "admin",
      });

      console.log("Admin account created.");
    }

    console.log(`Admin username: ${username}`);
  } catch (error) {
    console.error("Admin seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin();
