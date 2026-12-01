/**
 * API Response utilities
 * Standardized response format following blueprint Section 8.5
 */

/**
 * Success response
 * @param {Object} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Success message
 * @param {*} data - Response data
 */
export const successResponse = (res, statusCode, message, data = null) => {
  const response = {
    success: true,
    message,
  };

  if (data !== null) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

/**
 * Error response
 * @param {Object} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Error message
 * @param {string} code - Error code
 * @param {Array} errors - Validation errors
 */
export const errorResponse = (res, statusCode, message, code = null, errors = null) => {
  const response = {
    success: false,
    message,
  };

  if (code) {
    response.code = code;
  }

  if (errors && errors.length > 0) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

/**
 * Validation error response
 * @param {Object} res - Express response object
 * @param {Array} errors - Array of validation errors
 */
export const validationErrorResponse = (res, errors) => {
  return errorResponse(
    res,
    400,
    'Validation failed',
    'VALIDATION_ERROR',
    errors
  );
};

/**
 * Not found response
 * @param {Object} res - Express response object
 * @param {string} resource - Resource name
 */
export const notFoundResponse = (res, resource = 'Resource') => {
  return errorResponse(
    res,
    404,
    `${resource} not found`,
    'NOT_FOUND'
  );
};

/**
 * Unauthorized response
 * @param {Object} res - Express response object
 * @param {string} message - Custom message
 */
export const unauthorizedResponse = (res, message = 'Authentication required') => {
  return errorResponse(
    res,
    401,
    message,
    'UNAUTHORIZED'
  );
};

/**
 * Forbidden response
 * @param {Object} res - Express response object
 * @param {string} message - Custom message
 */
export const forbiddenResponse = (res, message = 'Access denied') => {
  return errorResponse(
    res,
    403,
    message,
    'FORBIDDEN'
  );
};

/**
 * Internal server error response (safe for production)
 * @param {Object} res - Express response object
 * @param {Error} error - Error object (not exposed in production)
 */
export const serverErrorResponse = (res, error = null) => {
  // Log error internally but don't expose details to client
  if (error) {
    console.error('Server error:', error);
  }

  return errorResponse(
    res,
    500,
    'An unexpected error occurred',
    'INTERNAL_ERROR'
  );
};
