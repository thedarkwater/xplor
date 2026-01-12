import { config } from 'dotenv';

config();

export const ENV = {
  MONGODB_URL: process.env.MONGODB_URL || 'mongodb://localhost:27017/xplor',
  GENERATOR_URL: process.env.GENERATOR_URL || '',
  BASE_URL: process.env.BASE_URL || '',
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '3000', 10),
} as const;
