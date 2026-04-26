'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class User extends Model {
        static associate(models) {
            User.hasOne(models.CandidateProfile, {
                foreignKey: 'userId',
                as: 'candidateProfile'
            });

            User.hasOne(models.Company, {
                foreignKey: 'userId',
                as: 'company'
            });
            User.hasMany(models.FavoriteVacancy, {
                foreignKey: 'userId',
                as: 'favoriteVacancyLinks'
            });

            User.belongsToMany(models.Vacancy, {
                through: models.FavoriteVacancy,
                foreignKey: 'userId',
                otherKey: 'vacancyId',
                as: 'favoriteVacancies'
            });
        }
    }

    User.init(
        {
            id: {
                type: DataTypes.BIGINT,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            email: {
                type: DataTypes.STRING(255),
                allowNull: false,
                unique: true
            },
            passwordHash: {
                type: DataTypes.STRING(255),
                allowNull: false,
                field: 'password_hash'
            },
            role: {
                type: DataTypes.STRING(20),
                allowNull: false
            },
            fullName: {
                type: DataTypes.STRING(255),
                allowNull: false,
                field: 'full_name'
            },
            isBlocked: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
                field: 'is_blocked'
            }
        },
        {
            sequelize,
            modelName: 'User',
            tableName: 'users',
            timestamps: false
        }
    );

    return User;
};