const { User } = require('../../models');
const { Op } = require('sequelize');


function isNumericId(value) {
    return /^\d+$/.test(String(value));
}

const getUserById = async (req, res, next) => {
    try {
        if (!isNumericId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid user id'
            });
        }

        if (String(req.user.id) !== String(req.params.id)) {
            return res.status(403).json({
                message: 'Access denied'
            });
        }

        const user = await User.findByPk(req.params.id, {
            attributes: ['id', 'email', 'fullName', 'role', 'isBlocked']
        });

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        return res.json({
            message: 'User fetched successfully',
            user
        });
    } catch (error) {
        next(error);
    }
};

const updateUserById = async (req, res, next) => {
    try {
        if (!isNumericId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid user id'
            });
        }

        if (String(req.user.id) !== String(req.params.id)) {
            return res.status(403).json({
                message: 'Access denied'
            });
        }

        const { email, fullName } = req.body || {};

        if (email === undefined && fullName === undefined) {
            return res.status(400).json({
                message: 'Nothing to update'
            });
        }

        const user = await User.findByPk(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (email !== undefined) {
            if (typeof email !== 'string' || !email.trim()) {
                return res.status(400).json({
                    message: 'Email cannot be empty'
                });
            }

            const existingUser = await User.findOne({
                where: {
                    email: email.trim(),
                    id: {
                        [Op.ne]: user.id
                    }
                }
            });

            if (existingUser) {
                return res.status(400).json({
                    message: 'User with this email already exists'
                });
            }

            user.email = email.trim();
        }

        if (fullName !== undefined) {
            if (typeof fullName !== 'string' || !fullName.trim()) {
                return res.status(400).json({
                    message: 'Full name cannot be empty'
                });
            }

            user.fullName = fullName.trim();
        }

        await user.save();

        return res.json({
            message: 'User updated successfully',
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                isBlocked: user.isBlocked
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getUserById,
    updateUserById
};
