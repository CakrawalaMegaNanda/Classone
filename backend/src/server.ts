import app from './app';
import { environment } from './config/environment';
import { testConnection } from './config/database';
import { seedDatabase } from './utils/seed.database';

const startServer = async () => {
  try {
    // Test database connection
    await testConnection();
    
    // Seed database with sample data
    if (environment.NODE_ENV === 'development') {
      await seedDatabase();
    }

    // Start server
    const PORT = environment.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📚 Environment: ${environment.NODE_ENV}`);
      console.log(`🔗 Base URL: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();