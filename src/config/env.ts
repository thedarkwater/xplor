import { config } from 'dotenv';

config();

export const ENV = {
  MONGODB_URL: process.env.MONGODB_URL || 'mongodb://localhost:27017/xplor',
  GENERATOR_URL: process.env.GENERATOR_URL || '',
  GENERATOR_USERNAME: process.env.GENERATOR_USERNAME || '',
  GENERATOR_PASSWORD: process.env.GENERATOR_PASSWORD || '',
  DARKWATER_URL: process.env.DARKWATER_URL || '',
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '3000', 10),
} as const;
