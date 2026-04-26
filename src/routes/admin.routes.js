const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');
const ROLES = require('../constants/roles');
const adminController = require('../controllers/admin.controller');

const router = express.Router();

router.get(
    '/users',
    authMiddleware,
    roleMiddleware(ROLES.ADMIN),
    adminController.getAllUsers
);

router.get(
    '/vacancies',
    authMiddleware,
    roleMiddleware(ROLES.ADMIN),
    adminController.getAllVacancies
);

router.patch(
    '/users/:id/block',
    authMiddleware,
    roleMiddleware(ROLES.ADMIN),
    adminController.blockUserById
);

router.delete(
    '/vacancies/:id',
    authMiddleware,
    roleMiddleware(ROLES.ADMIN),
    adminController.deleteVacancyById
);

module.exports = router;