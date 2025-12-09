/**
 * Script to drop the old refId index from services collection
 * This index was left over from when services had refId field
 * 
 * Usage: node drop-services-refid-index.js
 * Or: MONGODB_URI=your_uri node drop-services-refid-index.js
 */

require('dotenv').config();
const mongoose = require('mongoose');

async function dropIndex() {
  // Get MongoDB URI from environment or use default
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/servicehub';
  
  try {
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const servicesCollection = db.collection('services');

    // List all indexes
    const indexes = await servicesCollection.indexes();
    console.log('\n📋 Current indexes:');
    indexes.forEach(idx => {
      console.log(`   - ${idx.name}: ${JSON.stringify(idx.key)}`);
    });

    // Drop the refId index if it exists
    try {
      await servicesCollection.dropIndex('refId_1');
      console.log('\n✅ Successfully dropped refId_1 index');
    } catch (error) {
      if (error.codeName === 'IndexNotFound' || error.message.includes('index not found')) {
        console.log('\nℹ️  refId_1 index does not exist (already removed)');
      } else {
        throw error;
      }
    }

    // List indexes after dropping
    const indexesAfter = await servicesCollection.indexes();
    console.log('\n📋 Indexes after cleanup:');
    indexesAfter.forEach(idx => {
      console.log(`   - ${idx.name}: ${JSON.stringify(idx.key)}`);
    });

    console.log('\n✅ Done!');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB\n');
  }
}

dropIndex();

