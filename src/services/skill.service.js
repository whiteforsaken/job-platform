const { Skill } = require('../../models');

async function getAllSkills() {
    return Skill.findAll({
        order: [['name', 'ASC']]
    });
}

module.exports = {
    getAllSkills
};