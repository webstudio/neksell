import { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Loader2, Mail } from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function VerifyEmail() {
  const search = useSearch();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(search);
    const userId = params.get("user_id");
    const code = params.get("code");
    if (!userId || !code) {
      setStatus("error");
      setMessage("This verification link is invalid or incomplete.");
      return;
    }
    fetch(`${BASE}/api/auth/verify-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: Number(userId), code }),
    })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error ?? "Verification failed");
        setStatus("success");
        setMessage(data.message ?? "Your email has been verified.");
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err.message ?? "Verification failed");
      });
  }, [search]);

  return (
    <div className="container mx-auto px-4 py-20 flex justify-center">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg border border-gray-100 text-center space-y-6">
        {status === "loading" && (
          <>
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto">
              <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
            </div>
            <h1 className="text-xl font-bold text-gray-900">Verifying your email…</h1>
          </>
        )}
        {status === "success" && (
          <>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Email Verified</h1>
              <p className="text-gray-500 text-sm mt-2">{message}</p>
            </div>
            <Link href="/login">
              <Button className="w-full bg-orange-500 hover:bg-orange-600 h-11">Go to Login</Button>
            </Link>
          </>
        )}
        {status === "error" && (
          <>
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Verification Failed</h1>
              <p className="text-gray-500 text-sm mt-2">{message}</p>
            </div>
            <Link href="/login">
              <Button variant="outline" className="w-full h-11">
                <Mail className="w-4 h-4 mr-2" /> Back to Login
              </Button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
