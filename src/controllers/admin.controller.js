const adminService = require('../services/admin.service');

async function getAllUsers(req, res, next) {
    try {
        const users = await adminService.getAllUsers();

        return res.json({
            message: 'Users fetched successfully',
            users
        });
    } catch (error) {
        next(error);
    }
}

async function getAllVacancies(req, res, next) {
    try {
        const vacancies = await adminService.getAllVacancies();

        return res.json({
            message: 'Vacancies fetched successfully',
            vacancies
        });
    } catch (error) {
        next(error);
    }
}

async function blockUserById(req, res, next) {
    try {
        if (!/^\d+$/.test(String(req.params.id))) {
            return res.status(404).json({
                message: 'Route not found'
            });
        }

        const user = await adminService.blockUserById(req.params.id, req.user.id);

        return res.json({
            message: 'User blocked successfully',
            user
        });
    } catch (error) {
        next(error);
    }
}

async function deleteVacancyById(req, res, next) {
    try {
        if (!/^\d+$/.test(String(req.params.id))) {
            return res.status(404).json({
                message: 'Route not found'
            });
        }

        await adminService.deleteVacancyById(req.params.id);

        return res.json({
            message: 'Vacancy deleted successfully'
        });
    } catch (error) {
        next(error);
    }
}


module.exports = {
    getAllUsers,
    getAllVacancies,
    blockUserById,
    deleteVacancyById
};