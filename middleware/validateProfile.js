// middleware/validateProfile.js — checks required fields before create/update
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REQUIRED_FIELDS = ['name', 'email', 'title', 'bio'];

function validateProfile(req, res, next) {
  const body = req.body || {};
  const errors = [];

  // Every required field must be a non-empty string
  for (const field of REQUIRED_FIELDS) {
    if (typeof body[field] !== 'string' || body[field].trim() === '') {
      errors.push(`${field} is required and must be a non-empty string`);
    }
  }

  // Email format
  if (typeof body.email === 'string' && body.email.trim() !== '' && !EMAIL_REGEX.test(body.email)) {
    errors.push('email must be a valid email address');
  }

  // Skills are optional, but if sent they must be an array of strings
  if (body.skills !== undefined) {
    const ok = Array.isArray(body.skills) && body.skills.every((s) => typeof s === 'string');
    if (!ok) {
      errors.push('skills must be an array of strings');
    }
  }

  if (errors.length > 0) {
    const err = new Error('Validation failed');
    err.status = 400;
    err.details = errors;
    return next(err); // send to the centralized error handler
  }

  next(); // data is valid → go to the controller
}

module.exports = validateProfile;
