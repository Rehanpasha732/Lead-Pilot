import { Sequelize, DataTypes, Model } from "sequelize";
import { SequelizeDB } from "../../interfaces";

export default (sequelize: Sequelize, schema?: string) => {
  class Meetings extends Model {
    static associate(models: SequelizeDB) {
      Meetings.belongsTo(models.leads, { foreignKey: "lead_id" });
    }
  }

  Meetings.init(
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
      slot_time: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      status: {
        type: DataTypes.TEXT,
        defaultValue: "booked",
        validate: {
          isIn: [["booked", "cancelled"]],
        },
      },
      // Set when the booking was mirrored to Google Calendar.
      google_event_id: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "meetings",
      tableName: "meetings",
      schema: schema || "lead_pilot",
      createdAt: "created_at",
      updatedAt: "updated_at",
      indexes: [{ fields: ["lead_id"] }],
    }
  );

  return Meetings;
};
