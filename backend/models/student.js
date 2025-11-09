module.exports = (sequelize, DataTypes) => {
  const Student = sequelize.define('Student', {
    student_email: {
      type: DataTypes.TEXT,
      primaryKey: true,
      allowNull: false,
      validate: {
        isEmail: true
      }
    },
    password_hash: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    name: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    department: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'students',
    timestamps: false
  });

  return Student;
};