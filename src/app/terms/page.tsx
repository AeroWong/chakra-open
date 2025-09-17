import LastUpdatedFooter from '@/components/ui/last-updated-footer';

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="prose prose-gray max-w-none">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Terms & Conditions</h1>
        
        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Agreement to Terms</h2>
            <p className="text-gray-700 leading-relaxed">
              By using Chakra Open ("Company," "we," "us," or "our"), you agree to these Terms and Conditions. 
              If you do not agree with any part of these terms, please discontinue use immediately.
            </p>
            <p className="text-gray-700 leading-relaxed mt-4">
              Chakra Open provides curated book recommendations from notable individuals. The information is 
              publicly available and shared for general purposes only.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Affiliate Links</h2>
            <p className="text-gray-700 leading-relaxed">
              Our site contains affiliate links. We receive commissions for purchases made through these links.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Use of Site and Services</h2>
            <p className="text-gray-700 leading-relaxed mb-4">By using this site, you:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-700">
              <li>Agree that all information provided by us is based on sources we believe to be accurate, but you should verify details independently before making decisions.</li>
              <li>Agree that we are not responsible for any loss or damage arising from your use of this site.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">User Responsibilities</h2>
            <p className="text-gray-700 leading-relaxed mb-4">As a user, you agree not to:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-700">
              <li>Systematically extract data from the site without written permission.</li>
              <li>Use information from the site to harm others or engage in unlawful activity.</li>
              <li>Impersonate or falsely imply a relationship with us.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Accuracy of Information</h2>
            <p className="text-gray-700 leading-relaxed">
              We do not guarantee that the information on the site is free from errors or that it is complete. 
              You are responsible for verifying the accuracy of any information before relying on it.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Third-Party Links</h2>
            <p className="text-gray-700 leading-relaxed">
              Our site may contain links to third-party websites or services. We are not responsible for the 
              accuracy or content of those sites, and any transactions between you and third-party providers 
              are your responsibility.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Disclaimer and Limitation of Liability</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              The site and services are provided "as is" and "as available." We disclaim all warranties, 
              whether express or implied, including warranties of merchantability, fitness for a particular 
              purpose, and non-infringement.
            </p>
            <p className="text-gray-700 leading-relaxed">
              We are not liable for any damages arising from your use of the site, including indirect, 
              incidental, or consequential damages.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Termination</h2>
            <p className="text-gray-700 leading-relaxed">
              We reserve the right to terminate your access to the site at our discretion, without notice, 
              for any breach of these Terms or applicable laws.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Changes to Terms</h2>
            <p className="text-gray-700 leading-relaxed">
              We may update these Terms at any time. Changes will be noted by the "Last Updated" date, 
              and you are responsible for reviewing the updates. Continued use of the site implies 
              acceptance of these changes.
            </p>
          </section>
          <LastUpdatedFooter />
        </div>
      </div>
    </div>
  );
}
