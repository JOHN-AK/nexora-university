import mongoose from 'mongoose';
import { URL } from 'url';

/**
 * Extracts and strictly validates the database name from a MongoDB URI.
 */
const getDatabaseNameFromUri = (uri) => {
  if (!uri || typeof uri !== 'string') return null;
  try {
    const parsed = new URL(uri);
    const pathname = parsed.pathname;
    if (pathname && pathname.length > 1) {
      return pathname.substring(1).split('?')[0];
    }
  } catch (e) {
    // If URL parsing fails, reject
  }
  return null;
};

/**
 * Strict Database Test Guard Utility
 * Enforces absolute test database isolation for automated tests.
 */
export const ensureTestDatabase = () => {
  const testUri = process.env.TEST_MONGODB_URI;

  if (!testUri || typeof testUri !== 'string' || testUri.trim() === '') {
    throw new Error('SAFETY ERROR: TEST_MONGODB_URI environment variable is required and cannot be empty or missing.');
  }

  const dbName = getDatabaseNameFromUri(testUri);
  if (!dbName || dbName !== 'ccms_test') {
    throw new Error(`SAFETY ERROR: TEST_MONGODB_URI database name must be explicitly "ccms_test". Resolved name: "${dbName}". Aborting.`);
  }

  // Active connection safety check
  if (mongoose.connection && mongoose.connection.readyState !== 0) {
    const activeDbName = mongoose.connection.name;
    if (activeDbName !== 'ccms_test') {
      throw new Error(`SAFETY VIOLATION: Active Mongoose connection is to "${activeDbName}", not "ccms_test". Aborting.`);
    }
  }
};
