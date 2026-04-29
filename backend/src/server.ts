import app from './app';
import { connectDB } from './config/db';
import { env } from './config/env';
import { seedDemoUsers } from './utils/seedDemoUsers';

// Uncaught exceptions
process.on('uncaughtException', (err) => {
  console.log('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.log(err.name, err.message);
  process.exit(1);
});

connectDB().then(() => {
  // Seed demo users after DB is ready
  seedDemoUsers();
});

const server = app.listen(env.PORT, () => {
  console.log(`App running on port ${env.PORT} in ${env.NODE_ENV} mode...`);
});

// Unhandled rejections
process.on('unhandledRejection', (err: any) => {
  console.log('UNHANDLED REJECTION! 💥 Shutting down...');
  console.log(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

