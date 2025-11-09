'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('faculty', {
      faculty_id: {
        type: Sequelize.TEXT,
        primaryKey: true,
        allowNull: false
      },
      password_hash: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      name: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      department: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      current_location: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      availability_status: {
        type: Sequelize.TEXT,
        allowNull: false,
        defaultValue: 'Available'
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('faculty');
  }
};