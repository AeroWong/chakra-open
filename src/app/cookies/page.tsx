import LastUpdatedFooter from '@/components/ui/last-updated-footer';

export default function CookiesPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="prose prose-gray max-w-none">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Cookie Policy</h1>
        
        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Does Chakra Open Use Cookies?</h2>
            <p className="text-gray-700 leading-relaxed">
              Yes, Chakra Open and our service providers use cookies and similar technologies to ensure 
              you have the best possible experience while using our website. This Cookie Policy outlines 
              how and when we use cookies on our website and services.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">What Are Cookies?</h2>
            <p className="text-gray-700 leading-relaxed">
              Cookies are small text files stored on your device by a website's server. These files 
              contain data that can be read later by the server to recognize you across different sessions. 
              Some cookies are necessary for specific features, while others are used for tracking or 
              improving the website's performance.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Why Does Chakra Open Use Cookies?</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              We use cookies on our website for various purposes, including:
            </p>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Analytics Cookies</h3>
                <p className="text-gray-700 leading-relaxed">
                  These cookies help us track how visitors use our website so we can make improvements 
                  and measure performance. For example, we may analyze user behavior to provide more 
                  relevant content and test new features.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Essential Cookies</h3>
                <p className="text-gray-700 leading-relaxed">
                  These cookies are necessary for the website to function properly. They enable basic 
                  features like page navigation, search functionality, and access to secure areas of 
                  the website.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Preference Cookies</h3>
                <p className="text-gray-700 leading-relaxed">
                  These cookies remember your preferences and settings to provide a more personalized 
                  experience, such as your preferred language or region settings.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Marketing Cookies</h3>
                <p className="text-gray-700 leading-relaxed">
                  These cookies help deliver relevant advertisements and track the effectiveness of our 
                  marketing campaigns. We may also use these cookies for remarketing, displaying ads for 
                  our products and services on other websites you visit.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Types of Cookies We Use</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cookie Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Purpose
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Duration
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      Session Cookies
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      Essential site functionality
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      Until browser closes
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      Persistent Cookies
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      Remember preferences
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      Up to 2 years
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      Analytics Cookies
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      Track usage patterns
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      Up to 2 years
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">How to Manage Cookies</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              You can manage or disable cookies through your browser settings. Instructions for managing 
              cookie preferences in popular browsers:
            </p>
            
            <ul className="list-disc pl-6 space-y-2 text-gray-700">
              <li><strong>Chrome:</strong> Use "Incognito Mode" or manage cookie settings in Privacy and Security</li>
              <li><strong>Firefox:</strong> Use "Private Browsing" or manage cookie settings in Privacy & Security</li>
              <li><strong>Safari:</strong> Use "Private Browsing" or manage cookies in Privacy settings</li>
              <li><strong>Edge:</strong> Use "InPrivate browsing" or manage cookies in Privacy settings</li>
            </ul>
            
            <p className="text-gray-700 leading-relaxed mt-4">
              For more detailed information on controlling cookies, visit{" "}
              <a href="https://www.aboutcookies.org" className="text-blue-600 hover:text-blue-800 underline">
                aboutcookies.org
              </a>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Third-Party Cookies</h2>
            <p className="text-gray-700 leading-relaxed">
              We may allow third-party service providers to place cookies on your device to help us 
              analyze website usage, provide social media features, and deliver targeted advertising. 
              These third parties have their own privacy policies governing their use of cookies.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Changes to This Policy</h2>
            <p className="text-gray-700 leading-relaxed">
              This Cookie Policy may be updated from time to time to reflect changes in our practices 
              or applicable laws. We encourage you to review this policy periodically. Any changes 
              will be effective immediately upon posting.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Contact Us</h2>
            <p className="text-gray-700 leading-relaxed">
              If you have any questions about our use of cookies or this Cookie Policy, please contact 
              us through our website or email.
            </p>
          </section>

          <LastUpdatedFooter />
        </div>
      </div>
    </div>
  );
}
