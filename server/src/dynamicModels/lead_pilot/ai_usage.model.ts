import { Sequelize, DataTypes, Model } from "sequelize";
import { SequelizeDB } from "../../interfaces";

// One row per AI call. Counting rows gives usage for any period, and
// keeps an audit trail of what the AI was actually asked to do.
export default (sequelize: Sequelize, schema?: string) => {
  class AiUsage extends Model {
    static associate(models: SequelizeDB) {
      AiUsage.belongsTo(models.businesses, { foreignKey: "business_id" });
    }
  }

  AiUsage.init(
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: sequelize.literal("gen_random_uuid()"),
      },
      business_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      provider: {
        type: DataTypes.TEXT,
      },
      model: {
        type: DataTypes.TEXT,
      },
      // "reply" (a lead's message answered) or "regenerate" (owner asked
      // for a rewrite) — both cost the same quota.
      kind: {
        type: DataTypes.TEXT,
        defaultValue: "reply",
      },
    },
    {
      sequelize,
      modelName: "ai_usage",
      tableName: "ai_usage",
      schema: schema || "lead_pilot",
      createdAt: "created_at",
      updatedAt: "updated_at",
      indexes: [{ fields: ["business_id", "created_at"] }],
    }
  );

  return AiUsage;
};
