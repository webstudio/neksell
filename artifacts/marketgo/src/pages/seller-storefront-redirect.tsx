import { useEffect } from "react";
import { useLocation } from "wouter";
import { useGetMySellerProfile } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function SellerStorefrontRedirect() {
  const [, navigate] = useLocation();
  const { data: seller, isLoading, isError } = useGetMySellerProfile();

  useEffect(() => {
    if (seller) {
      navigate(`/sellers/${seller.id}`, { replace: true });
    }
  }, [seller, navigate]);

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-48 w-full rounded-2xl" />
        <div className="flex gap-4 px-4">
          <Skeleton className="w-20 h-20 rounded-2xl shrink-0" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-72" />
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
        <p className="text-lg font-semibold text-gray-700">Seller profile not found</p>
        <p className="text-sm text-gray-400 mt-1">You may not have a seller profile yet.</p>
      </div>
    );
  }

  return null;
}
