import { ApiError } from "../utils/ApiError.js";

/**
 * Validates req.{body,query,params} against a Zod schema shaped as
 * { body, query, params }. Any field the schema omits is left untouched.
 */
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    query: req.query,
    params: req.params,
  });

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.slice(1).join("."),
      message: issue.message,
    }));
    return next(ApiError.badRequest("Validation failed", errors));
  }

  // Overwrite with parsed/coerced values
  if (result.data.body) req.body = result.data.body;
  if (result.data.query) req.query = result.data.query;
  if (result.data.params) req.params = result.data.params;

  next();
};
