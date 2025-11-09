module.exports = (sequelize, DataTypes) => {
  const Meeting = sequelize.define('Meeting', {
    meeting_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    student_email: {
      type: DataTypes.TEXT,
      allowNull: false,
      references: {
        model: 'students',
        key: 'student_email'
      }
    },
    faculty_id: {
      type: DataTypes.TEXT,
      allowNull: false,
      references: {
        model: 'faculty',
        key: 'faculty_id'
      }
    },
    meeting_datetime: {
      type: DataTypes.DATE,
      allowNull: false
    },
    topic: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    category: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    status: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: 'Pending'
    },
    feedback: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'meetings',
    timestamps: false
  });

  return Meeting;
};