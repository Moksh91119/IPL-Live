import "dotenv/config";

import mongoose from "mongoose";
import { connectDatabase } from "../config/database.js";
import { Team } from "../models/Team.js";

const teamData = [
  {
    short: "CSK",
    captain: "Ruturaj Gaikwad",
    headCoach: "Stephen Fleming",
    titles: 5,
    wins: 6,
    losses: 8,
    points: 12,
  },
  {
    short: "DC",
    captain: "Axar Patel",
    headCoach: "Hemang Badani",
    titles: 0,
    wins: 7,
    losses: 7,
    points: 14,
  },
  {
    short: "GT",
    captain: "Shubman Gill",
    headCoach: "Ashish Nehra",
    titles: 1,
    wins: 9,
    losses: 5,
    points: 18,
  },
  {
    short: "KKR",
    captain: "Ajinkya Rahane",
    headCoach: "Abhishek Nayar",
    titles: 3,
    wins: 6,
    losses: 7,
    points: 13,
  },
  {
    short: "LSG",
    captain: "Rishabh Pant",
    headCoach: "Justin Langer",
    titles: 0,
    wins: 4,
    losses: 10,
    points: 8,
  },
  {
    short: "MI",
    captain: "Hardik Pandya",
    headCoach: "Mahela Jayawardene",
    titles: 5,
    wins: 4,
    losses: 10,
    points: 8,
  },
  {
    short: "PBKS",
    captain: "Shreyas Iyer",
    headCoach: "Ricky Ponting",
    titles: 0,
    wins: 7,
    losses: 6,
    points: 15,
  },
  {
    short: "RR",
    captain: "Riyan Parag",
    headCoach: "Kumar Sangakkara",
    titles: 1,
    wins: 8,
    losses: 6,
    points: 16,
  },
  {
    short: "RCB",
    captain: "Rajat Patidar",
    headCoach: "Andy Flower",
    titles: 2,
    wins: 9,
    losses: 5,
    points: 18,
  },
  {
    short: "SRH",
    captain: "Pat Cummins",
    headCoach: "Daniel Vettori",
    titles: 1,
    wins: 9,
    losses: 5,
    points: 18,
  },
];

async function seedTeamData() {
  try {
    await connectDatabase();

    for (const data of teamData) {
      const team = await Team.findOne({ short: data.short });

      if (!team) {
        console.warn(`Team not found: ${data.short}`);
        continue;
      }

      const updates: Record<string, string | number> = {};

      // Fill missing team leadership without overwriting admin changes.
      if (team.captain === "Not configured") {
        updates.captain = data.captain;
      }

      if (team.headCoach === "Not configured") {
        updates.headCoach = data.headCoach;
      }

      // Fill championship history.
      if (team.titles === 0 && data.titles > 0) {
        updates.titles = data.titles;
      }

      // Initialize the completed 2026 season record only
      // when the existing record is still completely empty.
      if (team.wins === 0 && team.losses === 0 && team.points === 0) {
        updates.wins = data.wins;
        updates.losses = data.losses;
        updates.points = data.points;
      }

      if (Object.keys(updates).length === 0) {
        console.log(`${data.short}: already configured`);
        continue;
      }

      await Team.updateOne({ _id: team._id }, { $set: updates });

      console.log(`${data.short}: updated`, updates);
    }

    console.log("IPL team data initialization completed.");
  } catch (error) {
    console.error("Team data initialization failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedTeamData();
