const path = require('path');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const env = require('./config/env');
const apiRoutes = require('./routes');
const notFound = require('./middlewares/not-found.middleware');
const errorHandler = require('./middlewares/error.middleware');

const app = express();

app.use(
    cors({
        origin: env.CLIENT_URL,
        credentials: true
    })
);

app.use(express.json());
app.use(cookieParser());

app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api', apiRoutes);

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'login.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'register.html'));
});

app.get('/vacancies', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'vacancies.html'));
});

app.get('/candidate', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'candidate.html'));
});

app.get('/candidate/profile', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'candidate-profile.html'));
});

app.get('/candidate/skills', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'candidate-skills.html'));
});

app.get('/candidate/favorites', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'candidate-favorites.html'));
});

app.get('/candidate/applications', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'candidate-applications.html'));
});


app.get('/employer', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'employer.html'));
});

app.get('/employer/company', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'employer-company.html'));
});

app.get('/employer/vacancies', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'employer-vacancies.html'));
});

app.get('/employer/vacancies/new', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'employer-vacancy-form.html'));
});

app.get('/employer/vacancies/:id/edit', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'employer-vacancy-form.html'));
});

app.get('/employer/vacancies/:id/applications', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'employer-vacancy-applications.html'));
});

app.get('/employer/candidates', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'employer-candidates.html'));
});

app.get('/employer/candidates/:id', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'employer-candidate-profile.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'admin.html'));
});

app.get('/admin/users', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'admin-users.html'));
});

app.get('/admin/vacancies', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'admin-vacancies.html'));
});

app.get('/vacancies/:id', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'vacancy-detail.html'));
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;