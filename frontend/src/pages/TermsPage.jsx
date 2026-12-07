export default function TermsPage() {
  return (
    <div className="bg-cream-100 py-14">
      <div className="container-brand max-w-3xl card-surface p-8 sm:p-10 space-y-5">
        <h1 className="font-display text-3xl font-bold text-forest-950">Terms and Conditions</h1>
        <p className="text-sm leading-relaxed text-wood-700">
          By placing retail or wholesale orders with ARUVAPETTI, you agree to provide accurate
          delivery and contact details for order confirmation and dispatch.
        </p>
        <h2 className="font-display text-xl font-bold text-forest-950">Products & Pricing</h2>
        <p className="text-sm leading-relaxed text-wood-700">
          ARUVAPETTI manufactures and supplies Aruvapetti, Palakathi, Aruval Kathi, and Belts. All
          order totals are verified server-side at checkout prior to confirmation.
        </p>
        <h2 className="font-display text-xl font-bold text-forest-950">Payments & Delivery</h2>
        <p className="text-sm leading-relaxed text-wood-700">
          Online payments are marked confirmed only after server-side signature verification. Cash
          on Delivery orders are verified upon delivery.
        </p>
      </div>
    </div>
  );
}
