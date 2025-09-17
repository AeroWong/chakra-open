import Link from 'next/link';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center text-gray-500">
          <div className="space-x-6 text-sm">
            <span>© {currentYear} Chakra Open. All rights reserved.</span>
            <span className="space-x-6">
              <Link href="/privacy" className="hover:text-gray-900 transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-gray-900 transition-colors">
                Terms of Service
              </Link>
              <Link href="/cookies" className="hover:text-gray-900 transition-colors">
                Cookies
              </Link>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}