const applicationService = require('../services/application.service');

async function createApplication(req, res, next) {
    try {
        const { vacancyId } = req.body;

        if (!/^\d+$/.test(String(vacancyId))) {
            return res.status(400).json({
                message: 'Vacancy id must be numeric'
            });
        }

        const application = await applicationService.createApplication(
            req.user.id,
            vacancyId
        );

        return res.status(201).json({
            message: 'Application created successfully',
            application
        });
    } catch (error) {
        next(error);
    }
}

async function getMyApplications(req, res, next) {
    try {
        const applications = await applicationService.getMyApplications(req.user.id);

        return res.json({
            message: 'Applications fetched successfully',
            applications
        });
    } catch (error) {
        next(error);
    }
}

async function getApplicationsForMyVacancy(req, res, next) {
    try {
        if (!/^\d+$/.test(String(req.params.id))) {
            return res.status(404).json({
                message: 'Route not found'
            });
        }

        const applications = await applicationService.getApplicationsForMyVacancy(
            req.user.id,
            req.params.id
        );

        return res.json({
            message: 'Applications fetched successfully',
            applications
        });
    } catch (error) {
        next(error);
    }
}

async function updateApplicationStatus(req, res, next) {
    try {
        if (!/^\d+$/.test(String(req.params.id))) {
            return res.status(404).json({
                message: 'Route not found'
            });
        }

        const application = await applicationService.updateApplicationStatus(
            req.user.id,
            req.params.id,
            req.body.status
        );

        return res.json({
            message: 'Application status updated successfully',
            application
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    createApplication,
    getMyApplications,
    getApplicationsForMyVacancy,
    updateApplicationStatus
};