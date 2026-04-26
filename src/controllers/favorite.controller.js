const favoriteService = require('../services/favorite.service');

async function addFavoriteVacancy(req, res, next) {
    try {
        if (!/^\d+$/.test(String(req.params.vacancyId))) {
            return res.status(404).json({
                message: 'Route not found'
            });
        }

        const favorite = await favoriteService.addFavoriteVacancy(
            req.user.id,
            req.params.vacancyId
        );

        return res.status(201).json({
            message: 'Vacancy added to favorites successfully',
            favorite
        });
    } catch (error) {
        next(error);
    }
}

async function getMyFavoriteVacancies(req, res, next) {
    try {
        const favorites = await favoriteService.getMyFavoriteVacancies(req.user.id);

        return res.json({
            message: 'Favorite vacancies fetched successfully',
            favorites
        });
    } catch (error) {
        next(error);
    }
}

async function removeFavoriteVacancy(req, res, next) {
    try {
        if (!/^\d+$/.test(String(req.params.vacancyId))) {
            return res.status(404).json({
                message: 'Route not found'
            });
        }

        await favoriteService.removeFavoriteVacancy(
            req.user.id,
            req.params.vacancyId
        );

        return res.json({
            message: 'Vacancy removed from favorites successfully'
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    addFavoriteVacancy,
    getMyFavoriteVacancies,
    removeFavoriteVacancy
};