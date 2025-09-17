import { db } from '../src/db';

async function dropAllTables() {
  console.log('🗑️ Dropping all tables from database...');
  
  try {
    // Drop tables in reverse dependency order to avoid foreign key constraint issues
    const dropQueries = [
      'DROP TABLE IF EXISTS book_recommendations CASCADE',
      'DROP TABLE IF EXISTS book_category_mappings CASCADE',
      'DROP TABLE IF EXISTS book_authors CASCADE',
      'DROP TABLE IF EXISTS people_type_mappings CASCADE',
      'DROP TABLE IF EXISTS books CASCADE',
      'DROP TABLE IF EXISTS people CASCADE',
      'DROP TABLE IF EXISTS book_categories CASCADE',
      'DROP TABLE IF EXISTS people_types CASCADE',
      'DROP TABLE IF EXISTS __drizzle_migrations CASCADE'
    ];

    for (const query of dropQueries) {
      console.log(`Executing: ${query}`);
      await db.execute(query);
    }
    
    console.log('✅ All tables dropped successfully!');
    console.log('📝 Note: You will need to run migrations again to recreate the tables.');
    
  } catch (error) {
    console.error('❌ Failed to drop tables:', error);
    throw error;
  }
}

dropAllTables()
  .then(() => {
    console.log('\n✨ Database is now completely empty.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Failed to drop tables:', error);
    process.exit(1);
  });