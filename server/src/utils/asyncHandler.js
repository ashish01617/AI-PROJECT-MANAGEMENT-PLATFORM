/**
 * Wraps an async route/controller function so any thrown error or
 * rejected promise is forwarded to Express's error-handling middleware,
 * instead of needing try/catch in every controller.
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
