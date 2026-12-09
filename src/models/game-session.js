module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'GameSession',
    {
      session_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      host_id: { type: DataTypes.INTEGER, allowNull: false },
      question_set_id: { type: DataTypes.INTEGER, allowNull: false },
      join_code: { type: DataTypes.STRING(6), allowNull: false, unique: true },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'WAITING' },
      time_limit: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 300 },
      started_at: { type: DataTypes.DATE, allowNull: true },
      ended_at: { type: DataTypes.DATE, allowNull: true },
      current_position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      question_started_at: { type: DataTypes.DATE, allowNull: true },
    },
    { tableName: 'game_sessions', timestamps: false }
  );
