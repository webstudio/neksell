import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { useEffect } from "react";
import { useCurrency } from "./lib/currency";
import { useI18n } from "./lib/i18n";
import { captureAffiliateRef } from "./lib/affiliate-tracking";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "./lib/auth-provider";
import { ThemeProvider } from "./components/theme-provider";
import { LanguageProvider } from "./lib/i18n";
import { CurrencyProvider } from "./lib/currency";
import { Layout } from "./components/layout";
import { AdminLayout } from "./components/admin-layout";
import { SellerLayout } from "./components/seller-layout";
import NotFound from "@/pages/not-found";

import Home from "./pages/home";
import Login from "./pages/login";
import Register from "./pages/register";
import VerifyEmail from "./pages/verify-email";
import Products from "./pages/products";
import ProductDetail from "./pages/product-detail";
import Cart from "./pages/cart";
import Wishlist from "./pages/wishlist";
import Orders from "./pages/orders";
import OrderDetail from "./pages/order-detail";
import Profile from "./pages/profile";

import SellerDashboard from "./pages/seller-dashboard";
import SellerProducts from "./pages/seller-products";
import SellerProductForm from "./pages/seller-product-form";
import SellerOrders from "./pages/seller-orders";
import SellerWallet from "./pages/seller-wallet";
import SellerMembership from "./pages/seller-membership";
import SellerVerification from "./pages/seller-verification";
import SellerB2b from "./pages/seller-b2b";
import SellerPromoCodes from "./pages/seller-promo-codes";
import SellerSupport from "./pages/seller-support";
import AffiliateSupport from "./pages/affiliate-support";

import AdminDashboard from "./pages/admin-dashboard";
import AdminUsers from "./pages/admin-users";
import AdminSellers from "./pages/admin-sellers";
import AdminB2b from "./pages/admin-b2b";
import AdminProducts from "./pages/admin-products";
import AdminFeatured from "./pages/admin-featured";
import AdminOrders from "./pages/admin-orders";
import AdminSupport from "./pages/admin-support";
import AdminCms from "./pages/admin-cms";
import AdminFinance from "./pages/admin-finance";
import AdminSettings from "./pages/admin-settings";
import AdminCategories from "./pages/admin-categories";
import AdminVariations from "./pages/admin-variations";
import AdminUnits from "./pages/admin-units";
import AdminShipping from "./pages/admin-shipping";
import AdminTaxes from "./pages/admin-taxes";
import AdminPromoCodes from "./pages/admin-promo-codes";
import AdminAdvertising from "./pages/admin-advertising";
import AdminMemberships from "./pages/admin-memberships";
import AdminAffiliates from "./pages/admin-affiliates";
import AdminNewsletter from "./pages/admin-newsletter";
import AdminReturns from "./pages/admin-returns";
import AdminTranslations from "./pages/admin-translations";
import AccountReturns from "./pages/account-returns";
import MyAds from "./pages/my-ads";

import AffiliateDashboard from "./pages/affiliate-dashboard";
import Support from "./pages/support";
import VendorProfile from "./pages/vendor-profile";
import Sellers from "./pages/sellers";
import B2bVendors from "./pages/b2b-vendors";
import B2bVendorDetail from "./pages/b2b-vendor-detail";
import SellerStorefrontRedirect from "./pages/seller-storefront-redirect";
import OrderTracking from "./pages/order-tracking";
import Blog from "./pages/blog";
import BlogPost from "./pages/blog-post";
import CmsPage from "./pages/cms-page";
import About from "./pages/about";
import Contact from "./pages/contact";
import Careers from "./pages/careers";


const queryClient = new QueryClient();

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location]);
  return null;
}

function AffiliateRefCapture() {
  const [location] = useLocation();
  useEffect(() => {
    captureAffiliateRef();
  }, [location]);
  return null;
}

function CountryLanguageSync() {
  const { countryCode } = useCurrency();
  const { setCountryCode } = useI18n();
  useEffect(() => {
    setCountryCode(countryCode);
  }, [countryCode]);
  return null;
}

function Router() {
  return (
    <Switch>
      {/* Admin area — own layout with dark sidebar */}
      <Route path="/admin/*">
        <AdminLayout>
          <Switch>
            <Route path="/admin/dashboard" component={AdminDashboard} />
            <Route path="/admin/users" component={AdminUsers} />
            <Route path="/admin/sellers" component={AdminSellers} />
            <Route path="/admin/b2b" component={AdminB2b} />
            <Route path="/admin/products" component={AdminProducts} />
            <Route path="/admin/featured" component={AdminFeatured} />
            <Route path="/admin/orders" component={AdminOrders} />
            <Route path="/admin/support" component={AdminSupport} />
            <Route path="/admin/categories" component={AdminCategories} />
            <Route path="/admin/variations" component={AdminVariations} />
            <Route path="/admin/units" component={AdminUnits} />
            <Route path="/admin/cms" component={AdminCms} />
            <Route path="/admin/finance" component={AdminFinance} />
            <Route path="/admin/shipping" component={AdminShipping} />
            <Route path="/admin/taxes" component={AdminTaxes} />
            <Route path="/admin/promo-codes" component={AdminPromoCodes} />
            <Route path="/admin/advertising" component={AdminAdvertising} />
            <Route path="/admin/memberships" component={AdminMemberships} />
            <Route path="/admin/affiliates" component={AdminAffiliates} />
            <Route path="/admin/newsletter" component={AdminNewsletter} />
            <Route path="/admin/returns" component={AdminReturns} />
            <Route path="/admin/translations" component={AdminTranslations} />
            <Route path="/admin/settings" component={AdminSettings} />
            <Route component={NotFound} />
          </Switch>
        </AdminLayout>
      </Route>

      {/* Seller portal — own layout with sidebar */}
      <Route path="/seller/*">
        <SellerLayout>
          <Switch>
            <Route path="/seller/dashboard" component={SellerDashboard} />
            <Route path="/seller/products/new" component={SellerProductForm} />
            <Route path="/seller/products/:id/edit" component={SellerProductForm} />
            <Route path="/seller/products" component={SellerProducts} />
            <Route path="/seller/orders" component={SellerOrders} />
            <Route path="/seller/wallet" component={SellerWallet} />
            <Route path="/seller/membership" component={SellerMembership} />
            <Route path="/seller/verification" component={SellerVerification} />
            <Route path="/seller/b2b" component={SellerB2b} />
            <Route path="/seller/ads" component={MyAds} />
            <Route path="/seller/coupons" component={SellerPromoCodes} />
            <Route path="/seller/support" component={SellerSupport} />
            <Route path="/seller/storefront" component={SellerStorefrontRedirect} />
            <Route component={NotFound} />
          </Switch>
        </SellerLayout>
      </Route>

      {/* All other routes — public layout */}
      <Route>
        <Layout>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/login" component={Login} />
            <Route path="/register" component={Register} />
            <Route path="/verify-email" component={VerifyEmail} />
            <Route path="/products" component={Products} />
            <Route path="/products/:id" component={ProductDetail} />
            <Route path="/cart" component={Cart} />
            <Route path="/wishlist" component={Wishlist} />
            <Route path="/orders" component={Orders} />
            <Route path="/orders/:id" component={OrderDetail} />
            <Route path="/returns" component={AccountReturns} />
            <Route path="/profile" component={Profile} />

            <Route path="/track-order" component={OrderTracking} />
            <Route path="/sellers" component={Sellers} />
            <Route path="/sellers/:id" component={VendorProfile} />
            <Route path="/b2b-vendors" component={B2bVendors} />
            <Route path="/b2b-vendors/:id" component={B2bVendorDetail} />
            <Route path="/affiliate/dashboard" component={AffiliateDashboard} />
            <Route path="/affiliate/support" component={AffiliateSupport} />
            <Route path="/affiliate/ads" component={MyAds} />
            <Route path="/support" component={Support} />
            <Route path="/advertise" component={MyAds} />
            <Route path="/my-ads" component={MyAds} />
            <Route path="/blog" component={Blog} />
            <Route path="/blog/:slug" component={BlogPost} />
            <Route path="/pages/:slug" component={CmsPage} />
            <Route path="/about" component={About} />
            <Route path="/contact" component={Contact} />
            <Route path="/careers" component={Careers} />

            <Route component={NotFound} />
          </Switch>
        </Layout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
      <LanguageProvider>
      <CurrencyProvider>
        <AuthProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <ScrollToTop />
              <AffiliateRefCapture />
              <CountryLanguageSync />
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </CurrencyProvider>
      </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
