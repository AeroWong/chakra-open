import { db } from '../src/db';
import { people_types, people, books, book_categories, people_type_mappings, book_authors, book_category_mappings, book_recommendations } from '../src/schema';
import peopleTypesData from '../data/people_types.json';
import peopleData from '../data/people.json';
import booksData from '../data/books.json';
import bookCategoriesData from '../data/book_categories.json';
import peopleTypeMappingsData from '../data/people_type_mappings.json';
import bookAuthorsData from '../data/book_authors.json';
import bookCategoryMappingsData from '../data/book_category_mappings.json';
import bookRecommendationsData from '../data/book_recommendations.json';

async function seedPeopleTypes() {
  console.log('🌱 Starting to seed people types data...');
  
  const typesToInsert = peopleTypesData.map((type: any) => ({
    id: type.id,  // ✅ Use the ID from JSON
    name: type.name,
    slug: type.slug,
    created_at: new Date(),
    updated_at: new Date()
  }));

  await db.insert(people_types).values(typesToInsert);
  console.log(`✅ Successfully seeded ${typesToInsert.length} people types!`);
}

async function seedPeople() {
  console.log('👥 Starting to seed people data...');
  
  const peopleToInsert = peopleData.map((person: any) => ({
    id: person.id,  // ✅ Use the ID from JSON
    name: person.name,
    slug: person.slug,
    bio: person.bio || null,
    profile_image_url: person.profile_image_url || null,
    social_links: person.social_links || null,
    created_at: new Date(),
    updated_at: new Date()
  }));

  // Insert in batches
  const batchSize = 100;
  for (let i = 0; i < peopleToInsert.length; i += batchSize) {
    const batch = peopleToInsert.slice(i, i + batchSize);
    await db.insert(people).values(batch);
    console.log(`📦 Inserted batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(peopleToInsert.length / batchSize)}`);
  }
  
  console.log(`✅ Successfully seeded ${peopleToInsert.length} people!`);
}

async function seedBooks() {
  console.log('📚 Starting to seed books data...');
  
  let insertedCount = 0;
  for (const book of booksData) {
    if (book.title && book.slug) {
      await db.insert(books).values({
        id: book.id,  // ✅ Use the ID from JSON
        title: book.title,
        slug: book.slug,
        description: book.description || null,
        cover_image_url: book.cover_image_url || null,
        bookstore_url: book.bookstore_url || null,
        created_at: book.created_at ? new Date(book.created_at) : new Date(),
        updated_at: book.updated_at ? new Date(book.updated_at) : new Date()
      });
      insertedCount++;
    } else {
      console.warn(`⚠️ Missing title or slug for book: ${JSON.stringify(book)}`);
    }
  }
  
  console.log(`✅ Successfully seeded ${insertedCount} books!`);
}

async function seedBookCategories() {
  console.log('📂 Starting to seed book categories data...');
  
  const categoriesToInsert = bookCategoriesData.map((category: any) => ({
    id: category.id,  // ✅ Use the ID from JSON
    name: category.name,
    slug: category.slug,
    icon_url: category.icon_url || null,
    parent_category_id: category.parent_category_id || null,
    created_at: new Date(),
    updated_at: new Date()
  }));

  await db.insert(book_categories).values(categoriesToInsert);
  console.log(`✅ Successfully seeded ${categoriesToInsert.length} book categories!`);
}

async function seedPeopleTypeMappings() {
  console.log('🔗 Starting to seed people type mappings...');
  
  const mappingsToInsert = peopleTypeMappingsData.map((mapping: any) => ({
    person_id: mapping.person_id,
    people_type_id: mapping.people_type_id,
    created_at: new Date(),
    updated_at: new Date()
  }));

  await db.insert(people_type_mappings).values(mappingsToInsert);
  console.log(`✅ Successfully seeded ${mappingsToInsert.length} people type mappings!`);
}

async function seedBookAuthors() {
  console.log('✍️ Starting to seed book authors...');
  
  const authorsToInsert = bookAuthorsData.map((author: any) => ({
    book_id: author.book_id,
    person_id: author.person_id,
    created_at: new Date(),
    updated_at: new Date()
  }));

  await db.insert(book_authors).values(authorsToInsert);
  console.log(`✅ Successfully seeded ${authorsToInsert.length} book authors!`);
}

async function seedBookCategoryMappings() {
  console.log('🏷️ Starting to seed book category mappings...');
  
  const mappingsToInsert = bookCategoryMappingsData.map((mapping: any) => ({
    book_id: mapping.book_id,
    category_id: mapping.category_id,
    created_at: new Date(),
    updated_at: new Date()
  }));

  await db.insert(book_category_mappings).values(mappingsToInsert);
  console.log(`✅ Successfully seeded ${mappingsToInsert.length} book category mappings!`);
}

async function seedBookRecommendations() {
  console.log('💡 Starting to seed book recommendations...');
  
  // Debug: Check for large values
  const largeRecommendations = bookRecommendationsData.filter((rec: any) => {
    const excerptLength = (rec.excerpt || '').length;
    const sourceUrlLength = (rec.source_url || '').length;
    return excerptLength > 1000 || sourceUrlLength > 500;
  });
  
  if (largeRecommendations.length > 0) {
    console.log(`⚠️ Found ${largeRecommendations.length} recommendations with large values`);
    console.log('First large recommendation:', largeRecommendations[0]);
  }
  
  const recommendationsToInsert = bookRecommendationsData.map((rec: any) => ({
    book_id: rec.book_id,
    person_id: rec.person_id,
    excerpt: rec.excerpt ? rec.excerpt.substring(0, 1000) : null,  // Truncate if too long
    source_url: rec.source_url ? rec.source_url.substring(0, 500) : null,  // Truncate if too long
    created_at: rec.created_at ? new Date(rec.created_at) : new Date(),
    updated_at: rec.updated_at ? new Date(rec.updated_at) : new Date()
  }));

  // Insert in batches
  const batchSize = 100;  // Smaller batch size
  for (let i = 0; i < recommendationsToInsert.length; i += batchSize) {
    const batch = recommendationsToInsert.slice(i, i + batchSize);
    await db.insert(book_recommendations).values(batch);
    console.log(`📦 Inserted recommendations batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(recommendationsToInsert.length / batchSize)}`);
  }
  
  console.log(`✅ Successfully seeded ${recommendationsToInsert.length} book recommendations!`);
}

async function seedAll() {
  try {
    console.log('🚀 Starting database seeding process...\n');
    
    // Step 1: Seed foundational data (no dependencies)
    await seedPeopleTypes();
    await seedBookCategories();
    
    // Step 2: Seed main entities
    await seedPeople();
    await seedBooks();
    
    // Step 3: Seed mappings and relationships
    await seedPeopleTypeMappings();
    await seedBookAuthors();
    await seedBookCategoryMappings();
    
    // Step 4: Seed recommendations (depends on books and people)
    await seedBookRecommendations();
    
    console.log('\n🎉 Database seeding completed successfully!');
    console.log('📊 Summary:');
    console.log(`   • ${peopleTypesData.length} people types`);
    console.log(`   • ${peopleData.length} people`);
    console.log(`   • ${booksData.length} books`);
    console.log(`   • ${bookCategoriesData.length} book categories`);
    console.log(`   • ${peopleTypeMappingsData.length} people type mappings`);
    console.log(`   • ${bookAuthorsData.length} book authors`);
    console.log(`   • ${bookCategoryMappingsData.length} book category mappings`);
    console.log(`   • ${bookRecommendationsData.length} book recommendations`);
    
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    throw error;
  }
}

// Run the seeding process
seedAll()
  .then(() => {
    console.log('\n✨ All done! Your database is now populated with data.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Seeding failed:', error);
    process.exit(1);
  });
