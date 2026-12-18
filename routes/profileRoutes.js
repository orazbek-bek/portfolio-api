// routes/profileRoutes.js — defines endpoints and connects them to controllers
const express = require('express');
const controller = require('../controllers/profileController');
const validateProfile = require('../middleware/validateProfile');

const router = express.Router();

// Paths are relative to /api/profiles (mounted in app.js)
router.get('/', controller.getAllProfiles);
router.get('/:id', controller.getProfileById);
router.post('/', validateProfile, controller.createProfile);
router.put('/:id', validateProfile, controller.updateProfile);
router.delete('/:id', controller.deleteProfile);

module.exports = router;
