import { Sequelize, DataTypes, Model } from "sequelize";
import { SequelizeDB } from "../../interfaces";

export default (sequelize: Sequelize, schema?: string) => {
  class Availabilities extends Model {
    static associate(models: SequelizeDB) {
      Availabilities.belongsTo(models.businesses, {
        foreignKey: "business_id",
      });
    }
  }

  Availabilities.init(
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: sequelize.literal("gen_random_uuid()"),
      },
      business_id: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
      },
      calendar_connected: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      // Placeholder for a real provider integration (e.g. 'google')
      // once OAuth credentials are configured.
      provider: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      work_days: {
        type: DataTypes.ARRAY(DataTypes.TEXT),
        defaultValue: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      },
      day_start: {
        type: DataTypes.TEXT,
        defaultValue: "09:00",
      },
      day_end: {
        type: DataTypes.TEXT,
        defaultValue: "18:00",
      },
      slot_minutes: {
        type: DataTypes.INTEGER,
        defaultValue: 30,
      },
      // Google OAuth tokens (set once the owner connects their calendar).
      google_refresh_token: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      google_access_token: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      google_token_expiry: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "availabilities",
      tableName: "availabilities",
      schema: schema || "lead_pilot",
      createdAt: "created_at",
      updatedAt: "updated_at",
      indexes: [{ fields: ["business_id"] }],
    }
  );

  return Availabilities;
};
