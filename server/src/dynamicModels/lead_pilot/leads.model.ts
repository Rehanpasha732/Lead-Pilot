import { Sequelize, DataTypes, Model } from "sequelize";
import { SequelizeDB } from "../../interfaces";

export default (sequelize: Sequelize, schema?: string) => {
  class Leads extends Model {
    static associate(models: SequelizeDB) {
      Leads.belongsTo(models.businesses, { foreignKey: "business_id" });
      Leads.hasMany(models.conversations, { foreignKey: "lead_id" });
      Leads.hasMany(models.meetings, { foreignKey: "lead_id" });
    }
  }

  Leads.init(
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
      name: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      channel: {
        type: DataTypes.TEXT,
        validate: {
          isIn: [["whatsapp", "website", "instagram"]],
        },
      },
      source: {
        type: DataTypes.TEXT,
      },
      // Where to actually send the reply: a phone number for WhatsApp,
      // a handle/ID for Instagram, an email for website forms.
      contact: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      status: {
        type: DataTypes.TEXT,
        defaultValue: "needs_approval",
        validate: {
          isIn: [["needs_approval", "replied", "meeting_booked", "closed"]],
        },
      },
      first_contact: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      sequelize,
      modelName: "leads",
      tableName: "leads",
      schema: schema || "lead_pilot",
      createdAt: "created_at",
      updatedAt: "updated_at",
      indexes: [
        { fields: ["business_id"] },
        { fields: ["business_id", "status"] },
      ],
    }
  );

  return Leads;
};
