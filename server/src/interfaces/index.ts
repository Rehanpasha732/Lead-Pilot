import { Request } from "express";
import { Dialect, Sequelize, ModelStatic, Model } from "sequelize";

export interface DbConfig {
  username: string;
  password: string;
  database: string;
  host: string;
  dialect: Dialect;
  port: number;
  dialectOptions?: Record<string, unknown>;
}

export interface TokenPayload {
  id: string;
  email: string;
}

export interface AuthRequest extends Request {
  user?: TokenPayload;
}

// The registry the dynamic loader fills: model name -> model class.
export type SequelizeDB = { [modelName: string]: ModelStatic<Model> & { associate?: (models: SequelizeDB) => void } };

export type ModelFactory = (sequelize: Sequelize, schema?: string) => ModelStatic<Model>;

export type LeadStatus = "needs_approval" | "replied" | "meeting_booked" | "closed";
export type LeadChannel = "whatsapp" | "website" | "instagram";
export type MessageSender = "lead" | "business";

export interface DashboardStats {
  leads_today: number;
  replied: number;
  meetings_booked: number;
  needs_approval: number;
}
