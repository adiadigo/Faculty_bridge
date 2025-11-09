'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('meetings', {
      meeting_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      student_email: {
        type: Sequelize.TEXT,
        allowNull: false,
        references: {
          model: 'students',
          key: 'student_email'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      faculty_id: {
        type: Sequelize.TEXT,
        allowNull: false,
        references: {
          model: 'faculty',
          key: 'faculty_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      meeting_datetime: {
        type: Sequelize.DATE,
        allowNull: false
      },
      topic: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      category: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      status: {
        type: Sequelize.TEXT,
        allowNull: false,
        defaultValue: 'Pending'
      },
      feedback: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('meetings');
  }
};