const { Client } = require('pg');

const config = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'faculty_user',
  password: process.env.DB_PASSWORD || 'faculty_password',
  database: process.env.DB_NAME || 'faculty_bridge',
};

async function waitForDatabase() {
  const maxRetries = 30;
  let retries = 0;

  while (retries < maxRetries) {
    try {
      const client = new Client(config);
      await client.connect();
      await client.query('SELECT 1');
      await client.end();
      console.log('✅ Database is ready!');
      return;
    } catch (error) {
      retries++;
      console.log(`⏳ Waiting for database... (${retries}/${maxRetries})`);
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }

  console.error('❌ Database connection failed after maximum retries');
  process.exit(1);
}

if (require.main === module) {
  waitForDatabase();
}

module.exports = waitForDatabase;