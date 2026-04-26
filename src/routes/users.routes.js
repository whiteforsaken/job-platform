const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const usersController = require('../controllers/users.controller');

const router = express.Router();

router.get('/:id', authMiddleware, usersController.getUserById);
router.put('/:id', authMiddleware, usersController.updateUserById);

module.exports = router;