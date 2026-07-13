import { Sequelize, DataTypes, Model } from "sequelize";
import { SequelizeDB } from "../../interfaces";

export default (sequelize: Sequelize, schema?: string) => {
  class Documents extends Model {
    static associate(models: SequelizeDB) {
      Documents.belongsTo(models.businesses, { foreignKey: "business_id" });
    }
  }

  Documents.init(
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
      filename: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      mime_type: {
        type: DataTypes.TEXT,
        defaultValue: "application/pdf",
      },
      size_bytes: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      // The extracted text IS the document as far as LeadPilot is
      // concerned: the AI reads it, and the owner previews it. The
      // original file is never stored.
      content_text: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: "",
      },
      page_count: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "documents",
      tableName: "documents",
      schema: schema || "lead_pilot",
      createdAt: "created_at",
      updatedAt: "updated_at",
      indexes: [{ fields: ["business_id"] }],
    }
  );

  return Documents;
};
