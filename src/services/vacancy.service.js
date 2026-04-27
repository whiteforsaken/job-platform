const { Vacancy, Company, Skill, VacancySkill } = require('../../models');
const { Op, fn, col, where: sequelizeWhere } = require('sequelize');

const ALLOWED_EMPLOYMENT_TYPES = [
    'full_time',
    'part_time',
    'internship',
    'contract'
];

const ALLOWED_WORK_FORMATS = [
    'office',
    'remote',
    'hybrid'
];

const ALLOWED_STATUSES = [
    'draft',
    'published',
    'archived'
];

async function createVacancy(userId, vacancyData = {}) {
    const company = await Company.findOne({
        where: { userId },
    });

    if (!company) {
        const error = new Error('Company profile not found');
        error.status = 404;
        throw error;
    }

    const {
        title,
        specialization,
        description,
        requirements,
        salary,
        location,
        employmentType,
        workFormat,
        status,
    } = vacancyData;

    if (
        !title ||
        !specialization ||
        !description ||
        !requirements ||
        !employmentType ||
        !workFormat
    ) {
        const error = new Error('Required fields are missing');
        error.status = 400;
        throw error;
    }

    if (!String(title).trim()) {
        const error = new Error('Title cannot be empty');
        error.status = 400;
        throw error;
    }

    if (!String(specialization).trim()) {
        const error = new Error('Specialization cannot be empty');
        error.status = 400;
        throw error;
    }

    if (!String(description).trim()) {
        const error = new Error('Description cannot be empty');
        error.status = 400;
        throw error;
    }

    if (!String(requirements).trim()) {
        const error = new Error('Requirements cannot be empty');
        error.status = 400;
        throw error;
    }

    if (!ALLOWED_EMPLOYMENT_TYPES.includes(employmentType)) {
        const error = new Error(
            `Invalid employmentType. Allowed values: ${ALLOWED_EMPLOYMENT_TYPES.join(', ')}`
        );
        error.status = 400;
        throw error;
    }

    if (!ALLOWED_WORK_FORMATS.includes(workFormat)) {
        const error = new Error(
            `Invalid workFormat. Allowed values: ${ALLOWED_WORK_FORMATS.join(', ')}`
        );
        error.status = 400;
        throw error;
    }

    if (status && !ALLOWED_STATUSES.includes(status)) {
        const error = new Error(
            `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}`
        );
        error.status = 400;
        throw error;
    }

    const vacancy = await Vacancy.create({
        companyId: company.id,
        title: String(title).trim(),
        specialization: String(specialization).trim(),
        description: String(description).trim(),
        requirements: String(requirements).trim(),
        salary: salary || null,
        location: location || null,
        employmentType,
        workFormat,
        status: 'draft',
    });

    return vacancy;
}

async function getPublishedVacancies(filters = {}) {
    const where = {
        status: 'published',
    };

    const include = [
        {
            model: Company,
            as: 'company',
            attributes: ['id', 'name', 'website']
        }
    ];

    const searchQuery = filters.q ?? filters.search;

    if (searchQuery !== undefined) {
        const q = String(searchQuery).trim();

        if (q) {
            where[Op.or] = [
                { title: { [Op.iLike]: `%${q}%` } },
                { specialization: { [Op.iLike]: `%${q}%` } },
                { description: { [Op.iLike]: `%${q}%` } },
                { requirements: { [Op.iLike]: `%${q}%` } },
                { location: { [Op.iLike]: `%${q}%` } }
            ];
        }
    }

    if (filters.specialization !== undefined) {
        const specialization = String(filters.specialization).trim();

        if (specialization) {
            where.specialization = sequelizeWhere(
                fn('lower', col('Vacancy.specialization')),
                specialization.toLowerCase()
            );
        }
    }

    const workFormatFilter = filters.workFormat ?? filters.work_format;

    if (workFormatFilter !== undefined) {
        const workFormat = String(workFormatFilter).trim();

        if (workFormat) {
            where.workFormat = workFormat;
        }
    }

    const employmentTypeFilter = filters.employmentType ?? filters.employment_type;

    if (employmentTypeFilter !== undefined) {
        const employmentType = String(employmentTypeFilter).trim();

        if (employmentType) {
            where.employmentType = employmentType;
        }
    }

    const skillFilter = filters.skill;

    const skillsInclude = {
        model: Skill,
        as: 'skills',
        attributes: ['id', 'name'],
        through: {
            attributes: []
        }
    };

    if (skillFilter !== undefined) {
        const skill = String(skillFilter).trim();

        if (skill) {
            skillsInclude.where = sequelizeWhere(
                fn('lower', col('skills.name')),
                skill.toLowerCase()
            );
            skillsInclude.required = true;
        }
    }

    include.push(skillsInclude);

    return Vacancy.findAll({
        where,
        include,
        distinct: true,
        order: [['id', 'DESC']],
    });
}

async function getPublishedVacancyById(vacancyId) {
    const vacancy = await Vacancy.findOne({
        where: {
            id: vacancyId,
            status: 'published',
        },
        include: [
            {
                model: Company,
                as: 'company',
                attributes: ['id', 'name', 'description', 'website']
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

    if (!vacancy) {
        const error = new Error('Вакансия не найдена');
        error.status = 404;
        throw error;
    }

    return vacancy;
}

async function getMyVacancies(userId) {
    const company = await Company.findOne({
        where: { userId },
    });

    if (!company) {
        const error = new Error('Company profile not found');
        error.status = 404;
        throw error;
    }

    return Vacancy.findAll({
        where: { companyId: company.id },
        include: [
            {
                model: Skill,
                as: 'skills',
                attributes: ['id', 'name'],
                through: {
                    attributes: []
                }
            }
        ],
        order: [['id', 'DESC']],
    });
}

async function addSkillToMyVacancy(userId, vacancyId, skillData = {}) {
    const { name } = skillData;

    if (!name || !String(name).trim()) {
        const error = new Error('Skill name is required');
        error.status = 400;
        throw error;
    }

    const company = await Company.findOne({
        where: { userId },
    });

    if (!company) {
        const error = new Error('Company profile not found');
        error.status = 404;
        throw error;
    }

    const vacancy = await Vacancy.findOne({
        where: {
            id: vacancyId,
            companyId: company.id,
        },
    });

    if (!vacancy) {
        const error = new Error('Вакансия не найдена');
        error.status = 404;
        throw error;
    }

    const skillName = String(name).trim();
    const normalizedSkillName = skillName.toLowerCase();

    let skill = await Skill.findOne({
        where: sequelizeWhere(fn('lower', col('name')), normalizedSkillName)
    });

    if (!skill) {
        skill = await Skill.create({
            name: skillName
        });
    }

    const existingVacancySkill = await VacancySkill.findOne({
        where: {
            vacancyId: vacancy.id,
            skillId: skill.id
        }
    });

    if (existingVacancySkill) {
        const error = new Error('Skill already added to vacancy');
        error.status = 400;
        throw error;
    }

    await VacancySkill.create({
        vacancyId: vacancy.id,
        skillId: skill.id
    });

    return skill;
}

async function removeSkillFromMyVacancy(userId, vacancyId, skillId) {
    const company = await Company.findOne({
        where: { userId },
    });

    if (!company) {
        const error = new Error('Company profile not found');
        error.status = 404;
        throw error;
    }

    const vacancy = await Vacancy.findOne({
        where: {
            id: vacancyId,
            companyId: company.id,
        },
    });

    if (!vacancy) {
        const error = new Error('Вакансия не найдена');
        error.status = 404;
        throw error;
    }

    const vacancySkill = await VacancySkill.findOne({
        where: {
            vacancyId: vacancy.id,
            skillId,
        }
    });

    if (!vacancySkill) {
        const error = new Error('Skill not found in vacancy');
        error.status = 404;
        throw error;
    }

    await vacancySkill.destroy();
}

async function publishMyVacancy(userId, vacancyId) {
    const company = await Company.findOne({
        where: { userId },
    });

    if (!company) {
        const error = new Error('Company profile not found');
        error.status = 404;
        throw error;
    }

    const vacancy = await Vacancy.findOne({
        where: {
            id: vacancyId,
            companyId: company.id,
        },
    });

    if (!vacancy) {
        const error = new Error('Вакансия не найдена');
        error.status = 404;
        throw error;
    }

    vacancy.status = 'published';
    await vacancy.save();

    return vacancy;
}

async function unpublishMyVacancy(userId, vacancyId) {
    const company = await Company.findOne({
        where: { userId },
    });

    if (!company) {
        const error = new Error('Company profile not found');
        error.status = 404;
        throw error;
    }

    const vacancy = await Vacancy.findOne({
        where: {
            id: vacancyId,
            companyId: company.id,
        },
    });

    if (!vacancy) {
        const error = new Error('Вакансия не найдена');
        error.status = 404;
        throw error;
    }

    vacancy.status = 'archived';
    await vacancy.save();

    return vacancy;
}

async function updateMyVacancy(userId, vacancyId, updateData = {}) {
    const company = await Company.findOne({
        where: { userId },
    });

    if (!company) {
        const error = new Error('Company profile not found');
        error.status = 404;
        throw error;
    }

    const vacancy = await Vacancy.findOne({
        where: {
            id: vacancyId,
            companyId: company.id,
        },
    });

    if (!vacancy) {
        const error = new Error('Вакансия не найдена');
        error.status = 404;
        throw error;
    }

    const {
        title,
        specialization,
        description,
        requirements,
        salary,
        location,
        employmentType,
        workFormat,
        status,
    } = updateData;

    if (
        title === undefined &&
        specialization === undefined &&
        description === undefined &&
        requirements === undefined &&
        salary === undefined &&
        location === undefined &&
        employmentType === undefined &&
        workFormat === undefined
    ) {
        const error = new Error('No fields provided for update');
        error.status = 400;
        throw error;
    }

    if (title !== undefined && !String(title).trim()) {
        const error = new Error('Title cannot be empty');
        error.status = 400;
        throw error;
    }

    if (specialization !== undefined && !String(specialization).trim()) {
        const error = new Error('Specialization cannot be empty');
        error.status = 400;
        throw error;
    }

    if (description !== undefined && !String(description).trim()) {
        const error = new Error('Description cannot be empty');
        error.status = 400;
        throw error;
    }

    if (requirements !== undefined && !String(requirements).trim()) {
        const error = new Error('Requirements cannot be empty');
        error.status = 400;
        throw error;
    }

    if (
        employmentType !== undefined &&
        !ALLOWED_EMPLOYMENT_TYPES.includes(employmentType)
    ) {
        const error = new Error(
            `Invalid employmentType. Allowed values: ${ALLOWED_EMPLOYMENT_TYPES.join(', ')}`
        );
        error.status = 400;
        throw error;
    }

    if (
        workFormat !== undefined &&
        !ALLOWED_WORK_FORMATS.includes(workFormat)
    ) {
        const error = new Error(
            `Invalid workFormat. Allowed values: ${ALLOWED_WORK_FORMATS.join(', ')}`
        );
        error.status = 400;
        throw error;
    }

    if (
        status !== undefined &&
        !ALLOWED_STATUSES.includes(status)
    ) {
        const error = new Error(
            `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}`
        );
        error.status = 400;
        throw error;
    }

    const fieldsToUpdate = {};

    if (title !== undefined) fieldsToUpdate.title = String(title).trim();
    if (specialization !== undefined) fieldsToUpdate.specialization = String(specialization).trim();
    if (description !== undefined) fieldsToUpdate.description = String(description).trim();
    if (requirements !== undefined) fieldsToUpdate.requirements = String(requirements).trim();
    if (salary !== undefined) fieldsToUpdate.salary = salary;
    if (location !== undefined) fieldsToUpdate.location = location;
    if (employmentType !== undefined) fieldsToUpdate.employmentType = employmentType;
    if (workFormat !== undefined) fieldsToUpdate.workFormat = workFormat;
await vacancy.update(fieldsToUpdate);

    return vacancy;
}

module.exports = {
    createVacancy,
    getPublishedVacancies,
    getPublishedVacancyById,
    getMyVacancies,
    addSkillToMyVacancy,
    removeSkillFromMyVacancy,
    publishMyVacancy,
    unpublishMyVacancy,
    updateMyVacancy,
};

