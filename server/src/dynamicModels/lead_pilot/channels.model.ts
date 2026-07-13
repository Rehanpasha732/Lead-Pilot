import { Sequelize, DataTypes, Model } from "sequelize";
import { SequelizeDB } from "../../interfaces";

export default (sequelize: Sequelize, schema?: string) => {
  class Channels extends Model {
    static associate(models: SequelizeDB) {
      Channels.belongsTo(models.businesses, { foreignKey: "business_id" });
    }
  }

  Channels.init(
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
      type: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          isIn: [["whatsapp", "instagram"]],
        },
      },
      provider: {
        type: DataTypes.TEXT,
        validate: {
          isIn: [["twilio", "meta"]],
        },
      },
      // What the lead sees as the sender (the business's WhatsApp number).
      sender_id: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      // Provider credentials, encrypted at rest (see utils/crypto).
      credentials: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      connected: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      // Set when a live call to the provider last succeeded.
      verified_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "channels",
      tableName: "channels",
      schema: schema || "lead_pilot",
      createdAt: "created_at",
      updatedAt: "updated_at",
      indexes: [
        { fields: ["business_id"] },
        { unique: true, fields: ["business_id", "type"] },
      ],
    }
  );

  return Channels;
};
