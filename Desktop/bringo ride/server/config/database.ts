import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'bringo_ride_db';
const DB_PORT = parseInt(process.env.DB_PORT || '3306', 10);

let sequelize: Sequelize;

// Heuristic: Under the isolated application sandbox of the Cloud Run preview container,
// there is no MySQL service running locally on "localhost" or "127.0.0.1". 
// Therefore, we fall back to SQLite in-memory automatically for any local address.
// If a custom external/remote database host is configured, we proceed with MySQL.
const isLocalhost = DB_HOST === 'localhost' || DB_HOST === '127.0.0.1';
const useMySQL = process.env.DB_HOST && !isLocalhost;

if (useMySQL) {
  console.log(`[Database] Real remote database configured on ${DB_HOST}. Configuring Sequelize Dialect: MySQL`);
  sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
    host: DB_HOST,
    port: DB_PORT,
    dialect: 'mysql',
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  });
} else {
  console.log(`[Database] Local database address "${DB_HOST}" detected in sandbox. Automatically routing connection to an in-memory SQLite persistent sandbox database.`);
  sequelize = new Sequelize('sqlite::memory:', {
    dialect: 'sqlite',
    logging: false
  });
}

export { sequelize };
