const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const allowRoles = require('../middlewares/role.middleware');
const ROLES = require('../constants/roles');
const {
    getMyCompany,
    getCompanyById,
    createMyCompany,
    updateMyCompany
} = require('../controllers/company.controller');

const router = express.Router();

router.get(
    '/my',
    authMiddleware,
    allowRoles(ROLES.EMPLOYER),
    getMyCompany
);

router.post(
    '/',
    authMiddleware,
    allowRoles(ROLES.EMPLOYER),
    createMyCompany
);

router.put(
    '/:id',
    authMiddleware,
    allowRoles(ROLES.EMPLOYER),
    updateMyCompany
);

router.get(
    '/:id',
    authMiddleware,
    allowRoles(ROLES.EMPLOYER),
    getCompanyById
);

module.exports = router;