const { Company } = require('../../models');

const getMyCompany = async (req, res, next) => {
    try {
        const company = await Company.findOne({
            where: {
                userId: req.user.id
            }
        });

        if (!company) {
            return res.status(404).json({
                message: 'Company profile not found'
            });
        }

        return res.json({
            message: 'Company profile fetched successfully',
            company
        });
    } catch (error) {
        next(error);
    }
};

const getCompanyById = async (req, res, next) => {
    try {
        if (!/^\d+$/.test(String(req.params.id))) {
            return res.status(404).json({
                message: 'Route not found'
            });
        }

        const company = await Company.findByPk(req.params.id);

        if (!company) {
            return res.status(404).json({
                message: 'Company profile not found'
            });
        }

        return res.json({
            message: 'Company profile fetched successfully',
            company
        });
    } catch (error) {
        next(error);
    }
};

const createMyCompany = async (req, res, next) => {
    try {
        const { name, description, website } = req.body || {};

        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                message: 'Company name is required'
            });
        }

        if (description !== undefined && typeof description !== 'string') {
            return res.status(400).json({
                message: 'Description must be a string'
            });
        }

        if (website !== undefined && typeof website !== 'string') {
            return res.status(400).json({
                message: 'Website must be a string'
            });
        }

        const existingCompany = await Company.findOne({
            where: {
                userId: req.user.id
            }
        });

        if (existingCompany) {
            return res.status(400).json({
                message: 'Company profile already exists'
            });
        }

        const company = await Company.create({
            userId: req.user.id,
            name: name.trim(),
            description,
            website
        });

        return res.status(201).json({
            message: 'Company profile created successfully',
            company
        });
    } catch (error) {
        next(error);
    }
};

const updateMyCompany = async (req, res, next) => {
    try {
        const { name, description, website } = req.body || {};

        const company = await Company.findOne({
            where: {
                userId: req.user.id
            }
        });

        if (!company) {
            return res.status(404).json({
                message: 'Company profile not found'
            });
        }

        if (req.params.id !== undefined) {
            if (!/^\d+$/.test(String(req.params.id))) {
                return res.status(404).json({
                    message: 'Route not found'
                });
            }

            if (String(req.params.id) !== String(company.id)) {
                return res.status(403).json({
                    message: 'Access denied'
                });
            }
        }

        if (
            name === undefined &&
            description === undefined &&
            website === undefined
        ) {
            return res.status(400).json({
                message: 'Nothing to update'
            });
        }

        if (name !== undefined) {
            if (typeof name !== 'string' || !name.trim()) {
                return res.status(400).json({
                    message: 'Company name cannot be empty'
                });
            }

            company.name = name.trim();
        }

        if (description !== undefined) {
            company.description = description;
        }

        if (website !== undefined) {
            company.website = website;
        }

        await company.save();

        return res.json({
            message: 'Company profile updated successfully',
            company
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getMyCompany,
    getCompanyById,
    createMyCompany,
    updateMyCompany,
};