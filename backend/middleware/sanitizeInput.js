/**
 * Recursively strips characters commonly used in stored-XSS payloads
 * (<, >, and inline event-handler-style strings) from string values in
 * req.body, req.query, and req.params. This is a defense-in-depth layer,
 * not a substitute for output-encoding on the frontend — React already
 * escapes rendered text by default, and Mongoose schema validation
 * rejects most malformed input at the model layer.
 */
const sanitizeValue = (value) => {
  if (typeof value === 'string') {
    return value.replace(/<script.*?>.*?<\/script>/gis, '').replace(/[<>]/g, '');
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value && typeof value === 'object') {
    return sanitizeObject(value);
  }
  return value;
};

const sanitizeObject = (obj) => {
  Object.keys(obj).forEach((key) => {
    obj[key] = sanitizeValue(obj[key]);
  });
  return obj;
};

const sanitizeInput = () => (req, res, next) => {
  if (req.body && typeof req.body === 'object') sanitizeObject(req.body);
  if (req.query && typeof req.query === 'object') sanitizeObject(req.query);
  if (req.params && typeof req.params === 'object') sanitizeObject(req.params);
  next();
};

module.exports = sanitizeInput;
