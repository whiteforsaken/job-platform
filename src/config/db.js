const db = require('../../models');

const connectDB = async () => {
    try {
        await db.sequelize.authenticate();
        console.log('Database connected successfully');
    } catch (error) {
        console.error('Database connection error:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;