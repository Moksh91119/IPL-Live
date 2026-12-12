import "dotenv/config";

import mongoose from "mongoose";
import { connectDatabase } from "../config/database.js";
import { Team } from "../models/Team.js";

const teams = [
  {
    name: "Chennai Super Kings",
    short: "CSK",
    captain: "Not configured",
    headCoach: "Not configured",
    homeGround: "M. A. Chidambaram Stadium",
    titles: 0,
    wins: 0,
    losses: 0,
    points: 0,
  },
  {
    name: "Delhi Capitals",
    short: "DC",
    captain: "Not configured",
    headCoach: "Not configured",
    homeGround: "Arun Jaitley Stadium",
    titles: 0,
    wins: 0,
    losses: 0,
    points: 0,
  },
  {
    name: "Gujarat Titans",
    short: "GT",
    captain: "Not configured",
    headCoach: "Not configured",
    homeGround: "Narendra Modi Stadium",
    titles: 0,
    wins: 0,
    losses: 0,
    points: 0,
  },
  {
    name: "Kolkata Knight Riders",
    short: "KKR",
    captain: "Not configured",
    headCoach: "Not configured",
    homeGround: "Eden Gardens",
    titles: 0,
    wins: 0,
    losses: 0,
    points: 0,
  },
  {
    name: "Lucknow Super Giants",
    short: "LSG",
    captain: "Not configured",
    headCoach: "Not configured",
    homeGround: "BRSABV Ekana Cricket Stadium",
    titles: 0,
    wins: 0,
    losses: 0,
    points: 0,
  },
  {
    name: "Mumbai Indians",
    short: "MI",
    captain: "Not configured",
    headCoach: "Not configured",
    homeGround: "Wankhede Stadium",
    titles: 0,
    wins: 0,
    losses: 0,
    points: 0,
  },
  {
    name: "Punjab Kings",
    short: "PBKS",
    captain: "Not configured",
    headCoach: "Not configured",
    homeGround: "Maharaja Yadavindra Singh International Cricket Stadium",
    titles: 0,
    wins: 0,
    losses: 0,
    points: 0,
  },
  {
    name: "Rajasthan Royals",
    short: "RR",
    captain: "Not configured",
    headCoach: "Not configured",
    homeGround: "Sawai Mansingh Stadium",
    titles: 0,
    wins: 0,
    losses: 0,
    points: 0,
  },
  {
    name: "Royal Challengers Bengaluru",
    short: "RCB",
    captain: "Not configured",
    headCoach: "Not configured",
    homeGround: "M. Chinnaswamy Stadium",
    titles: 0,
    wins: 0,
    losses: 0,
    points: 0,
  },
  {
    name: "Sunrisers Hyderabad",
    short: "SRH",
    captain: "Not configured",
    headCoach: "Not configured",
    homeGround: "Rajiv Gandhi International Cricket Stadium",
    titles: 0,
    wins: 0,
    losses: 0,
    points: 0,
  },
];

async function seedTeams() {
  try {
    await connectDatabase();

    const operations = teams.map((team) => ({
      updateOne: {
        filter: { short: team.short },
        update: { $setOnInsert: team },
        upsert: true,
      },
    }));

    const result = await Team.bulkWrite(operations);

    console.log("IPL team seeding completed.");
    console.log(`Inserted: ${result.upsertedCount}`);
    console.log(`Already existed: ${teams.length - result.upsertedCount}`);
    console.log(`Total franchises: ${teams.length}`);
  } catch (error) {
    console.error("Team seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedTeams();
