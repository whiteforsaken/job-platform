const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');
const ROLES = require('../constants/roles');
const applicationController = require('../controllers/application.controller');

const router = express.Router();

router.get(
    '/my',
    authMiddleware,
    roleMiddleware(ROLES.CANDIDATE),
    applicationController.getMyApplications
);

router.post(
    '/',
    authMiddleware,
    roleMiddleware(ROLES.CANDIDATE),
    applicationController.createApplication
);

router.patch(
    '/:id/status',
    authMiddleware,
    roleMiddleware(ROLES.EMPLOYER),
    applicationController.updateApplicationStatus
);

module.exports = router;