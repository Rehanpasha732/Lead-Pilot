import "dotenv/config";
import { Sequelize } from "sequelize";
import config from "./config";
import addDynamicModels from "../dynamicModels";
import { DbConfig } from "../interfaces";

const NODE_ENV = process.env.NODE_ENV || "development";
export const SCHEMA = process.env.SCHEMA || "lead_pilot";
const alter = String(process.env.alter).toLowerCase() === "true";

const init = (dbConfig: DbConfig, schema: string): Sequelize =>
  new Sequelize({
    ...dbConfig,
    pool: { max: 10, min: 0, idle: 10000 },
    logging: false,
    schema,
  });

export const sequelize = init(config[NODE_ENV], SCHEMA);

// Resolves once the DB is reachable, the schema exists, every dynamic
// model is registered and (when alter=true) tables are synced.
export const dbReady: Promise<void> = (async () => {
  await sequelize.authenticate();

  const schemas = (await sequelize.showAllSchemas({
    logging: false,
  })) as unknown as string[];
  if (!schemas.includes(SCHEMA)) {
    await sequelize.createSchema(SCHEMA, { logging: false } as never);
  }

  // gen_random_uuid() is built into PG13+; pgcrypto covers older versions.
  await sequelize
    .query("CREATE EXTENSION IF NOT EXISTS pgcrypto;")
    .catch(() => undefined);

  addDynamicModels(sequelize, SCHEMA);

  if (alter) {
    await sequelize.sync({ alter: true });
  }

  console.log(
    `[db] connected to ${config[NODE_ENV].database}@${config[NODE_ENV].host} (schema: ${SCHEMA}${alter ? ", synced with alter" : ""})`
  );
})();
