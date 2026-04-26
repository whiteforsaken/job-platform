const skillService = require('../services/skill.service');

async function getAllSkills(req, res, next) {
    try {
        const skills = await skillService.getAllSkills();

        return res.json({
            message: 'Skills fetched successfully',
            skills
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getAllSkills
};