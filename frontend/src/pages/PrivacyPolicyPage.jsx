export default function PrivacyPolicyPage() {
  return (
    <div className="bg-cream-100 py-14">
      <div className="container-brand max-w-3xl card-surface p-8 sm:p-10 space-y-5">
        <h1 className="font-display text-3xl font-bold text-forest-950">Privacy Policy</h1>
        <p className="text-sm leading-relaxed text-wood-700">
          ARUVAPETTI respects the privacy of all retail customers, farmers, and wholesale buyers. We
          collect only the information required to process orders, arrange delivery, and respond to
          product or wholesale enquiries.
        </p>
        <h2 className="font-display text-xl font-bold text-forest-950">Information We Collect</h2>
        <p className="text-sm leading-relaxed text-wood-700">
          Account registration details, delivery addresses, mobile numbers for order tracking, and
          enquiry submissions are stored securely in our database. Passwords are hashed using
          bcrypt and payment signatures are verified server-side.
        </p>
        <h2 className="font-display text-xl font-bold text-forest-950">Contact for Data Requests</h2>
        <p className="text-sm leading-relaxed text-wood-700">
          To update or remove your account data, please contact our team through the Contact Us page.
        </p>
      </div>
    </div>
  );
}
