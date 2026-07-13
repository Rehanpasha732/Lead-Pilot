import "dotenv/config";
import { DbConfig } from "../interfaces";

const config: Record<string, DbConfig> = {
  development: {
    username: process.env.DB_USERNAME || "postgres",
    password: process.env.DB_PASSWORD || "12345678",
    database: process.env.DB_DATABASE || "postgres",
    host: process.env.DB_HOST || "localhost",
    dialect: "postgres",
    port: Number(process.env.DB_PORT || 5432),
  },
  production: {
    username: process.env.DB_USERNAME as string,
    password: process.env.DB_PASSWORD as string,
    database: process.env.DB_DATABASE as string,
    host: process.env.DB_HOST as string,
    dialect: "postgres",
    port: Number(process.env.DB_PORT || 5432),
    dialectOptions: {
      ssl: { require: true, rejectUnauthorized: false },
    },
  },
};

export default config;
