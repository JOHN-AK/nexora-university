import app from './app.js';
import connectDatabase from './config/database.js';
import config from './config/env.js';

/**
 * Server Entry Point
 * Connects to database and starts the server
 */
const startServer = async () => {
  try {
    // Connect to database
    await connectDatabase();

    // Start server
    const server = app.listen(config.port, () => {
      console.log(`🚀 Server running in ${config.nodeEnv} mode on port ${config.port}`);
      console.log(`🌐 Base API URL: http://localhost:${config.port}/api/v1`);
      console.log(`📊 Health Check: http://localhost:${config.port}/api/v1/health`);
    });

    // Graceful shutdown
    const handleShutdown = () => {
      console.log('\n🛑 Shutting down gracefully...');
      server.close(async () => {
        const mongoose = (await import('mongoose')).default;
        await mongoose.connection.close();
        console.log('✅ Server and database connections closed');
        process.exit(0);
      });
    };

    process.on('SIGTERM', handleShutdown);
    process.on('SIGINT', handleShutdown);
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
