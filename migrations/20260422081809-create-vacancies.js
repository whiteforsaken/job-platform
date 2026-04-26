'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('vacancies', {
      id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
      },
      company_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'companies',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      title: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      specialization: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      requirements: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      salary: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      location: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      employment_type: {
        type: Sequelize.STRING(30),
        allowNull: false
      },
      work_format: {
        type: Sequelize.STRING(30),
        allowNull: false
      },
      status: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: 'draft'
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    await queryInterface.sequelize.query(`
      ALTER TABLE vacancies
      ADD CONSTRAINT vacancies_employment_type_check
      CHECK (employment_type IN ('full_time', 'part_time', 'internship', 'contract'));
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE vacancies
      ADD CONSTRAINT vacancies_work_format_check
      CHECK (work_format IN ('office', 'remote', 'hybrid'));
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE vacancies
      ADD CONSTRAINT vacancies_status_check
      CHECK (status IN ('draft', 'published', 'archived'));
    `);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('vacancies');
  }
};