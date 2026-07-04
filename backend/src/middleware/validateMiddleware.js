// Minimal request validation middleware
// usage: validateFields(['field1','field2']) - ensures req.body has them
module.exports = function validateFields(fields) {
  return (req, res, next) => {
    const missing = [];
    fields.forEach((f) => {
      if (req.body == null || req.body[f] == null || req.body[f] === "") {
        missing.push(f);
      }
    });
    if (missing.length) {
      const err = new Error(`Missing required fields: ${missing.join(", ")}`);
      err.status = 400;
      return next(err);
    }
    next();
  };
};
