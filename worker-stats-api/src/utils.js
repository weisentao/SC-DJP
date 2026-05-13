import crypto from "node:crypto";

export const nowIso = () => new Date().toISOString();

export const newId = (prefix = "") => `${prefix}${crypto.randomUUID()}`;

export const sha256 = (value) =>
  crypto.createHash("sha256").update(String(value)).digest("hex");

export const timingSafeEqual = (left, right) => {
  const leftBuffer = Buffer.from(String(left));
  const rightBuffer = Buffer.from(String(right));
  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }
  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
};

export const createToken = () => crypto.randomBytes(32).toString("hex");

export const deepClone = (value) => JSON.parse(JSON.stringify(value));

export const pick = (source, keys) => {
  const output = {};
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      output[key] = source[key];
    }
  }
  return output;
};

export class ApiError extends Error {
  constructor(status, code, message, details = undefined) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const assertApi = (condition, status, code, message, details) => {
  if (!condition) {
    throw new ApiError(status, code, message, details);
  }
};

export const normalizeCode = (value, field = "code") => {
  assertApi(value !== undefined && value !== null, 400, "VALIDATION_ERROR", `${field} is required`);
  const text = String(value).trim().toUpperCase();
  assertApi(text.length > 0, 400, "VALIDATION_ERROR", `${field} cannot be empty`);
  return text;
};

export const normalizeText = (value, field, maxLength = 100) => {
  assertApi(value !== undefined && value !== null, 400, "VALIDATION_ERROR", `${field} is required`);
  const text = String(value).trim();
  assertApi(text.length > 0, 400, "VALIDATION_ERROR", `${field} cannot be empty`);
  assertApi(text.length <= maxLength, 400, "VALIDATION_ERROR", `${field} must be ${maxLength} characters or fewer`);
  return text;
};

export const normalizeOptionalText = (value, maxLength = 200) => {
  if (value === undefined || value === null) {
    return "";
  }
  const text = String(value).trim();
  assertApi(text.length <= maxLength, 400, "VALIDATION_ERROR", `text must be ${maxLength} characters or fewer`);
  return text;
};

export const ensureTwoDigitCode = (value, field) => {
  const text = normalizeCode(value, field);
  assertApi(/^\d{2}$/.test(text), 400, "VALIDATION_ERROR", `${field} must be exactly two digits`);
  return text;
};

export const ensurePositiveNumber = (value, field, required = false) => {
  if (value === undefined || value === null || value === "") {
    if (required) {
      throw new ApiError(400, "VALIDATION_ERROR", `${field} is required`);
    }
    return null;
  }
  const number = Number(value);
  assertApi(Number.isFinite(number) && number >= 0, 400, "VALIDATION_ERROR", `${field} must be a non-negative number`);
  return number;
};

export const activeOnly = (item) => !item.deletedAt;

export const isEnabled = (item) => activeOnly(item) && item.status === "active";

export const sameId = (left, right) => String(left) === String(right);

export const toArray = (value) => (Array.isArray(value) ? value : []);

export const removeSensitiveUserFields = (user) => {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
};

export const parseBool = (value, defaultValue = false) => {
  if (value === undefined || value === null || value === "") return defaultValue;
  return ["1", "true", "yes", "on"].includes(String(value).toLowerCase());
};
