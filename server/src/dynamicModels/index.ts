import fs from "fs";
import path from "path";
import { Sequelize } from "sequelize";
import { ModelFactory, SequelizeDB } from "../interfaces";

// Registry of every loaded model, keyed by model name (e.g. models.leads).
export const models: SequelizeDB = {};

/**
 * Auto-loader: scans every subfolder of dynamicModels/ for *.model.ts
 * (or compiled *.model.js) files, runs each default-export factory
 * (sequelize, schema) => Model, registers the result, then wires all
 * static associate(models) relationships. No manual imports needed —
 * drop a new model file in and it is picked up on restart.
 */
export default function addDynamicModels(
  sequelize: Sequelize,
  schema?: string
): SequelizeDB {
  const root = __dirname;

  for (const entry of fs.readdirSync(root)) {
    const dir = path.join(root, entry);
    if (!fs.statSync(dir).isDirectory()) continue;

    for (const file of fs.readdirSync(dir)) {
      if (!/\.model\.(ts|js)$/.test(file)) continue;

      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const loaded = require(path.join(dir, file));
      const factory: ModelFactory = loaded.default || loaded;
      const model = factory(sequelize, schema);
      models[model.name] = model;
    }
  }

  for (const model of Object.values(models)) {
    if (typeof model.associate === "function") {
      model.associate(models);
    }
  }

  return models;
}
