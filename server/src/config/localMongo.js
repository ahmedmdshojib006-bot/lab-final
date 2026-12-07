const { MongoMemoryServer } = require('mongodb-memory-server');

async function startLocalMongo() {
  const mongod = await MongoMemoryServer.create({
    instance: {
      port: 27017,
      dbName: 'vehicle_rental_team5'
    }
  });

  console.log(`Local MongoDB running at: ${mongod.getUri()}`);
  console.log('Keep this terminal open, then run "npm.cmd run seed" and "npm.cmd run dev" in another terminal.');

  const shutdown = async () => {
    await mongod.stop();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startLocalMongo().catch((err) => {
  console.error('Failed to start local MongoDB:', err.message);
  process.exit(1);
});
