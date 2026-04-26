const { CandidateProfile, Skill, CandidateSkill, User } = require('../../models');

const { fn, col, where: sequelizeWhere } = require('sequelize');


const getMyCandidateProfile = async (req, res, next) => {
    try {
        const profile = await CandidateProfile.findOne({
            where: {
                userId: req.user.id
            },
            include: [
                {
                    model: Skill,
                    as: 'skills',
                    attributes: ['id', 'name'],
                    through: {
                        attributes: []
                    }
                }
            ]
        });

        if (!profile) {
            return res.status(404).json({
                message: 'Candidate profile not found'
            });
        }

        return res.json({
            message: 'Candidate profile fetched successfully',
            profile
        });
    } catch (error) {
        next(error);
    }
};

const createMyCandidateProfile = async (req, res, next) => {
    try {
        const { specialization, about, githubLink } = req.body || {};

        if (typeof specialization !== 'string' || !specialization.trim()) {
            return res.status(400).json({
                message: 'Specialization is required'
            });
        }

        if (about !== undefined && typeof about !== 'string') {
            return res.status(400).json({
                message: 'About must be a string'
            });
        }

        if (githubLink !== undefined && typeof githubLink !== 'string') {
            return res.status(400).json({
                message: 'GitHub link must be a string'
            });
        }

        const existingProfile = await CandidateProfile.findOne({
            where: {
                userId: req.user.id
            }
        });

        if (existingProfile) {
            return res.status(400).json({
                message: 'Candidate profile already exists'
            });
        }

        const profile = await CandidateProfile.create({
            userId: req.user.id,
            specialization: specialization.trim(),
            about,
            githubLink
        });

        return res.status(201).json({
            message: 'Candidate profile created successfully',
            profile
        });
    } catch (error) {
        next(error);
    }
};

const updateMyCandidateProfile = async (req, res, next) => {
    try {
        const { specialization, about, githubLink } = req.body || {};

        const profile = await CandidateProfile.findOne({
            where: {
                userId: req.user.id
            }
        });

        if (!profile) {
            return res.status(404).json({
                message: 'Candidate profile not found'
            });
        }

        if (req.params.id !== undefined) {
            if (!/^\d+$/.test(String(req.params.id))) {
                return res.status(404).json({
                    message: 'Route not found'
                });
            }

            if (String(req.params.id) !== String(profile.id)) {
                return res.status(403).json({
                    message: 'Access denied'
                });
            }
        }

        if (
            specialization === undefined &&
            about === undefined &&
            githubLink === undefined
        ) {
            return res.status(400).json({
                message: 'Nothing to update'
            });
        }

        if (specialization !== undefined) {
            if (typeof specialization !== 'string' || !specialization.trim()) {
                return res.status(400).json({
                    message: 'Specialization cannot be empty'
                });
            }

            profile.specialization = specialization.trim();
        }

        if (about !== undefined) {
            profile.about = about;
        }

        if (githubLink !== undefined) {
            profile.githubLink = githubLink;
        }

        await profile.save();

        return res.json({
            message: 'Candidate profile updated successfully',
            profile
        });
    } catch (error) {
        next(error);
    }
};


const addSkillToMyCandidateProfile = async (req, res, next) => {
    try {
        const { name } = req.body || {};

        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                message: 'Skill name is required'
            });
        }

        const profile = await CandidateProfile.findOne({
            where: {
                userId: req.user.id
            }
        });

        if (!profile) {
            return res.status(404).json({
                message: 'Candidate profile not found'
            });
        }

        const skillName = name.trim();
        const normalizedSkillName = skillName.toLowerCase();

        let skill = await Skill.findOne({
            where: sequelizeWhere(fn('lower', col('name')), normalizedSkillName)
        });

        if (!skill) {
            skill = await Skill.create({
                name: skillName
            });
        }

        const existingCandidateSkill = await CandidateSkill.findOne({
            where: {
                profileId: profile.id,
                skillId: skill.id
            }
        });

        if (existingCandidateSkill) {
            return res.status(400).json({
                message: 'Skill already added to candidate profile'
            });
        }

        await CandidateSkill.create({
            profileId: profile.id,
            skillId: skill.id
        });

        return res.status(201).json({
            message: 'Skill added to candidate profile successfully',
            skill
        });
    } catch (error) {
        next(error);
    }
};


const removeSkillFromMyCandidateProfile = async (req, res, next) => {
    try {
        const { skillId } = req.params;

        if (!/^\d+$/.test(String(skillId))) {
            return res.status(404).json({
                message: 'Route not found'
            });
        }

        const profile = await CandidateProfile.findOne({
            where: {
                userId: req.user.id
            }
        });

        if (!profile) {
            return res.status(404).json({
                message: 'Candidate profile not found'
            });
        }

        const candidateSkill = await CandidateSkill.findOne({
            where: {
                profileId: profile.id,
                skillId
            }
        });

        if (!candidateSkill) {
            return res.status(404).json({
                message: 'Skill not found in candidate profile'
            });
        }

        await candidateSkill.destroy();

        return res.json({
            message: 'Skill removed from candidate profile successfully'
        });
    } catch (error) {
        next(error);
    }
};

const getCandidateProfiles = async (req, res, next) => {
    try {
        const where = {};

        const skillsInclude = {
            model: Skill,
            as: 'skills',
            attributes: ['id', 'name'],
            through: {
                attributes: []
            },
            required: false
        };

        const include = [
            {
                model: User,
                as: 'user',
                attributes: ['id', 'fullName']
            },
            skillsInclude
        ];

        if (req.query.specialization !== undefined) {
            const specialization = String(req.query.specialization).trim();

            if (specialization) {
                where.specialization = sequelizeWhere(
                    fn('lower', col('CandidateProfile.specialization')),
                    specialization.toLowerCase()
                );
            }
        }

        if (req.query.skill !== undefined) {
            const skill = String(req.query.skill).trim();

            if (skill) {
                skillsInclude.where = sequelizeWhere(
                    fn('lower', col('skills.name')),
                    skill.toLowerCase()
                );
                skillsInclude.required = true;
            }
        }

        const profiles = await CandidateProfile.findAll({
            where,
            include,
            distinct: true,
            order: [['id', 'ASC']]
        });

        return res.json({
            message: 'Candidate profiles fetched successfully',
            profiles
        });
    } catch (error) {
        next(error);
    }
};

const getCandidateProfileById = async (req, res, next) => {
    try {
        if (!/^\d+$/.test(String(req.params.id))) {
            return res.status(404).json({
                message: 'Route not found'
            });
        }

        const profile = await CandidateProfile.findByPk(req.params.id, {
            include: [
                {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'fullName']
                },
                {
                    model: Skill,
                    as: 'skills',
                    attributes: ['id', 'name'],
                    through: {
                        attributes: []
                    }
                }
            ]
        });

        if (!profile) {
            return res.status(404).json({
                message: 'Candidate profile not found'
            });
        }

        return res.json({
            message: 'Candidate profile fetched successfully',
            profile
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getMyCandidateProfile,
    createMyCandidateProfile,
    updateMyCandidateProfile,
    getCandidateProfiles,
    getCandidateProfileById,
    addSkillToMyCandidateProfile,
    removeSkillFromMyCandidateProfile,
};