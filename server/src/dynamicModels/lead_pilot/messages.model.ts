import { Sequelize, DataTypes, Model } from "sequelize";
import { SequelizeDB } from "../../interfaces";

export default (sequelize: Sequelize, schema?: string) => {
  class Messages extends Model {
    static associate(models: SequelizeDB) {
      Messages.belongsTo(models.conversations, {
        foreignKey: "conversation_id",
      });
    }
  }

  Messages.init(
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: sequelize.literal("gen_random_uuid()"),
      },
      conversation_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      sender: {
        type: DataTypes.TEXT,
        validate: {
          isIn: [["lead", "business"]],
        },
      },
      body: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      is_ai_draft: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      // Delivery of an approved reply to the lead's channel.
      // "pending" until a channel is connected; then "sent" or "failed".
      delivery_status: {
        type: DataTypes.TEXT,
        defaultValue: "pending",
        validate: {
          isIn: [["pending", "sent", "failed"]],
        },
      },
      delivery_error: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      provider_message_id: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "messages",
      tableName: "messages",
      schema: schema || "lead_pilot",
      createdAt: "created_at",
      updatedAt: "updated_at",
      indexes: [{ fields: ["conversation_id"] }],
    }
  );

  return Messages;
};
