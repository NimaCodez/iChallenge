import { Config } from '@fullstacksjs/config';
import { configDotenv } from 'dotenv';
import path from 'path';

configDotenv({
  path: path.join(process.cwd(), '.env'),
});

export const dbConfig = new Config({
  host: Config.string().required(),
  port: Config.number().required(),
  dbName: Config.string().required(),
  username: Config.string().required(),
  password: Config.string().required(),
}).parse({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  dbName: process.env.DB_NAME,
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASS,
});

export const appConfig = new Config({
  port: Config.number().required(),
}).parse({
  port: process.env.PORT,
});
