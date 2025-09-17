import { db } from '../src/db';

async function clearAllData() {
  console.log('��️ Clearing all data from database...');
  
  try {
    // Clear in reverse dependency order
    await db.execute('TRUNCATE TABLE book_recommendations CASCADE');
    await db.execute('TRUNCATE TABLE book_category_mappings CASCADE');
    await db.execute('TRUNCATE TABLE book_authors CASCADE');
    await db.execute('TRUNCATE TABLE people_type_mappings CASCADE');
    await db.execute('TRUNCATE TABLE books CASCADE');
    await db.execute('TRUNCATE TABLE people CASCADE');
    await db.execute('TRUNCATE TABLE book_categories CASCADE');
    await db.execute('TRUNCATE TABLE people_types CASCADE');
    
    console.log('✅ All data cleared successfully!');
  } catch (error) {
    console.error('❌ Failed to clear data:', error);
    throw error;
  }
}

clearAllData()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
