'use strict';

const bcrypt = require('bcryptjs');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin12345';
const ADMIN_FULL_NAME = process.env.ADMIN_FULL_NAME || 'System Administrator';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const existingAdminByEmail = await queryInterface.sequelize.query(
      'SELECT id FROM users WHERE email = :email LIMIT 1',
      {
        replacements: { email: ADMIN_EMAIL },
        type: Sequelize.QueryTypes.SELECT
      }
    );

    if (existingAdminByEmail.length > 0) {
      return;
    }

    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

    await queryInterface.bulkInsert('users', [
      {
        email: ADMIN_EMAIL,
        password_hash: passwordHash,
        role: 'admin',
        full_name: ADMIN_FULL_NAME,
        is_blocked: false
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', {
      email: ADMIN_EMAIL,
      role: 'admin'
    });
  }
};
