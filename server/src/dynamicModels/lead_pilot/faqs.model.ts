import { Sequelize, DataTypes, Model } from "sequelize";
import { SequelizeDB } from "../../interfaces";

export default (sequelize: Sequelize, schema?: string) => {
  class Faqs extends Model {
    static associate(models: SequelizeDB) {
      Faqs.belongsTo(models.businesses, { foreignKey: "business_id" });
    }
  }

  Faqs.init(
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
      question: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      answer: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "faqs",
      tableName: "faqs",
      schema: schema || "lead_pilot",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  return Faqs;
};
