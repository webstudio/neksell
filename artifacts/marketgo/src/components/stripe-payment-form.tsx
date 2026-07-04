import { useState, useEffect } from "react";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

let stripePromise: Promise<Stripe | null> | null = null;

async function getStripe(): Promise<Stripe | null> {
  if (!stripePromise) {
    const r = await fetch(`${BASE}/api/payments/config`);
    const { publishableKey } = await r.json() as { publishableKey: string | null };
    if (!publishableKey) return null;
    stripePromise = loadStripe(publishableKey);
  }
  return stripePromise;
}

/* ── Inner form (needs Elements context) ── */
function StripeInnerForm({
  onSuccess,
  onError,
  submitting,
  setSubmitting,
}: {
  onSuccess: (paymentIntentId: string) => void;
  onError: (msg: string) => void;
  submitting: boolean;
  setSubmitting: (v: boolean) => void;
}) {
  const stripe  = useStripe();
  const elements = useElements();

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setSubmitting(true);
    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: "if_required",
      });
      if (error) {
        onError(error.message ?? "Payment failed");
      } else if (paymentIntent?.status === "succeeded") {
        onSuccess(paymentIntent.id);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handlePay} className="space-y-4">
      <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
        <PaymentElement options={{ layout: "tabs" }} />
      </div>
      <Button
        type="submit"
        disabled={!stripe || submitting}
        className="w-full h-11 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2"
      >
        {submitting
          ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
          : <><Lock className="w-4 h-4" /> Pay Securely with Stripe</>
        }
      </Button>
      <p className="text-center text-xs text-gray-400 flex items-center justify-center gap-1">
        <Lock className="w-3 h-3" /> Secured by Stripe — 256-bit SSL encryption
      </p>
    </form>
  );
}

/* ── Exported wrapper ── */
export function StripePaymentForm({
  clientSecret,
  onSuccess,
  onError,
}: {
  clientSecret: string;
  onSuccess: (paymentIntentId: string) => void;
  onError: (msg: string) => void;
}) {
  const [stripe, setStripe] = useState<Stripe | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getStripe().then(setStripe);
  }, []);

  if (!stripe) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <Elements stripe={stripe} options={{ clientSecret, appearance: { theme: "stripe", variables: { colorPrimary: "#f97316" } } }}>
      <StripeInnerForm onSuccess={onSuccess} onError={onError} submitting={submitting} setSubmitting={setSubmitting} />
    </Elements>
  );
}
