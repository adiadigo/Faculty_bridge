module.exports = (sequelize, DataTypes) => {
  const Faculty = sequelize.define('Faculty', {
    faculty_id: {
      type: DataTypes.TEXT,
      primaryKey: true,
      allowNull: false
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
      allowNull: false
    },
    current_location: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    availability_status: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: 'Available'
    }
  }, {
    tableName: 'faculty',
    timestamps: false
  });

  return Faculty;
};