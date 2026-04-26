const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const allowRoles = require('../middlewares/role.middleware');
const ROLES = require('../constants/roles');
const {
    getMyCandidateProfile,
    createMyCandidateProfile,
    updateMyCandidateProfile,
    addSkillToMyCandidateProfile,
    getCandidateProfiles,
    getCandidateProfileById,
    removeSkillFromMyCandidateProfile,
} = require('../controllers/candidate-profile.controller');

const router = express.Router();

router.get(
    '/me',
    authMiddleware,
    allowRoles(ROLES.CANDIDATE),
    getMyCandidateProfile
);

router.post(
    '/me/skills',
    authMiddleware,
    allowRoles(ROLES.CANDIDATE),
    addSkillToMyCandidateProfile
);

router.delete(
    '/me/skills/:skillId',
    authMiddleware,
    allowRoles(ROLES.CANDIDATE),
    removeSkillFromMyCandidateProfile
);

router.post(
    '/',
    authMiddleware,
    allowRoles(ROLES.CANDIDATE),
    createMyCandidateProfile
);

router.get(
    '/',
    authMiddleware,
    allowRoles(ROLES.EMPLOYER),
    getCandidateProfiles
);

router.put(
    '/:id',
    authMiddleware,
    allowRoles(ROLES.CANDIDATE),
    updateMyCandidateProfile
);

router.get(
    '/:id',
    authMiddleware,
    allowRoles(ROLES.EMPLOYER),
    getCandidateProfileById
);

module.exports = router;