'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Skill extends Model {
        static associate(models) {
            Skill.belongsToMany(models.CandidateProfile, {
                through: models.CandidateSkill,
                foreignKey: 'skillId',
                otherKey: 'profileId',
                as: 'candidateProfiles'
            });

            Skill.hasMany(models.VacancySkill, {
                foreignKey: 'skillId',
                as: 'vacancySkills'
            });

            Skill.belongsToMany(models.Vacancy, {
                through: models.VacancySkill,
                foreignKey: 'skillId',
                otherKey: 'vacancyId',
                as: 'vacancies'
            });
        }
    }

    Skill.init(
        {
            id: {
                type: DataTypes.BIGINT,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            name: {
                type: DataTypes.STRING(100),
                allowNull: false,
                unique: true
            }
        },
        {
            sequelize,
            modelName: 'Skill',
            tableName: 'skills',
            timestamps: false
        }
    );

    return Skill;
};