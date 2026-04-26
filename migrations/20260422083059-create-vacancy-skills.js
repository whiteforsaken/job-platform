'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('vacancy_skills', {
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

    await queryInterface.addConstraint('vacancy_skills', {
      fields: ['vacancy_id', 'skill_id'],
      type: 'unique',
      name: 'vacancy_skills_vacancy_id_skill_id_unique'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('vacancy_skills');
  }
};