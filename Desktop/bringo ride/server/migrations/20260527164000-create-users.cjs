'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('users', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      name: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      email: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: true
      },
      phone: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true
      },
      role: {
        type: Sequelize.ENUM('rider', 'driver'),
        allowNull: false
      },
      rating: {
        type: Sequelize.DECIMAL(3, 2),
        defaultValue: 5.0
      },
      walletBalance: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 100.00
      },
      isVerified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      vehicleModel: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      vehiclePlate: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      vehicleType: {
        type: Sequelize.ENUM('boda', 'standard', 'comfort'),
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // Add index to phone and email for ultra fast query lookups
    await queryInterface.addIndex('users', ['phone']);
    await queryInterface.addIndex('users', ['email']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('users');
  }
};
