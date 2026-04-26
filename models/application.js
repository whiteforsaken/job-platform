'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Application extends Model {
        static associate(models) {
            Application.belongsTo(models.Vacancy, {
                foreignKey: 'vacancyId',
                as: 'vacancy'
            });

            Application.belongsTo(models.CandidateProfile, {
                foreignKey: 'profileId',
                as: 'candidateProfile'
            });
        }
    }

    Application.init(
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
            profileId: {
                type: DataTypes.BIGINT,
                allowNull: false,
                field: 'profile_id'
            },
            status: {
                type: DataTypes.STRING(20),
                allowNull: false,
                defaultValue: 'new'
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
                field: 'created_at'
            }
        },
        {
            sequelize,
            modelName: 'Application',
            tableName: 'applications',
            timestamps: false
        }
    );

    return Application;
};