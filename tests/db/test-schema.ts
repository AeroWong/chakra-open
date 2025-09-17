import { config } from 'dotenv';
import { db } from '../../db/src/db';
import { people, people_types, people_type_mappings } from '../../db/src/schema';

// Load environment variables
config({ path: '.env.local' });

async function testSchema() {
  try {
    console.log('=== Testing Database Schema ===');
    
    // Test querying people table
    const allPeople = await db.select().from(people).limit(5);
    console.log(`✅ Found ${allPeople.length} people in database`);
    
    if (allPeople.length > 0) {
      console.log('Sample person:', {
        id: allPeople[0].id,
        name: allPeople[0].name,
        slug: allPeople[0].slug
      });
    }
    
    // Test querying people types
    const allTypes = await db.select().from(people_types).limit(5);
    console.log(`✅ Found ${allTypes.length} people types in database`);
    
    if (allTypes.length > 0) {
      console.log('Sample types:', allTypes.map(t => t.name));
    }
    
    // Test querying people type mappings
    const allMappings = await db.select().from(people_type_mappings).limit(5);
    console.log(`✅ Found ${allMappings.length} people type mappings in database`);
    
    console.log('🎉 Schema test successful!');
    return true;
  } catch (error) {
    console.error('❌ Schema test failed:', error);
    return false;
  }
}

testSchema().then(success => {
  process.exit(success ? 0 : 1);
});
