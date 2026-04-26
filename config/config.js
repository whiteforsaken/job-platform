require('dotenv').config();

function getDatabaseConfig(defaultHost) {
    return {
        username: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
        database: process.env.DB_NAME || 'job_platform',
        host: process.env.DB_HOST || defaultHost,
        port: Number(process.env.DB_PORT) || 5432,
        dialect: process.env.DB_DIALECT || 'postgres'
    };
}

module.exports = {
    development: getDatabaseConfig('127.0.0.1'),
    test: getDatabaseConfig('127.0.0.1'),
    production: getDatabaseConfig('db')
};
