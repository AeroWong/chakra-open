import { vi } from 'vitest'

// Mock Next.js modules
vi.mock('next/server', () => ({
  NextRequest: class MockNextRequest {
    url: string
    constructor(url: string) {
      this.url = url
    }
  },
  NextResponse: {
    json: (data: any, options?: any) => new Response(JSON.stringify(data), {
      status: options?.status || 200,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}))