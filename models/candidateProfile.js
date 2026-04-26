'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class CandidateProfile extends Model {
        static associate(models) {
            CandidateProfile.belongsTo(models.User, {
                foreignKey: 'userId',
                as: 'user'
            });

            CandidateProfile.hasMany(models.CandidateSkill, {
                foreignKey: 'profileId',
                as: 'candidateSkills'
            });

            CandidateProfile.belongsToMany(models.Skill, {
                through: models.CandidateSkill,
                foreignKey: 'profileId',
                otherKey: 'skillId',
                as: 'skills'
            });
            CandidateProfile.hasMany(models.Application, {
                foreignKey: 'profileId',
                as: 'applications'
            });
        }
    }

    CandidateProfile.init(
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
            specialization: {
                type: DataTypes.STRING(100),
                allowNull: false
            },
            about: {
                type: DataTypes.TEXT,
                allowNull: true
            },
            githubLink: {
                type: DataTypes.STRING(255),
                allowNull: true,
                field: 'github_link'
            }
        },
        {
            sequelize,
            modelName: 'CandidateProfile',
            tableName: 'candidate_profiles',
            timestamps: false
        }
    );

    return CandidateProfile;
};