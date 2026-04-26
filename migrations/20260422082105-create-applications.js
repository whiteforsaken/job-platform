'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('applications', {
      id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
      },
      vacancy_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'vacancies',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      profile_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'candidate_profiles',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      status: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: 'new'
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    await queryInterface.addConstraint('applications', {
      fields: ['vacancy_id', 'profile_id'],
      type: 'unique',
      name: 'applications_vacancy_id_profile_id_unique'
    });

    await queryInterface.sequelize.query(`
      ALTER TABLE applications
      ADD CONSTRAINT applications_status_check
      CHECK (status IN ('new', 'in_review', 'accepted', 'rejected'));
    `);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('applications');
  }
};