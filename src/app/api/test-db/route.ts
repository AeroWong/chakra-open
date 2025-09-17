import { NextResponse } from 'next/server';
import { db } from '../../../../db/src/db';
import { books } from '../../../../db/src/schema';
import { asyncHandler, createDatabaseError } from '@/lib/error-handler';
import { withSimpleApiHandler, handleApiErrorResponse } from '@/lib/api-utils';
import { logger } from '@/lib/logger';

export const GET = asyncHandler(
  withSimpleApiHandler(
    async (context) => {
      try {
        // Test basic database connection
        const allBooks = await db.select().from(books).limit(5);
        
        // Transform the data
        const sampleBooks = allBooks.map(book => ({
          id: book.id,
          title: book.title,
          slug: book.slug
        }));
        
        // Log successful database test
        logger.info('Database connection test successful', {
          requestId: context.context.requestId,
          bookCount: allBooks.length,
          connectionStatus: 'healthy',
          testType: 'basic_select_query'
        });
        
        return {
          success: true,
          bookCount: allBooks.length,
          sampleBooks: sampleBooks
        };
        
      } catch (error) {
        // Log database connection failure
        logger.error('Database connection test failed', {
          requestId: context.context.requestId,
          connectionStatus: 'failed',
          testType: 'basic_select_query',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
        
        // For test endpoints, return more detailed error info in development
        const isProduction = process.env.NODE_ENV === 'production';
        
        if (!isProduction) {
          // In development, return detailed error info for debugging
          return NextResponse.json({
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
            timestamp: new Date().toISOString(),
            requestId: context.context.requestId
          }, { status: 500 });
        }
        
        // In production, use standard error handling
        const processedError = error instanceof Error && (
          error.message.includes('database') || 
          error.message.includes('connection') ||
          error.message.includes('query') ||
          error.message.includes('SQL')
        ) ? createDatabaseError('connection test', error.message) : error;
        
        throw processedError;
      }
    },
    'books'
  )
); 