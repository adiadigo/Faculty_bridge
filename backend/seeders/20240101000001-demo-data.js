'use strict';

const bcrypt = require('bcrypt');

module.exports = {
  async up(queryInterface, Sequelize) {
    const saltRounds = 10;

    // Seed students
    await queryInterface.bulkInsert('students', [
      {
        student_email: 'alice@example.edu',
        password_hash: await bcrypt.hash('Student@123', saltRounds),
        name: 'Alice Johnson',
        department: 'Computer Science'
      },
      {
        student_email: 'bob@example.edu',
        password_hash: await bcrypt.hash('Student@123', saltRounds),
        name: 'Bob Smith',
        department: 'Mathematics'
      },
      {
        student_email: 'carol@example.edu',
        password_hash: await bcrypt.hash('Student@123', saltRounds),
        name: 'Carol Davis',
        department: 'Physics'
      }
    ]);

    // Seed faculty
    await queryInterface.bulkInsert('faculty', [
      {
        faculty_id: 'f001',
        password_hash: await bcrypt.hash('Faculty@123', saltRounds),
        name: 'Dr. Sharma',
        department: 'Computer Science',
        current_location: 'Room 101',
        availability_status: 'Available'
      },
      {
        faculty_id: 'f002',
        password_hash: await bcrypt.hash('Faculty@123', saltRounds),
        name: 'Dr. Johnson',
        department: 'Mathematics',
        current_location: 'Room 205',
        availability_status: 'Busy'
      },
      {
        faculty_id: 'f003',
        password_hash: await bcrypt.hash('Faculty@123', saltRounds),
        name: 'Dr. Wilson',
        department: 'Physics',
        current_location: null,
        availability_status: 'Available'
      }
    ]);

    // Seed admin
    await queryInterface.bulkInsert('admins', [
      {
        username: 'admin',
        password_hash: await bcrypt.hash('Admin@123', saltRounds)
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('meetings', null, {});
    await queryInterface.bulkDelete('students', null, {});
    await queryInterface.bulkDelete('faculty', null, {});
    await queryInterface.bulkDelete('admins', null, {});
  }
};