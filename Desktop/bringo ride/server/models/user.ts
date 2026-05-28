import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';

export class User extends Model {
  public id!: string;
  public name!: string;
  public email!: string;
  public phone!: string;
  public role!: 'rider' | 'driver';
  public rating!: number;
  public walletBalance!: number;
  public isVerified!: boolean;
  
  // Driver specific optional fields
  public vehicleModel?: string;
  public vehiclePlate?: string;
  public vehicleType?: 'boda' | 'standard' | 'comfort';
  
  // Timestamps
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    role: {
      type: DataTypes.ENUM('rider', 'driver'),
      allowNull: false,
    },
    rating: {
      type: DataTypes.DECIMAL(3, 2),
      defaultValue: 5.0,
    },
    walletBalance: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 100.0, // Welcome gift of 100 Leones (SLE)
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    // Driver specifications
    vehicleModel: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    vehiclePlate: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    vehicleType: {
      type: DataTypes.ENUM('boda', 'standard', 'comfort'),
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: true,
  }
);
