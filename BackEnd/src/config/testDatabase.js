import mongoose from 'mongoose';
import { URL } from 'url';
import { ensureTestDatabase } from '../utils/testGuard.js';

let ownedConnectionInstance = null;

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
    return null;
  }
  return null;
};

/**
 * Strict Test Database Connector
 * Connects exclusively to `ccms_test` using `TEST_MONGODB_URI` with strict connection identity tracking.
 */
export const connectTestDatabase = async () => {
  ensureTestDatabase();

  const testUri = process.env.TEST_MONGODB_URI;
  if (!testUri) {
    throw new Error('SAFETY ERROR: TEST_MONGODB_URI is required. Silent fallbacks are strictly prohibited.');
  }

  const dbNameFromUri = getDatabaseNameFromUri(testUri);
  if (!dbNameFromUri || dbNameFromUri !== 'ccms_test') {
    throw new Error(`SAFETY ERROR: TEST_MONGODB_URI database name is "${dbNameFromUri}". Must be explicitly "ccms_test".`);
  }

  // If already connected, verify connection name. We do NOT claim ownership.
  if (mongoose.connection.readyState !== 0) {
    if (mongoose.connection.name !== 'ccms_test') {
      throw new Error(`SAFETY VIOLATION: Existing mongoose connection is to "${mongoose.connection.name}", not "ccms_test". Unsafe target rejected.`);
    }
    return mongoose.connection;
  }

  // Establish connection exclusively using TEST_MONGODB_URI with explicit dbName override
  const conn = await mongoose.connect(testUri, {
    dbName: 'ccms_test',
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });

  // Post-connection verification
  if (!conn || !conn.connection || conn.connection.name !== 'ccms_test') {
    // If validation fails, close ONLY the newly opened connection instance `conn` if distinct, without touching pre-existing connections.
    try {
      if (conn && typeof conn.close === 'function') {
        await conn.close();
      } else if (conn && conn.connection && typeof conn.connection.close === 'function') {
        await conn.connection.close();
      }
    } catch (e) {}
    throw new Error(`SAFETY VIOLATION: Connected database name is "${conn?.connection?.name}", expected "ccms_test". Connection aborted.`);
  }

  // Track the exact connection instance we opened and verified
  ownedConnectionInstance = conn;
  console.log(`🧪 Strict Test DB Connected: ${conn.connection.name}`);
  return conn;
};

/**
 * Safe Test Database Teardown
 * Closes only the exact connection identity positively owned and opened by the test helper.
 */
export const closeTestDatabase = async () => {
  // If we do not own a connection instance, refuse to close
  if (!ownedConnectionInstance) {
    return;
  }

  // If the owned connection is already closed, clear ownership safely
  if (ownedConnectionInstance.connection.readyState === 0 || mongoose.connection.readyState === 0) {
    ownedConnectionInstance = null;
    return;
  }

  // Verify that the current active connection still refers to the exact same underlying connection object
  const isActiveMatch = (mongoose.connection === ownedConnectionInstance) ||
                        (mongoose.connection.db && ownedConnectionInstance.connection && mongoose.connection.db === ownedConnectionInstance.connection.db);

  if (!isActiveMatch) {
    // Ownership cannot be proven or a replacement connection was established; refuse to close
    throw new Error('SAFETY VIOLATION: Active mongoose connection differs from the owned test connection instance. Refusing to close replacement connection.');
  }

  if (mongoose.connection.name !== 'ccms_test') {
    throw new Error(`SAFETY VIOLATION: Refusing to close connection to "${mongoose.connection.name}". Must be "ccms_test".`);
  }

  await ownedConnectionInstance.connection.close();
  ownedConnectionInstance = null;
};
