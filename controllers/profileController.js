// controllers/profileController.js — handles requests and builds responses
const Profile = require('../models/profileModel');

// Helper: creates an error with an HTTP status for the error handler
function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

// Helper: converts :id to a number, returns null if it is not a positive integer
function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// GET /api/profiles
function getAllProfiles(req, res) {
  const profiles = Profile.findAll();
  res.status(200).json({ count: profiles.length, data: profiles });
}

// GET /api/profiles/:id
function getProfileById(req, res, next) {
  const id = parseId(req.params.id);
  if (id === null) return next(httpError(400, 'Profile ID must be a positive integer'));

  const profile = Profile.findById(id);
  if (!profile) return next(httpError(404, `Profile with ID ${id} not found`));

  res.status(200).json({ data: profile });
}

// POST /api/profiles
function createProfile(req, res) {
  const profile = Profile.create(req.body);
  res.status(201).json({ message: 'Profile created successfully', data: profile });
}

// PUT /api/profiles/:id
function updateProfile(req, res, next) {
  const id = parseId(req.params.id);
  if (id === null) return next(httpError(400, 'Profile ID must be a positive integer'));

  const profile = Profile.update(id, req.body);
  if (!profile) return next(httpError(404, `Profile with ID ${id} not found`));

  res.status(200).json({ message: 'Profile updated successfully', data: profile });
}

// DELETE /api/profiles/:id
function deleteProfile(req, res, next) {
  const id = parseId(req.params.id);
  if (id === null) return next(httpError(400, 'Profile ID must be a positive integer'));

  const profile = Profile.remove(id);
  if (!profile) return next(httpError(404, `Profile with ID ${id} not found`));

  res.status(200).json({ message: 'Profile deleted successfully', data: profile });
}

module.exports = {
  getAllProfiles,
  getProfileById,
  createProfile,
  updateProfile,
  deleteProfile,
};
