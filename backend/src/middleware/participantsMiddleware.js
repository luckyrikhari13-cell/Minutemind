// Parse and validate participants field from multipart/form-data
// Expects `participants` field to be a JSON string representing an array of {name, email}

function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  // simple email regex
  const re = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  return re.test(email);
}

module.exports = (req, res, next) => {
  console.log("DEBUG req.body:", req.body);
  console.log("DEBUG req.file:", req.file ? req.file.fieldname : "none");
  // multer should have populated req.file
  if (!req.file) {
    const err = new Error('Audio file (audio) is required');
    err.status = 400;
    return next(err);
  }

  const raw = req.body && req.body.participants;
  if (!raw) {
    const err = new Error('Participants field is required');
    err.status = 400;
    return next(err);
  }

  let participants;
  try {
    participants = typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch (e) {
    const err = new Error('Participants must be valid JSON');
    err.status = 400;
    return next(err);
  }

  if (!Array.isArray(participants) || participants.length === 0) {
    const err = new Error('Participants must be a non-empty array');
    err.status = 400;
    return next(err);
  }

  const errors = [];
  participants.forEach((p, idx) => {
    if (!p || typeof p !== 'object') {
      errors.push(`Participant at index ${idx} must be an object`);
      return;
    }
    if (!p.name || typeof p.name !== 'string' || !p.name.trim()) {
      errors.push(`Participant at index ${idx} is missing a valid name`);
    }
    if (!p.email || !isValidEmail(p.email)) {
      errors.push(`Participant at index ${idx} has an invalid email`);
    }
  });

  if (errors.length) {
    const err = new Error(`Participants validation failed: ${errors.join('; ')}`);
    err.status = 400;
    return next(err);
  }

  // Attach parsed participants for downstream handlers
  req.participants = participants;
  return next();
};
