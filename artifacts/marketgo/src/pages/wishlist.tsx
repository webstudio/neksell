import { Link } from "wouter";
import { useGetWishlist, useRemoveFromWishlist, getGetWishlistQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useCurrency } from "@/lib/currency";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export default function Wishlist() {
  const { data, isLoading } = useGetWishlist();
  const { format } = useCurrency();
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const removeMutation = useRemoveFromWishlist();

  const handleRemove = (productId: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    removeMutation.mutate({ productId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
        toast({ title: t("removed_wishlist") });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">{t("my_wishlist")}</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-64 w-full" />)}
        </div>
      </div>
    );
  }

  const items = Array.isArray(data) ? data : [];

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">{t("my_wishlist")}</h1>
      
      {items.length === 0 ? (
        <div className="text-center py-20 bg-muted/30 rounded-xl border border-border/50">
          <h2 className="text-xl font-medium mb-2">{t("wishlist_empty")}</h2>
          <p className="text-muted-foreground mb-6">{t("wishlist_empty_desc")}</p>
          <Link href="/products">
            <Button>{t("explore_products")}</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <Link key={item.id} href={`/products/${item.product_id}`} className="group block">
              <Card className="overflow-hidden border-border/50 transition-all hover:border-primary/50 hover:shadow-md relative">
                <button 
                  onClick={(e) => handleRemove(item.product_id, e)}
                  className="absolute top-2 right-2 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-background/80 hover:bg-destructive hover:text-destructive-foreground transition-colors"
                >
                  &times;
                </button>
                <div className="aspect-[4/3] bg-muted relative overflow-hidden">
                  {item.product?.images?.[0] ? (
                    <img src={item.product.images[0]} alt="" className="object-cover w-full h-full" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">{t("no_image")}</div>
                  )}
                </div>
                <CardContent className="p-4">
                  <h3 className="font-medium text-base truncate mb-1">{item.product?.name || `Product #${item.product_id}`}</h3>
                  {item.product?.price && <p className="font-semibold text-primary">{format(item.product.price)}</p>}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
