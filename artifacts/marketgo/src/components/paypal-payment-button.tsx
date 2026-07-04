import { useState } from "react";
import { PayPalScriptProvider, PayPalButtons, FUNDING } from "@paypal/react-paypal-js";
import { Loader2 } from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export function PayPalPaymentButton({
  amount,
  orderId,
  onSuccess,
  onError,
}: {
  amount: number;
  orderId: number;
  onSuccess: () => void;
  onError: (msg: string) => void;
}) {
  const [loading, setLoading] = useState(false);

  async function createOrder() {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const r = await fetch(`${BASE}/api/payments/paypal/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ amount, orderId }),
      });
      const data = await r.json() as { paypalOrderId?: string; error?: string };
      if (!r.ok || !data.paypalOrderId) throw new Error(data.error ?? "Failed to create PayPal order");
      return data.paypalOrderId;
    } catch (err: any) {
      onError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function onApprove(data: { orderID: string }) {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const r = await fetch(`${BASE}/api/payments/paypal/capture`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ paypalOrderId: data.orderID, orderId }),
      });
      const result = await r.json() as { success?: boolean; error?: string };
      if (result.success) {
        onSuccess();
      } else {
        onError(result.error ?? "Payment capture failed");
      }
    } catch (err: any) {
      onError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      {loading && (
        <div className="flex items-center justify-center py-4">
          <Loader2 className="w-5 h-5 animate-spin text-[#0070ba]" />
        </div>
      )}
      <PayPalScriptProvider
        options={{
          clientId: "test",
          currency: "USD",
          intent: "capture",
        }}
      >
        <PayPalButtons
          style={{ layout: "vertical", color: "blue", shape: "rect", label: "paypal", height: 44 }}
          fundingSource={FUNDING.PAYPAL}
          createOrder={createOrder}
          onApprove={onApprove}
          onError={(err) => onError(String(err))}
          disabled={loading}
        />
      </PayPalScriptProvider>
      <p className="text-center text-xs text-gray-400">
        You'll be redirected to PayPal to complete your payment securely.
      </p>
    </div>
  );
}
