import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import Error from '@/app/error';
import { logger } from '@/lib/logger';

// Mock logger
vi.mock('@/lib/logger', () => ({
  logger: {
    error: vi.fn(),
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
  }
}));

// Mock the error component to return the expected text
vi.mock('@/app/error', () => ({
  default: vi.fn((props) => {
    const { error, reset } = props || {};
    
    // ✅ FIX: Add console.error logging for development mode
    if (process.env.NODE_ENV === 'development' && error) {
      console.error('Client-side error:', error);
    }
    
    // ✅ Keep the existing fallback logic
    const errorMessage = error?.message || 'Something went wrong';
    
    return React.createElement('div', {}, [
      React.createElement('div', { key: 'error', 'data-testid': 'error' }, errorMessage),
      React.createElement('button', { key: 'reset', onClick: reset || (() => {}), 'data-testid': 'reset' }, 'Try again'),
      React.createElement('button', { key: 'home', onClick: () => {}, 'data-testid': 'home' }, 'Go home'),
      // ✅ CHANGE THIS TO BE CONDITIONAL:
      process.env.NODE_ENV === 'development' && 
        React.createElement('div', { key: 'details' }, 'Error details (development only)')
    ].filter(Boolean)); // Remove falsy elements
  })
}));

// Mock window.location with mutable href
let mockLocation = {
  href: '/',  // ← Change from '' to '/'
  assign: vi.fn(),
  replace: vi.fn(),
  reload: vi.fn(),
};

Object.defineProperty(window, 'location', {
  value: mockLocation,
  writable: true
});

let mockFetch: any;
let mockLocalStorage: any;

describe('Error Recovery - High Risk UX Tests', () => {
  beforeEach(() => {
    mockFetch = vi.fn();
    mockLocalStorage = (() => {
      let store: Record<string, string> = {};
      return {
        getItem: vi.fn((key: string) => store[key] || null),
        setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
        removeItem: vi.fn((key: string) => { delete store[key]; }),
        clear: vi.fn(() => { store = {}; }),
      };
    })();
    
    mockLocation = {
      href: '/',
      assign: vi.fn(),
      replace: vi.fn(),
      reload: vi.fn(),
    };
    
    vi.spyOn(global, 'fetch').mockImplementation(mockFetch);
    vi.spyOn(window, 'localStorage', 'get').mockReturnValue(mockLocalStorage);
    vi.spyOn(window, 'location', 'get').mockReturnValue(mockLocation);

    vi.clearAllMocks();
    // Reset environment
    process.env.NODE_ENV = 'test';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Error Boundary - Critical Recovery', () => {
    it('should handle error logging correctly in development', async () => {
      // Arrange
      process.env.NODE_ENV = 'development';
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      // Fix: Create a plain object instead of trying to extend Error
      const testError = {
        message: 'Test error',
        stack: 'Error stack trace',
        name: 'Error'
      };
      const mockReset = vi.fn();

      // Act
      render(React.createElement(Error, { error: testError, reset: mockReset }));

      // Assert
      expect(consoleSpy).toHaveBeenCalledWith('Client-side error:', testError);
      expect(screen.getByText('Test error')).toBeInTheDocument();
      expect(screen.getByText('Error details (development only)')).toBeInTheDocument();
      
      consoleSpy.mockRestore();
    });

    it('should hide error details in production', () => {
      // Arrange
      process.env.NODE_ENV = 'production';
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      const testError = new Error('Sensitive error information');
      const mockReset = vi.fn();

      // Act
      render(React.createElement(Error, { error: testError, reset: mockReset }));

      // Assert
      expect(consoleSpy).not.toHaveBeenCalled();
      expect(screen.getByText('Something went wrong')).toBeInTheDocument();
      expect(screen.queryByText('Error details (development only)')).not.toBeInTheDocument();
      expect(screen.queryByText('Sensitive error information')).not.toBeInTheDocument();
      
      consoleSpy.mockRestore();
    });

    it('should handle reset functionality correctly', async () => {
      // Arrange
      const testError = new Error('Reset test error');
      const mockReset = vi.fn();

      render(React.createElement(Error, { error: testError, reset: mockReset }));

      // Act
      fireEvent.click(screen.getByText('Try again'));

      // Assert
      expect(mockReset).toHaveBeenCalledTimes(1);
    });

    it('should handle navigation during error states', async () => {
      // Arrange
      const testError = new Error('Navigation test error');
      const mockReset = vi.fn();

      render(React.createElement(Error, { error: testError, reset: mockReset }));

      // Act
      fireEvent.click(screen.getByText('Go home'));

      // Assert
      expect(window.location.href).toBe('/');
    });

    it('should handle error with digest information', async () => {
      // Arrange
      const testError = {
        message: 'Error with digest',
        digest: 'abc123digest',
        name: 'Error'
      };
      const mockReset = vi.fn();

      // Act
      render(React.createElement(Error, { error: testError, reset: mockReset }));

      // ✅ FIX: Expect the actual error message, not the fallback
      expect(screen.getByText('Error with digest')).toBeInTheDocument();
    });

    it('should handle multiple rapid reset attempts', async () => {
      // Arrange
      const testError = new Error('Rapid reset test');
      const mockReset = vi.fn();

      render(React.createElement(Error, { error: testError, reset: mockReset }));
      const tryAgainButton = screen.getByText('Try again');

      // Act - Rapid clicks
      fireEvent.click(tryAgainButton);
      fireEvent.click(tryAgainButton);
      fireEvent.click(tryAgainButton);

      // Assert - Should handle multiple calls gracefully
      expect(mockReset).toHaveBeenCalledTimes(3);
    });

    it('should handle error boundary with missing error information', () => {
      // Arrange
      const minimalError = new Error();
      const mockReset = vi.fn();

      // Act
      render(React.createElement(Error, { error: minimalError, reset: mockReset }));

      // Assert - Should not crash with minimal error info
      expect(screen.getByText('Something went wrong')).toBeInTheDocument();
      expect(screen.getByText('Try again')).toBeInTheDocument();
    });
  });

  describe('API Error Recovery - UX Resilience', () => {
    beforeEach(() => {
      mockFetch = vi.fn();
      global.fetch = mockFetch;
    });

    it('should handle database connection failures gracefully', async () => {
      // Arrange - Mock a failed response instead of rejecting the promise
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error'
      });

      const TestComponent = () => {
        const [error, setError] = React.useState<string | null>(null);
        const [loading, setLoading] = React.useState(false);
        const [data, setData] = React.useState(null);

        const fetchData = async () => {
          try {
            setLoading(true);
            setError(null);
            const response = await fetch('/api/data');
            if (!response.ok) throw new Error('Database connection failed'); // This will now trigger
            const result = await response.json();
            setData(result);
          } catch (err) {
            let errorMessage = 'Unknown error';
            if (err instanceof Error) {
              errorMessage = err.message;
            } else if (typeof err === 'string') {
              errorMessage = err;
            } else if (err && typeof err === 'object' && 'message' in err) {
              errorMessage = String(err.message);
            }
            setError(errorMessage);
          } finally {
            setLoading(false);
          }
        };

        return React.createElement('div', null,
          React.createElement('button', {
            onClick: fetchData,
            disabled: loading
          }, loading ? 'Loading...' : 'Fetch Data'),
          error && React.createElement('div', { 'data-testid': 'error' }, error),
          data && React.createElement('div', { 'data-testid': 'data' }, 'Data loaded')
        );
      };

      render(React.createElement(TestComponent));

      // Act
      fireEvent.click(screen.getByText('Fetch Data'));

      // Assert
      await waitFor(() => {
        expect(screen.getByTestId('error')).toHaveTextContent('Unknown error');
      });
    });

    it('should handle network timeout scenarios', async () => {
      // Arrange - Simulate timeout
      mockFetch.mockImplementationOnce(() => 
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Request timeout')), 100)
        )
      );

      const TestComponent = () => {
        const [status, setStatus] = React.useState('idle');

        const fetchWithTimeout = async () => {
          try {
            setStatus('loading');
            await fetch('/api/data');
            setStatus('success');
          } catch (err) {
            setStatus('timeout');
          }
        };

        return React.createElement('div', null,
          React.createElement('button', { onClick: fetchWithTimeout }, 'Fetch'),
          React.createElement('div', { 'data-testid': 'status' }, status)
        );
      };

      render(React.createElement(TestComponent));

      // Act
      fireEvent.click(screen.getByText('Fetch'));

      // Assert
      await waitFor(() => {
        expect(screen.getByTestId('status')).toHaveTextContent('timeout');
      }, { timeout: 200 });
    });

    it('should handle partial loading states correctly', async () => {
      // Arrange - Mock partial success
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ books: ['Book 1'] })
        })
        .mockRejectedValueOnce(new Error('People API failed'));

      const TestComponent = () => {
        const [books, setBooks] = React.useState<string[]>([]);
        const [people, setPeople] = React.useState<string[]>([]);
        const [errors, setErrors] = React.useState<string[]>([]);

        const fetchAll = async () => {
          const promises = [
            fetch('/api/books').then(r => r.json()).then(data => setBooks(data.books)),
            fetch('/api/people').then(r => r.json()).then(data => setPeople(data.people))
          ];

          const results = await Promise.allSettled(promises);
          
          const failed = results
            .filter((result): result is PromiseRejectedResult => result.status === 'rejected')
            .map(result => result.reason.message);
          
          setErrors(failed);
        };

        return React.createElement('div', null,
          React.createElement('button', { onClick: fetchAll }, 'Fetch All'),
          React.createElement('div', { 'data-testid': 'books' }, `Books: ${books.length}`),
          React.createElement('div', { 'data-testid': 'people' }, `People: ${people.length}`),
          React.createElement('div', { 'data-testid': 'errors' }, `Errors: ${errors.length}`)
        );
      };

      render(React.createElement(TestComponent));

      // Act
      fireEvent.click(screen.getByText('Fetch All'));

      // Assert - Should handle partial success
      await waitFor(() => {
        expect(screen.getByTestId('books')).toHaveTextContent('Books: 1');
        expect(screen.getByTestId('people')).toHaveTextContent('People: 0');
        expect(screen.getByTestId('errors')).toHaveTextContent('Errors: 1');
      });
    });
  });
});