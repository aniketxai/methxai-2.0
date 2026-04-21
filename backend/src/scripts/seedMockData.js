import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Medicine from '../models/Medicine.js';
import Interaction from '../models/Interaction.js';
import Schedule from '../models/Schedule.js';
import Vitals from '../models/Vitals.js';
import { mockMedicines, mockInteractions, mockSchedules, mockVitals } from '../data/mockSeedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../../.env') });

async function seed() {
  await connectDB();

  await Promise.all([
    Medicine.deleteMany({}),
    Interaction.deleteMany({}),
    Schedule.deleteMany({}),
    Vitals.deleteMany({}),
  ]);

  await Promise.all([
    Medicine.insertMany(mockMedicines),
    Interaction.insertMany(mockInteractions),
    Schedule.insertMany(mockSchedules),
    Vitals.insertMany(mockVitals),
  ]);

  console.log('Mock MongoDB data seeded successfully.');
}

seed()
  .then(async () => {
    await mongoose.connection.close();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error('Failed to seed mock MongoDB data:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  });
