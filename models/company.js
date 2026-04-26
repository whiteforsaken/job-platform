'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Company extends Model {
        static associate(models) {
            Company.belongsTo(models.User, {
                foreignKey: 'userId',
                as: 'user'
            });
            Company.hasMany(models.Vacancy, {
                foreignKey: 'companyId',
                as: 'vacancies',
            });
        }
    }

    Company.init(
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
                unique: true,
                field: 'user_id'
            },
            name: {
                type: DataTypes.STRING(255),
                allowNull: false
            },
            description: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            website: {
                type: DataTypes.STRING(255),
                allowNull: true
            }
        },
        {
            sequelize,
            modelName: 'Company',
            tableName: 'companies',
            timestamps: false
        }
    );

    return Company;
};