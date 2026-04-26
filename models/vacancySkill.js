'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class VacancySkill extends Model {
        static associate(models) {
            VacancySkill.belongsTo(models.Vacancy, {
                foreignKey: 'vacancyId',
                as: 'vacancy'
            });

            VacancySkill.belongsTo(models.Skill, {
                foreignKey: 'skillId',
                as: 'skill'
            });
        }
    }

    VacancySkill.init(
        {
            id: {
                type: DataTypes.BIGINT,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            vacancyId: {
                type: DataTypes.BIGINT,
                allowNull: false,
                field: 'vacancy_id'
            },
            skillId: {
                type: DataTypes.BIGINT,
                allowNull: false,
                field: 'skill_id'
            }
        },
        {
            sequelize,
            modelName: 'VacancySkill',
            tableName: 'vacancy_skills',
            timestamps: false
        }
    );

    return VacancySkill;
};