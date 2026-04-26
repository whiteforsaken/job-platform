const express = require('express');
const skillController = require('../controllers/skill.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', authMiddleware, skillController.getAllSkills);

module.exports = router;