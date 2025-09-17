import LastUpdatedFooter from '@/components/ui/last-updated-footer';

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="prose prose-gray max-w-none">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Privacy Policy</h1>
        
        <div className="space-y-8">
          <section>
            <p className="text-gray-700 leading-relaxed">
              Welcome to Chakra Open ("Company," "we," "us," or "our"). We are committed to protecting 
              your privacy while you use our services, including our website, social media platforms, 
              and any digital products we develop. This privacy policy explains how we handle your 
              personal information.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">What Information Do We Collect?</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              We collect personal information that you voluntarily provide when using our services. 
              This may include:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-700">
              <li>IP address</li>
              <li>Information about pages visited and the time of access</li>
              <li>Device and browser information</li>
              <li>Search queries and preferences</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Use of Cookies</h2>
            <p className="text-gray-700 leading-relaxed">
              Our website uses cookies to enhance your browsing experience. By using our website, 
              you agree to our use of cookies in accordance with this privacy policy. Cookies help 
              us remember your preferences and improve site functionality.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">How Do We Use Your Information?</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              We use the information we collect for several purposes, including:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-700">
              <li>Providing and improving our services</li>
              <li>Analyzing usage patterns and trends</li>
              <li>Communicating with you, such as through newsletters or updates</li>
              <li>Personalizing your experience on our platform</li>
              <li>Complying with legal obligations</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-4">
              We only use your information when necessary for legitimate business purposes.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Will Your Information Be Shared?</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              We may share your personal information under the following circumstances:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-700">
              <li>With your explicit consent</li>
              <li>To comply with legal obligations or court orders</li>
              <li>With third-party service providers (e.g., hosting services, analytics providers) who assist in delivering our services</li>
              <li>In connection with a business transfer or merger</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-4">
              We do not sell or rent your personal information to third parties for marketing purposes.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Data Retention</h2>
            <p className="text-gray-700 leading-relaxed">
              We retain your information only as long as necessary to fulfill the purposes 
              outlined in this policy or as required by law. Once your information is no longer needed, 
              we will securely delete or anonymize it.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">How Do We Protect Your Information?</h2>
            <p className="text-gray-700 leading-relaxed">
              We implement appropriate technical and organizational measures to safeguard your personal 
              information. However, no method of online transmission is 100% secure, and we cannot 
              guarantee the absolute security of your data.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Rights</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Depending on your location, you may have certain rights regarding your personal information:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-700">
              <li>Right to access your personal data</li>
              <li>Right to correct inaccurate information</li>
              <li>Right to delete your personal data</li>
              <li>Right to restrict processing</li>
              <li>Right to data portability</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Minors</h2>
            <p className="text-gray-700 leading-relaxed">
              We do not knowingly collect information from individuals under 18 years of age. 
              If we become aware that we have collected data from a minor, we will take steps to 
              delete it. Please contact us if you become aware of such a situation.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Do Not Track (DNT) Signals</h2>
            <p className="text-gray-700 leading-relaxed">
              Our website does not respond to DNT signals at this time, as no standard for DNT 
              implementation has been universally agreed upon.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Changes to This Policy</h2>
            <p className="text-gray-700 leading-relaxed">
              We may update this privacy policy periodically to reflect changes in our practices 
              or to comply with legal requirements. Any changes will be noted by the "Last Updated" 
              date. We encourage you to review this policy regularly.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Contact Us</h2>
            <p className="text-gray-700 leading-relaxed">
              If you have any questions about this Privacy Policy or our data practices, 
              please contact us through our website or email.
            </p>
          </section>

          <LastUpdatedFooter />
        </div>
      </div>
    </div>
  );
}
