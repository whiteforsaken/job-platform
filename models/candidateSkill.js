'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class CandidateSkill extends Model {
        static associate(models) {
            CandidateSkill.belongsTo(models.CandidateProfile, {
                foreignKey: 'profileId',
                as: 'profile'
            });

            CandidateSkill.belongsTo(models.Skill, {
                foreignKey: 'skillId',
                as: 'skill'
            });
        }
    }

    CandidateSkill.init(
        {
            id: {
                type: DataTypes.BIGINT,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            profileId: {
                type: DataTypes.BIGINT,
                allowNull: false,
                field: 'profile_id'
            },
            skillId: {
                type: DataTypes.BIGINT,
                allowNull: false,
                field: 'skill_id'
            }
        },
        {
            sequelize,
            modelName: 'CandidateSkill',
            tableName: 'candidate_skills',
            timestamps: false
        }
    );

    return CandidateSkill;
};