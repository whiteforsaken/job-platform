'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('favorite_vacancies', {
      id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
      },
      user_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      vacancy_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'vacancies',
          key: 'id'
        },
        onDelete: 'CASCADE'
      }
    });

    await queryInterface.addConstraint('favorite_vacancies', {
      fields: ['user_id', 'vacancy_id'],
      type: 'unique',
      name: 'favorite_vacancies_user_id_vacancy_id_unique'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('favorite_vacancies');
  }
};