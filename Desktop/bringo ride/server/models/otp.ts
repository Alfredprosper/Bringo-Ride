import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';

export class Otp extends Model {
  public id!: number;
  public phone!: string;
  public otpCode!: string;
  public role!: 'rider' | 'driver';
  public expiresAt!: Date;
  public isUsed!: boolean;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Otp.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    otpCode: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('rider', 'driver'),
      allowNull: false,
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    isUsed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    sequelize,
    modelName: 'Otp',
    tableName: 'otps',
    timestamps: true,
    indexes: [
      {
        fields: ['phone', 'otpCode', 'isUsed'],
      },
    ],
  }
);
