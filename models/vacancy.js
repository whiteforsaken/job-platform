'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Vacancy extends Model {
        static associate(models) {
            Vacancy.belongsTo(models.Company, {
                foreignKey: 'companyId',
                as: 'company',
            });

            Vacancy.hasMany(models.Application, {
                foreignKey: 'vacancyId',
                as: 'applications'
            });

            Vacancy.hasMany(models.VacancySkill, {
                foreignKey: 'vacancyId',
                as: 'vacancySkills'
            });

            Vacancy.belongsToMany(models.Skill, {
                through: models.VacancySkill,
                foreignKey: 'vacancyId',
                otherKey: 'skillId',
                as: 'skills'
            });
            Vacancy.hasMany(models.FavoriteVacancy, {
                foreignKey: 'vacancyId',
                as: 'favoriteVacancyLinks'
            });

            Vacancy.belongsToMany(models.User, {
                through: models.FavoriteVacancy,
                foreignKey: 'vacancyId',
                otherKey: 'userId',
                as: 'usersWhoFavorited'
            });
        }
    }

    Vacancy.init(
        {
            id: {
                type: DataTypes.BIGINT,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
            },
            companyId: {
                type: DataTypes.BIGINT,
                allowNull: false,
                field: 'company_id',
            },
            title: {
                type: DataTypes.STRING(255),
                allowNull: false,
            },
            specialization: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },
            description: {
                type: DataTypes.TEXT,
                allowNull: false,
            },
            requirements: {
                type: DataTypes.TEXT,
                allowNull: false,
            },
            salary: {
                type: DataTypes.STRING(100),
                allowNull: true,
            },
            location: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            employmentType: {
                type: DataTypes.STRING(30),
                allowNull: false,
                field: 'employment_type',
            },
            workFormat: {
                type: DataTypes.STRING(30),
                allowNull: false,
                field: 'work_format',
            },
            status: {
                type: DataTypes.STRING(20),
                allowNull: false,
                defaultValue: 'draft',
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
                field: 'created_at',
            },
        },
        {
            sequelize,
            modelName: 'Vacancy',
            tableName: 'vacancies',
            timestamps: false,
        }
    );

    return Vacancy;
};