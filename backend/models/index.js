const { Sequelize } = require('sequelize');
const config = require('../config/database')[process.env.NODE_ENV || 'development'];

const sequelize = new Sequelize(config.database, config.username, config.password, config);

const Student = require('./student')(sequelize, Sequelize.DataTypes);
const Faculty = require('./faculty')(sequelize, Sequelize.DataTypes);
const Meeting = require('./meeting')(sequelize, Sequelize.DataTypes);
const Admin = require('./admin')(sequelize, Sequelize.DataTypes);

// Define associations
Student.hasMany(Meeting, { foreignKey: 'student_email', sourceKey: 'student_email' });
Faculty.hasMany(Meeting, { foreignKey: 'faculty_id', sourceKey: 'faculty_id' });
Meeting.belongsTo(Student, { foreignKey: 'student_email', targetKey: 'student_email' });
Meeting.belongsTo(Faculty, { foreignKey: 'faculty_id', targetKey: 'faculty_id' });

module.exports = {
  sequelize,
  Student,
  Faculty,
  Meeting,
  Admin
};