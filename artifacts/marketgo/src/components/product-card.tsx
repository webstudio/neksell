import { Link, useLocation } from "wouter";
import { ShoppingCart, Star } from "lucide-react";
import { useAddToCart, useGetCart, Product } from "@workspace/api-client-react";
import { useAuth } from "../lib/auth";
import { useQueryClient } from "@tanstack/react-query";
import { getGetCartQueryKey } from "@workspace/api-client-react";
import { useCurrency } from "../lib/currency";
import { useToast } from "@/hooks/use-toast";

interface ProductCardProps {
  product: Product;
  categoryName?: string;
}

export function ProductCard({ product, categoryName }: ProductCardProps) {
  const { user } = useAuth();
  const { format } = useCurrency();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { mutate: addToCart, isPending } = useAddToCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      },
      onError: (err: any) => {
        toast({ title: "Couldn't add to cart", description: err?.message ?? "Please try again.", variant: "destructive" });
      },
    },
  });

  const discount =
    product.compare_price && product.compare_price > product.price
      ? Math.round((1 - product.price / product.compare_price) * 100)
      : null;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate("/login");
      return;
    }
    addToCart({
      data: { product_id: product.id, quantity: 1 },
    });
  };

  return (
    <Link href={`/products/${product.id}`} className="group block">
      <div className="bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5">
        {/* Image */}
        <div className="relative aspect-[3/3.5] bg-gray-50 overflow-hidden">
          {discount && (
            <span className="absolute top-2.5 left-2.5 z-10 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded">
              -{discount}%
            </span>
          )}
          {product.is_featured && !discount && (
            <span className="absolute top-2.5 left-2.5 z-10 bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded">
              Featured
            </span>
          )}
          {product.is_b2b && (
            <span className="absolute top-2.5 right-2.5 z-10 bg-indigo-600 text-white text-[11px] font-bold px-2 py-0.5 rounded">
              {product.moq && product.moq > 1 ? `B2B · MOQ ${product.moq}` : "B2B"}
            </span>
          )}
          {product.images && product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">
              No image
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-3">
          {categoryName && (
            <p className="text-xs text-gray-400 mb-0.5 truncate">{categoryName}</p>
          )}
          <h3 className="text-sm font-semibold text-gray-800 truncate mb-0.5 leading-snug">
            {product.name}
          </h3>
          {(product as any).seller?.id && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                navigate(`/sellers/${(product as any).seller.id}`);
              }}
              className="text-[11px] text-orange-500 hover:underline truncate max-w-full block mb-1 text-left"
            >
              {(product as any).seller.business_name}
            </button>
          )}

          {/* Rating */}
          <div className="flex items-center gap-1 mb-2">
            <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-medium text-gray-700">
              {product.rating?.toFixed(1) ?? "0.0"}
            </span>
            <span className="text-xs text-gray-400">
              ({product.review_count ?? 0})
            </span>
          </div>

          {/* Price row */}
          <div className="flex items-center justify-between">
            <div>
              <span className="text-base font-bold text-gray-900">
                {format(product.price, (product as any).currency ?? "USD")}
              </span>
              {product.compare_price && product.compare_price > product.price && (
                <span className="ml-1.5 text-xs text-gray-400 line-through">
                  {format(product.compare_price, (product as any).currency ?? "USD")}
                </span>
              )}
            </div>
            <button
              onClick={handleAddToCart}
              disabled={isPending}
              className="w-8 h-8 rounded-full bg-gray-100 hover:bg-orange-500 hover:text-white flex items-center justify-center transition-colors duration-200 disabled:opacity-50 shrink-0"
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
