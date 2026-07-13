import { Sequelize, DataTypes, Model } from "sequelize";
import { SequelizeDB } from "../../interfaces";

export default (sequelize: Sequelize, schema?: string) => {
  class Businesses extends Model {
    static associate(models: SequelizeDB) {
      Businesses.belongsTo(models.users, { foreignKey: "user_id" });
      Businesses.hasMany(models.faqs, { foreignKey: "business_id" });
      Businesses.hasMany(models.leads, { foreignKey: "business_id" });
    }
  }

  Businesses.init(
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: sequelize.literal("gen_random_uuid()"),
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      name: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      type: {
        type: DataTypes.TEXT,
        validate: {
          isIn: [["real_estate", "clinic", "gym", "salon", "other"]],
        },
      },
      services: {
        type: DataTypes.TEXT,
      },
      reply_tone: {
        type: DataTypes.TEXT,
        defaultValue: "friendly",
        validate: {
          isIn: [["friendly", "formal", "short_direct"]],
        },
      },
      reply_rules: {
        type: DataTypes.TEXT,
      },
      auto_send: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      plan: {
        type: DataTypes.TEXT,
        defaultValue: "growth",
      },
    },
    {
      sequelize,
      modelName: "businesses",
      tableName: "businesses",
      schema: schema || "lead_pilot",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  return Businesses;
};
