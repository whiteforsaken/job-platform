'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class FavoriteVacancy extends Model {
        static associate(models) {
            FavoriteVacancy.belongsTo(models.User, {
                foreignKey: 'userId',
                as: 'user'
            });

            FavoriteVacancy.belongsTo(models.Vacancy, {
                foreignKey: 'vacancyId',
                as: 'vacancy'
            });
        }
    }

    FavoriteVacancy.init(
        {
            id: {
                type: DataTypes.BIGINT,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            userId: {
                type: DataTypes.BIGINT,
                allowNull: false,
                field: 'user_id'
            },
            vacancyId: {
                type: DataTypes.BIGINT,
                allowNull: false,
                field: 'vacancy_id'
            }
        },
        {
            sequelize,
            modelName: 'FavoriteVacancy',
            tableName: 'favorite_vacancies',
            timestamps: false
        }
    );

    return FavoriteVacancy;
};