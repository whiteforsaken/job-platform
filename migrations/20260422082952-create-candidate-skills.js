'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('candidate_skills', {
      id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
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
      skill_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'skills',
          key: 'id'
        },
        onDelete: 'CASCADE'
      }
    });

    await queryInterface.addConstraint('candidate_skills', {
      fields: ['profile_id', 'skill_id'],
      type: 'unique',
      name: 'candidate_skills_profile_id_skill_id_unique'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('candidate_skills');
  }
};