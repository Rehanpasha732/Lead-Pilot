import { Sequelize, DataTypes, Model } from "sequelize";
import { SequelizeDB } from "../../interfaces";

export default (sequelize: Sequelize, schema?: string) => {
  class Conversations extends Model {
    static associate(models: SequelizeDB) {
      Conversations.belongsTo(models.leads, { foreignKey: "lead_id" });
      Conversations.hasMany(models.messages, { foreignKey: "conversation_id" });
    }
  }

  Conversations.init(
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: sequelize.literal("gen_random_uuid()"),
      },
      lead_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "conversations",
      tableName: "conversations",
      schema: schema || "lead_pilot",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  return Conversations;
};
