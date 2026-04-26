const getHealth = (req, res) => {
    res.status(200).json({ message: 'API is working' });
};

module.exports = {
    getHealth
};