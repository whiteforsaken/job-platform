const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');
const ROLES = require('../constants/roles');
const favoriteController = require('../controllers/favorite.controller');

const router = express.Router();

router.get(
    '/',
    authMiddleware,
    roleMiddleware(ROLES.CANDIDATE),
    favoriteController.getMyFavoriteVacancies
);

router.post(
    '/:vacancyId',
    authMiddleware,
    roleMiddleware(ROLES.CANDIDATE),
    favoriteController.addFavoriteVacancy
);

router.delete(
    '/:vacancyId',
    authMiddleware,
    roleMiddleware(ROLES.CANDIDATE),
    favoriteController.removeFavoriteVacancy
);

module.exports = router;