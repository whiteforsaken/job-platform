const { FavoriteVacancy, Vacancy, Company } = require('../../models');

async function addFavoriteVacancy(userId, vacancyId) {
    const vacancy = await Vacancy.findOne({
        where: {
            id: vacancyId,
            status: 'published'
        }
    });

    if (!vacancy) {
        const error = new Error('Вакансия не найдена');
        error.status = 404;
        throw error;
    }

    const existingFavorite = await FavoriteVacancy.findOne({
        where: {
            userId,
            vacancyId: vacancy.id
        }
    });

    if (existingFavorite) {
        const error = new Error('Вакансия уже добавлена в избранное');
        error.status = 400;
        throw error;
    }

    const favorite = await FavoriteVacancy.create({
        userId,
        vacancyId: vacancy.id
    });

    return favorite;
}

async function getMyFavoriteVacancies(userId) {
    const favorites = await FavoriteVacancy.findAll({
        where: { userId },
        include: [
            {
                model: Vacancy,
                as: 'vacancy',
                include: [
                    {
                        model: Company,
                        as: 'company',
                        attributes: ['id', 'name', 'website']
                    }
                ]
            }
        ],
        order: [['id', 'DESC']]
    });

    return favorites;
}

async function removeFavoriteVacancy(userId, vacancyId) {
    const favorite = await FavoriteVacancy.findOne({
        where: {
            userId,
            vacancyId
        }
    });

    if (!favorite) {
        const error = new Error('Вакансия не найдена в избранном');
        error.status = 404;
        throw error;
    }

    await favorite.destroy();
}

module.exports = {
    addFavoriteVacancy,
    getMyFavoriteVacancies,
    removeFavoriteVacancy
};

