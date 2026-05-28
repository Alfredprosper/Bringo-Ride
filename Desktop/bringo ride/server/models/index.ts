import { sequelize } from '../config/database';
import { User } from './user';
import { Otp } from './otp';

// Sync Database helper (mostly for development and isolated container preview testing)
const initDatabase = async () => {
  try {
    console.log('[Database] Authenticating connection...');
    await sequelize.authenticate();
    console.log('[Database] Authentication successful. Checking/Syncing tables...');
    
    // In dev, we can synchronize models. In production, real migrations are preferred.
    await sequelize.sync({ alter: true });
    console.log('[Database] All models synchronized successfully.');
  } catch (err) {
    console.error('[Database] Failed to authenticate or sync models:', err);
  }
};

export {
  sequelize,
  User,
  Otp,
  initDatabase,
};
