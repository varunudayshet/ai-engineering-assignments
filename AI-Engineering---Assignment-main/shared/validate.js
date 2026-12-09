export class ValidationError extends Error {}

export function requireObject(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ValidationError("Request body must be a JSON object (Content-Type: application/json).");
  }
  return body;
}

/** Return the trimmed string, or throw if it is missing, not a string, blank or too long. */
export function requireString(value, field, maxLength = 5000) {
  if (typeof value !== "string" || !value.trim()) {
    throw new ValidationError(`"${field}" is required and must be a non-empty string.`);
  }
  if (value.length > maxLength) {
    throw new ValidationError(`"${field}" must be at most ${maxLength} characters.`);
  }
  return value.trim();
}
