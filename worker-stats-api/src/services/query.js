import { activeOnly } from "../utils.js";

export const applyCommonQuery = (items, query, searchFields = []) => {
  let output = items;
  if (!isTruthy(query.includeDeleted)) {
    output = output.filter(activeOnly);
  }
  if (query.status) {
    output = output.filter((item) => item.status === query.status);
  }
  if (query.q) {
    const keyword = String(query.q).toLowerCase();
    output = output.filter((item) =>
      searchFields.some((field) => String(item[field] || "").toLowerCase().includes(keyword))
    );
  }
  const offset = toNonNegativeInt(query.offset, 0);
  const limit = Math.min(toNonNegativeInt(query.limit, 50), 200);
  return {
    items: output.slice(offset, offset + limit),
    meta: {
      total: output.length,
      offset,
      limit,
      hasMore: offset + limit < output.length
    }
  };
};

export const toNonNegativeInt = (value, fallback) => {
  const number = Number.parseInt(value, 10);
  if (!Number.isFinite(number) || number < 0) {
    return fallback;
  }
  return number;
};

const isTruthy = (value) => ["1", "true", "yes"].includes(String(value || "").toLowerCase());
