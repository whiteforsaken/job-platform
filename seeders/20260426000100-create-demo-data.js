'use strict';

const bcrypt = require('bcryptjs');

async function findOne(queryInterface, Sequelize, sql, replacements) {
  const rows = await queryInterface.sequelize.query(sql, {
    replacements,
    type: Sequelize.QueryTypes.SELECT
  });

  return rows[0] || null;
}

async function ensureUser(queryInterface, Sequelize, user) {
  const existingUser = await findOne(
    queryInterface,
    Sequelize,
    'SELECT id FROM users WHERE email = :email LIMIT 1',
    { email: user.email }
  );

  if (existingUser) {
    return existingUser.id;
  }

  const passwordHash = await bcrypt.hash(user.password, 10);

  const insertedRows = await queryInterface.bulkInsert(
    'users',
    [
      {
        email: user.email,
        password_hash: passwordHash,
        role: user.role,
        full_name: user.fullName,
        is_blocked: user.isBlocked
      }
    ],
    { returning: ['id'] }
  );

  if (Array.isArray(insertedRows) && insertedRows[0] && insertedRows[0].id) {
    return insertedRows[0].id;
  }

  const createdUser = await findOne(
    queryInterface,
    Sequelize,
    'SELECT id FROM users WHERE email = :email LIMIT 1',
    { email: user.email }
  );

  return createdUser.id;
}

async function ensureSkill(queryInterface, Sequelize, name) {
  const existingSkill = await findOne(
    queryInterface,
    Sequelize,
    'SELECT id FROM skills WHERE lower(name) = lower(:name) LIMIT 1',
    { name }
  );

  if (existingSkill) {
    return existingSkill.id;
  }

  await queryInterface.bulkInsert('skills', [{ name }]);

  const createdSkill = await findOne(
    queryInterface,
    Sequelize,
    'SELECT id FROM skills WHERE lower(name) = lower(:name) LIMIT 1',
    { name }
  );

  return createdSkill.id;
}

async function ensureCandidateProfile(queryInterface, Sequelize, profile) {
  const existingProfile = await findOne(
    queryInterface,
    Sequelize,
    'SELECT id FROM candidate_profiles WHERE user_id = :userId LIMIT 1',
    { userId: profile.userId }
  );

  if (existingProfile) {
    return existingProfile.id;
  }

  await queryInterface.bulkInsert('candidate_profiles', [
    {
      user_id: profile.userId,
      specialization: profile.specialization,
      about: profile.about,
      github_link: profile.githubLink
    }
  ]);

  const createdProfile = await findOne(
    queryInterface,
    Sequelize,
    'SELECT id FROM candidate_profiles WHERE user_id = :userId LIMIT 1',
    { userId: profile.userId }
  );

  return createdProfile.id;
}

async function ensureCompany(queryInterface, Sequelize, company) {
  const existingCompany = await findOne(
    queryInterface,
    Sequelize,
    'SELECT id FROM companies WHERE user_id = :userId LIMIT 1',
    { userId: company.userId }
  );

  if (existingCompany) {
    return existingCompany.id;
  }

  await queryInterface.bulkInsert('companies', [
    {
      user_id: company.userId,
      name: company.name,
      description: company.description,
      website: company.website
    }
  ]);

  const createdCompany = await findOne(
    queryInterface,
    Sequelize,
    'SELECT id FROM companies WHERE user_id = :userId LIMIT 1',
    { userId: company.userId }
  );

  return createdCompany.id;
}

async function ensureVacancy(queryInterface, Sequelize, vacancy) {
  const existingVacancy = await findOne(
    queryInterface,
    Sequelize,
    'SELECT id FROM vacancies WHERE company_id = :companyId AND title = :title LIMIT 1',
    { companyId: vacancy.companyId, title: vacancy.title }
  );

  if (existingVacancy) {
    return existingVacancy.id;
  }

  await queryInterface.bulkInsert('vacancies', [
    {
      company_id: vacancy.companyId,
      title: vacancy.title,
      specialization: vacancy.specialization,
      description: vacancy.description,
      requirements: vacancy.requirements,
      salary: vacancy.salary,
      location: vacancy.location,
      employment_type: vacancy.employmentType,
      work_format: vacancy.workFormat,
      status: vacancy.status
    }
  ]);

  const createdVacancy = await findOne(
    queryInterface,
    Sequelize,
    'SELECT id FROM vacancies WHERE company_id = :companyId AND title = :title LIMIT 1',
    { companyId: vacancy.companyId, title: vacancy.title }
  );

  return createdVacancy.id;
}

async function ensureCandidateSkill(queryInterface, Sequelize, profileId, skillId) {
  const existingRecord = await findOne(
    queryInterface,
    Sequelize,
    'SELECT id FROM candidate_skills WHERE profile_id = :profileId AND skill_id = :skillId LIMIT 1',
    { profileId, skillId }
  );

  if (!existingRecord) {
    await queryInterface.bulkInsert('candidate_skills', [{ profile_id: profileId, skill_id: skillId }]);
  }
}

async function ensureVacancySkill(queryInterface, Sequelize, vacancyId, skillId) {
  const existingRecord = await findOne(
    queryInterface,
    Sequelize,
    'SELECT id FROM vacancy_skills WHERE vacancy_id = :vacancyId AND skill_id = :skillId LIMIT 1',
    { vacancyId, skillId }
  );

  if (!existingRecord) {
    await queryInterface.bulkInsert('vacancy_skills', [{ vacancy_id: vacancyId, skill_id: skillId }]);
  }
}

async function ensureApplication(queryInterface, Sequelize, vacancyId, profileId, status) {
  const existingApplication = await findOne(
    queryInterface,
    Sequelize,
    'SELECT id FROM applications WHERE vacancy_id = :vacancyId AND profile_id = :profileId LIMIT 1',
    { vacancyId, profileId }
  );

  if (!existingApplication) {
    await queryInterface.bulkInsert('applications', [{ vacancy_id: vacancyId, profile_id: profileId, status }]);
  }
}

async function ensureFavorite(queryInterface, Sequelize, userId, vacancyId) {
  const existingFavorite = await findOne(
    queryInterface,
    Sequelize,
    'SELECT id FROM favorite_vacancies WHERE user_id = :userId AND vacancy_id = :vacancyId LIMIT 1',
    { userId, vacancyId }
  );

  if (!existingFavorite) {
    await queryInterface.bulkInsert('favorite_vacancies', [{ user_id: userId, vacancy_id: vacancyId }]);
  }
}

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const candidateUserId = await ensureUser(queryInterface, Sequelize, {
      email: 'candidate@example.com',
      password: 'candidate123',
      role: 'candidate',
      fullName: 'Иван Кандидат',
      isBlocked: false
    });

    const secondCandidateUserId = await ensureUser(queryInterface, Sequelize, {
      email: 'anna@example.com',
      password: 'candidate123',
      role: 'candidate',
      fullName: 'Анна Фронтенд',
      isBlocked: false
    });

    const blockedCandidateUserId = await ensureUser(queryInterface, Sequelize, {
      email: 'blocked@example.com',
      password: 'blocked123',
      role: 'candidate',
      fullName: 'Заблокированный пользователь',
      isBlocked: true
    });

    const employerUserId = await ensureUser(queryInterface, Sequelize, {
      email: 'employer@example.com',
      password: 'employer123',
      role: 'employer',
      fullName: 'Олег Работодатель',
      isBlocked: false
    });

    const secondEmployerUserId = await ensureUser(queryInterface, Sequelize, {
      email: 'employer2@example.com',
      password: 'employer123',
      role: 'employer',
      fullName: 'Мария Рекрутер',
      isBlocked: false
    });

    const candidateProfileId = await ensureCandidateProfile(queryInterface, Sequelize, {
      userId: candidateUserId,
      specialization: 'Backend',
      about: 'Backend-разработчик. Интересуюсь Node.js, PostgreSQL и REST API.',
      githubLink: 'https://github.com/demo-backend'
    });

    const secondCandidateProfileId = await ensureCandidateProfile(queryInterface, Sequelize, {
      userId: secondCandidateUserId,
      specialization: 'Frontend',
      about: 'Frontend-разработчик. Работаю с JavaScript, HTML, CSS и React.',
      githubLink: 'https://github.com/demo-frontend'
    });

    await ensureCandidateProfile(queryInterface, Sequelize, {
      userId: blockedCandidateUserId,
      specialization: 'QA',
      about: 'Тестовый заблокированный пользователь.',
      githubLink: null
    });

    const companyId = await ensureCompany(queryInterface, Sequelize, {
      userId: employerUserId,
      name: 'TechHire Demo',
      description: 'Демонстрационная IT-компания для проверки сценариев работодателя.',
      website: 'https://techhire.example.com'
    });

    const secondCompanyId = await ensureCompany(queryInterface, Sequelize, {
      userId: secondEmployerUserId,
      name: 'Second IT Company',
      description: 'Вторая демонстрационная компания.',
      website: 'https://second-it.example.com'
    });

    const nodeSkillId = await ensureSkill(queryInterface, Sequelize, 'Node.js');
    const postgresSkillId = await ensureSkill(queryInterface, Sequelize, 'PostgreSQL');
    const javascriptSkillId = await ensureSkill(queryInterface, Sequelize, 'JavaScript');
    const htmlSkillId = await ensureSkill(queryInterface, Sequelize, 'HTML');
    const cssSkillId = await ensureSkill(queryInterface, Sequelize, 'CSS');
    const reactSkillId = await ensureSkill(queryInterface, Sequelize, 'React');
    const dockerSkillId = await ensureSkill(queryInterface, Sequelize, 'Docker');
    const gitSkillId = await ensureSkill(queryInterface, Sequelize, 'Git');

    await ensureCandidateSkill(queryInterface, Sequelize, candidateProfileId, nodeSkillId);
    await ensureCandidateSkill(queryInterface, Sequelize, candidateProfileId, postgresSkillId);
    await ensureCandidateSkill(queryInterface, Sequelize, candidateProfileId, gitSkillId);

    await ensureCandidateSkill(queryInterface, Sequelize, secondCandidateProfileId, javascriptSkillId);
    await ensureCandidateSkill(queryInterface, Sequelize, secondCandidateProfileId, htmlSkillId);
    await ensureCandidateSkill(queryInterface, Sequelize, secondCandidateProfileId, cssSkillId);
    await ensureCandidateSkill(queryInterface, Sequelize, secondCandidateProfileId, reactSkillId);

    const backendVacancyId = await ensureVacancy(queryInterface, Sequelize, {
      companyId,
      title: 'Backend Developer',
      specialization: 'Backend',
      description: 'Разработка backend-части веб-платформы на Node.js и Express.',
      requirements: 'Опыт работы с REST API, PostgreSQL, Sequelize и Git.',
      salary: '120000-180000 руб.',
      location: 'Москва',
      employmentType: 'full_time',
      workFormat: 'hybrid',
      status: 'published'
    });

    const frontendVacancyId = await ensureVacancy(queryInterface, Sequelize, {
      companyId,
      title: 'Frontend Developer',
      specialization: 'Frontend',
      description: 'Разработка интерфейсов на HTML, CSS и JavaScript.',
      requirements: 'Знание JavaScript, адаптивной верстки и работы с API.',
      salary: '100000-150000 руб.',
      location: 'Удаленно',
      employmentType: 'full_time',
      workFormat: 'remote',
      status: 'draft'
    });

    const devopsVacancyId = await ensureVacancy(queryInterface, Sequelize, {
      companyId,
      title: 'DevOps Engineer',
      specialization: 'DevOps',
      description: 'Поддержка инфраструктуры и контейнеризация приложений.',
      requirements: 'Docker, PostgreSQL, базовые знания Linux.',
      salary: '130000-190000 руб.',
      location: 'Санкт-Петербург',
      employmentType: 'contract',
      workFormat: 'remote',
      status: 'archived'
    });

    const qaVacancyId = await ensureVacancy(queryInterface, Sequelize, {
      companyId: secondCompanyId,
      title: 'QA Engineer',
      specialization: 'QA',
      description: 'Ручное тестирование веб-приложений и проверка пользовательских сценариев.',
      requirements: 'Понимание клиент-серверной архитектуры и базовый JavaScript.',
      salary: '80000-120000 руб.',
      location: 'Казань',
      employmentType: 'full_time',
      workFormat: 'office',
      status: 'published'
    });

    await ensureVacancySkill(queryInterface, Sequelize, backendVacancyId, nodeSkillId);
    await ensureVacancySkill(queryInterface, Sequelize, backendVacancyId, postgresSkillId);
    await ensureVacancySkill(queryInterface, Sequelize, backendVacancyId, gitSkillId);

    await ensureVacancySkill(queryInterface, Sequelize, frontendVacancyId, javascriptSkillId);
    await ensureVacancySkill(queryInterface, Sequelize, frontendVacancyId, htmlSkillId);
    await ensureVacancySkill(queryInterface, Sequelize, frontendVacancyId, cssSkillId);
    await ensureVacancySkill(queryInterface, Sequelize, frontendVacancyId, reactSkillId);

    await ensureVacancySkill(queryInterface, Sequelize, devopsVacancyId, dockerSkillId);
    await ensureVacancySkill(queryInterface, Sequelize, devopsVacancyId, postgresSkillId);

    await ensureVacancySkill(queryInterface, Sequelize, qaVacancyId, javascriptSkillId);

    await ensureApplication(queryInterface, Sequelize, backendVacancyId, candidateProfileId, 'new');
    await ensureApplication(queryInterface, Sequelize, backendVacancyId, secondCandidateProfileId, 'in_review');

    await ensureFavorite(queryInterface, Sequelize, candidateUserId, backendVacancyId);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('favorite_vacancies', null, {});
    await queryInterface.bulkDelete('applications', null, {});
    await queryInterface.bulkDelete('vacancy_skills', null, {});
    await queryInterface.bulkDelete('candidate_skills', null, {});
    await queryInterface.bulkDelete('vacancies', null, {});
    await queryInterface.bulkDelete('skills', null, {});
    await queryInterface.bulkDelete('companies', null, {});
    await queryInterface.bulkDelete('candidate_profiles', null, {});
    await queryInterface.bulkDelete('users', {
      email: [
        'candidate@example.com',
        'anna@example.com',
        'blocked@example.com',
        'employer@example.com',
        'employer2@example.com'
      ]
    });
  }
};
