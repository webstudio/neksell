--
-- PostgreSQL database dump
--

\restrict LrzDKGzNXormc3z5fKIsdEcejm3FQCfG0S7hwY5lFJz8Z7LtuubggOySfi79XVt

-- Dumped from database version 16.16 (Ubuntu 16.16-0ubuntu0.24.04.1)
-- Dumped by pg_dump version 16.16 (Ubuntu 16.16-0ubuntu0.24.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.wishlists DROP CONSTRAINT IF EXISTS wishlists_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.wishlists DROP CONSTRAINT IF EXISTS wishlists_product_id_products_id_fk;
ALTER TABLE IF EXISTS ONLY public.wallets DROP CONSTRAINT IF EXISTS wallets_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.wallet_transactions DROP CONSTRAINT IF EXISTS wallet_transactions_wallet_id_wallets_id_fk;
ALTER TABLE IF EXISTS ONLY public.verification_codes DROP CONSTRAINT IF EXISTS verification_codes_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.ticket_messages DROP CONSTRAINT IF EXISTS ticket_messages_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.ticket_messages DROP CONSTRAINT IF EXISTS ticket_messages_ticket_id_support_tickets_id_fk;
ALTER TABLE IF EXISTS ONLY public.support_tickets DROP CONSTRAINT IF EXISTS support_tickets_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.shipping_methods DROP CONSTRAINT IF EXISTS shipping_methods_zone_id_shipping_zones_id_fk;
ALTER TABLE IF EXISTS ONLY public.sessions DROP CONSTRAINT IF EXISTS sessions_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.sellers DROP CONSTRAINT IF EXISTS sellers_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.seller_reviews DROP CONSTRAINT IF EXISTS seller_reviews_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.seller_reviews DROP CONSTRAINT IF EXISTS seller_reviews_seller_id_fkey;
ALTER TABLE IF EXISTS ONLY public.seller_reports DROP CONSTRAINT IF EXISTS seller_reports_seller_id_sellers_id_fk;
ALTER TABLE IF EXISTS ONLY public.seller_reports DROP CONSTRAINT IF EXISTS seller_reports_reported_by_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.seller_memberships DROP CONSTRAINT IF EXISTS seller_memberships_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.seller_memberships DROP CONSTRAINT IF EXISTS seller_memberships_seller_id_sellers_id_fk;
ALTER TABLE IF EXISTS ONLY public.seller_memberships DROP CONSTRAINT IF EXISTS seller_memberships_plan_id_membership_plans_id_fk;
ALTER TABLE IF EXISTS ONLY public.reviews DROP CONSTRAINT IF EXISTS reviews_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.reviews DROP CONSTRAINT IF EXISTS reviews_product_id_products_id_fk;
ALTER TABLE IF EXISTS ONLY public.products DROP CONSTRAINT IF EXISTS products_seller_id_sellers_id_fk;
ALTER TABLE IF EXISTS ONLY public.products DROP CONSTRAINT IF EXISTS products_category_id_categories_id_fk;
ALTER TABLE IF EXISTS ONLY public.product_variants DROP CONSTRAINT IF EXISTS product_variants_product_id_products_id_fk;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.coupons DROP CONSTRAINT IF EXISTS coupons_seller_id_sellers_id_fk;
ALTER TABLE IF EXISTS ONLY public.carts DROP CONSTRAINT IF EXISTS carts_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.blog_posts DROP CONSTRAINT IF EXISTS blog_posts_author_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.b2b_vendors DROP CONSTRAINT IF EXISTS b2b_vendors_seller_id_sellers_id_fk;
ALTER TABLE IF EXISTS ONLY public.affiliates DROP CONSTRAINT IF EXISTS affiliates_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.affiliate_links DROP CONSTRAINT IF EXISTS affiliate_links_seller_id_sellers_id_fk;
ALTER TABLE IF EXISTS ONLY public.affiliate_links DROP CONSTRAINT IF EXISTS affiliate_links_product_id_products_id_fk;
ALTER TABLE IF EXISTS ONLY public.affiliate_links DROP CONSTRAINT IF EXISTS affiliate_links_affiliate_id_affiliates_id_fk;
ALTER TABLE IF EXISTS ONLY public.affiliate_earnings DROP CONSTRAINT IF EXISTS affiliate_earnings_affiliate_id_affiliates_id_fk;
ALTER TABLE IF EXISTS ONLY public.affiliate_banners DROP CONSTRAINT IF EXISTS affiliate_banners_product_id_products_id_fk;
ALTER TABLE IF EXISTS ONLY public.affiliate_banners DROP CONSTRAINT IF EXISTS affiliate_banners_link_id_affiliate_links_id_fk;
ALTER TABLE IF EXISTS ONLY public.affiliate_banners DROP CONSTRAINT IF EXISTS affiliate_banners_affiliate_id_affiliates_id_fk;
ALTER TABLE IF EXISTS ONLY public.affiliate_bank_accounts DROP CONSTRAINT IF EXISTS affiliate_bank_accounts_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.ad_subscriptions DROP CONSTRAINT IF EXISTS ad_subscriptions_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.ad_campaigns DROP CONSTRAINT IF EXISTS ad_campaigns_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.wishlists DROP CONSTRAINT IF EXISTS wishlists_pkey;
ALTER TABLE IF EXISTS ONLY public.wallets DROP CONSTRAINT IF EXISTS wallets_user_id_unique;
ALTER TABLE IF EXISTS ONLY public.wallets DROP CONSTRAINT IF EXISTS wallets_pkey;
ALTER TABLE IF EXISTS ONLY public.wallet_transactions DROP CONSTRAINT IF EXISTS wallet_transactions_pkey;
ALTER TABLE IF EXISTS ONLY public.verification_codes DROP CONSTRAINT IF EXISTS verification_codes_pkey;
ALTER TABLE IF EXISTS ONLY public.variation_types DROP CONSTRAINT IF EXISTS variation_types_pkey;
ALTER TABLE IF EXISTS ONLY public.variation_types DROP CONSTRAINT IF EXISTS variation_types_name_unique;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_google_id_key;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_email_unique;
ALTER TABLE IF EXISTS ONLY public.units DROP CONSTRAINT IF EXISTS units_pkey;
ALTER TABLE IF EXISTS ONLY public.units DROP CONSTRAINT IF EXISTS units_name_unique;
ALTER TABLE IF EXISTS ONLY public.ticket_messages DROP CONSTRAINT IF EXISTS ticket_messages_pkey;
ALTER TABLE IF EXISTS ONLY public.tax_rates DROP CONSTRAINT IF EXISTS tax_rates_pkey;
ALTER TABLE IF EXISTS ONLY public.support_tickets DROP CONSTRAINT IF EXISTS support_tickets_pkey;
ALTER TABLE IF EXISTS ONLY public.site_settings DROP CONSTRAINT IF EXISTS site_settings_pkey;
ALTER TABLE IF EXISTS ONLY public.shipping_zones DROP CONSTRAINT IF EXISTS shipping_zones_pkey;
ALTER TABLE IF EXISTS ONLY public.shipping_methods DROP CONSTRAINT IF EXISTS shipping_methods_pkey;
ALTER TABLE IF EXISTS ONLY public.sessions DROP CONSTRAINT IF EXISTS sessions_pkey;
ALTER TABLE IF EXISTS ONLY public.sellers DROP CONSTRAINT IF EXISTS sellers_pkey;
ALTER TABLE IF EXISTS ONLY public.seller_reviews DROP CONSTRAINT IF EXISTS seller_reviews_seller_id_user_id_key;
ALTER TABLE IF EXISTS ONLY public.seller_reviews DROP CONSTRAINT IF EXISTS seller_reviews_pkey;
ALTER TABLE IF EXISTS ONLY public.seller_reports DROP CONSTRAINT IF EXISTS seller_reports_pkey;
ALTER TABLE IF EXISTS ONLY public.seller_memberships DROP CONSTRAINT IF EXISTS seller_memberships_pkey;
ALTER TABLE IF EXISTS ONLY public.reviews DROP CONSTRAINT IF EXISTS reviews_pkey;
ALTER TABLE IF EXISTS ONLY public.products DROP CONSTRAINT IF EXISTS products_pkey;
ALTER TABLE IF EXISTS ONLY public.product_variants DROP CONSTRAINT IF EXISTS product_variants_pkey;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_pkey;
ALTER TABLE IF EXISTS ONLY public.newsletter_subscribers DROP CONSTRAINT IF EXISTS newsletter_subscribers_pkey;
ALTER TABLE IF EXISTS ONLY public.newsletter_subscribers DROP CONSTRAINT IF EXISTS newsletter_subscribers_email_unique;
ALTER TABLE IF EXISTS ONLY public.membership_plans DROP CONSTRAINT IF EXISTS membership_plans_slug_unique;
ALTER TABLE IF EXISTS ONLY public.membership_plans DROP CONSTRAINT IF EXISTS membership_plans_pkey;
ALTER TABLE IF EXISTS ONLY public.exchange_rates DROP CONSTRAINT IF EXISTS exchange_rates_pkey;
ALTER TABLE IF EXISTS ONLY public.coupons DROP CONSTRAINT IF EXISTS coupons_pkey;
ALTER TABLE IF EXISTS ONLY public.coupons DROP CONSTRAINT IF EXISTS coupons_code_unique;
ALTER TABLE IF EXISTS ONLY public.countries DROP CONSTRAINT IF EXISTS countries_pkey;
ALTER TABLE IF EXISTS ONLY public.countries DROP CONSTRAINT IF EXISTS countries_code_unique;
ALTER TABLE IF EXISTS ONLY public.cms_pages DROP CONSTRAINT IF EXISTS cms_pages_slug_unique;
ALTER TABLE IF EXISTS ONLY public.cms_pages DROP CONSTRAINT IF EXISTS cms_pages_pkey;
ALTER TABLE IF EXISTS ONLY public.categories DROP CONSTRAINT IF EXISTS categories_slug_unique;
ALTER TABLE IF EXISTS ONLY public.categories DROP CONSTRAINT IF EXISTS categories_pkey;
ALTER TABLE IF EXISTS ONLY public.carts DROP CONSTRAINT IF EXISTS carts_user_id_unique;
ALTER TABLE IF EXISTS ONLY public.carts DROP CONSTRAINT IF EXISTS carts_pkey;
ALTER TABLE IF EXISTS ONLY public.brands DROP CONSTRAINT IF EXISTS brands_slug_unique;
ALTER TABLE IF EXISTS ONLY public.brands DROP CONSTRAINT IF EXISTS brands_pkey;
ALTER TABLE IF EXISTS ONLY public.blog_posts DROP CONSTRAINT IF EXISTS blog_posts_slug_unique;
ALTER TABLE IF EXISTS ONLY public.blog_posts DROP CONSTRAINT IF EXISTS blog_posts_pkey;
ALTER TABLE IF EXISTS ONLY public.banners DROP CONSTRAINT IF EXISTS banners_pkey;
ALTER TABLE IF EXISTS ONLY public.b2b_vendors DROP CONSTRAINT IF EXISTS b2b_vendors_seller_id_unique;
ALTER TABLE IF EXISTS ONLY public.b2b_vendors DROP CONSTRAINT IF EXISTS b2b_vendors_pkey;
ALTER TABLE IF EXISTS ONLY public.announcements DROP CONSTRAINT IF EXISTS announcements_pkey;
ALTER TABLE IF EXISTS ONLY public.affiliates DROP CONSTRAINT IF EXISTS affiliates_user_id_unique;
ALTER TABLE IF EXISTS ONLY public.affiliates DROP CONSTRAINT IF EXISTS affiliates_referral_code_unique;
ALTER TABLE IF EXISTS ONLY public.affiliates DROP CONSTRAINT IF EXISTS affiliates_pkey;
ALTER TABLE IF EXISTS ONLY public.affiliate_links DROP CONSTRAINT IF EXISTS affiliate_links_pkey;
ALTER TABLE IF EXISTS ONLY public.affiliate_links DROP CONSTRAINT IF EXISTS affiliate_links_code_unique;
ALTER TABLE IF EXISTS ONLY public.affiliate_earnings DROP CONSTRAINT IF EXISTS affiliate_earnings_pkey;
ALTER TABLE IF EXISTS ONLY public.affiliate_banners DROP CONSTRAINT IF EXISTS affiliate_banners_pkey;
ALTER TABLE IF EXISTS ONLY public.affiliate_bank_accounts DROP CONSTRAINT IF EXISTS affiliate_bank_accounts_pkey;
ALTER TABLE IF EXISTS ONLY public.ad_subscriptions DROP CONSTRAINT IF EXISTS ad_subscriptions_pkey;
ALTER TABLE IF EXISTS ONLY public.ad_packages DROP CONSTRAINT IF EXISTS ad_packages_pkey;
ALTER TABLE IF EXISTS ONLY public.ad_events DROP CONSTRAINT IF EXISTS ad_events_pkey;
ALTER TABLE IF EXISTS ONLY public.ad_campaigns DROP CONSTRAINT IF EXISTS ad_campaigns_pkey;
ALTER TABLE IF EXISTS public.wishlists ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.wallets ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.wallet_transactions ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.verification_codes ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.variation_types ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.users ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.units ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.ticket_messages ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.tax_rates ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.support_tickets ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.shipping_zones ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.shipping_methods ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.sessions ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.sellers ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.seller_reviews ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.seller_reports ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.seller_memberships ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.reviews ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.products ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.product_variants ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.orders ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.newsletter_subscribers ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.membership_plans ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.coupons ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.countries ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.cms_pages ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.categories ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.carts ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.brands ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.blog_posts ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.banners ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.b2b_vendors ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.announcements ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.affiliates ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.affiliate_links ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.affiliate_earnings ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.affiliate_banners ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.affiliate_bank_accounts ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.ad_subscriptions ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.ad_packages ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.ad_events ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.ad_campaigns ALTER COLUMN id DROP DEFAULT;
DROP SEQUENCE IF EXISTS public.wishlists_id_seq;
DROP TABLE IF EXISTS public.wishlists;
DROP SEQUENCE IF EXISTS public.wallets_id_seq;
DROP TABLE IF EXISTS public.wallets;
DROP SEQUENCE IF EXISTS public.wallet_transactions_id_seq;
DROP TABLE IF EXISTS public.wallet_transactions;
DROP SEQUENCE IF EXISTS public.verification_codes_id_seq;
DROP TABLE IF EXISTS public.verification_codes;
DROP SEQUENCE IF EXISTS public.variation_types_id_seq;
DROP TABLE IF EXISTS public.variation_types;
DROP SEQUENCE IF EXISTS public.users_id_seq;
DROP TABLE IF EXISTS public.users;
DROP SEQUENCE IF EXISTS public.units_id_seq;
DROP TABLE IF EXISTS public.units;
DROP SEQUENCE IF EXISTS public.ticket_messages_id_seq;
DROP TABLE IF EXISTS public.ticket_messages;
DROP SEQUENCE IF EXISTS public.tax_rates_id_seq;
DROP TABLE IF EXISTS public.tax_rates;
DROP SEQUENCE IF EXISTS public.support_tickets_id_seq;
DROP TABLE IF EXISTS public.support_tickets;
DROP TABLE IF EXISTS public.site_settings;
DROP SEQUENCE IF EXISTS public.shipping_zones_id_seq;
DROP TABLE IF EXISTS public.shipping_zones;
DROP SEQUENCE IF EXISTS public.shipping_methods_id_seq;
DROP TABLE IF EXISTS public.shipping_methods;
DROP SEQUENCE IF EXISTS public.sessions_id_seq;
DROP TABLE IF EXISTS public.sessions;
DROP SEQUENCE IF EXISTS public.sellers_id_seq;
DROP TABLE IF EXISTS public.sellers;
DROP SEQUENCE IF EXISTS public.seller_reviews_id_seq;
DROP TABLE IF EXISTS public.seller_reviews;
DROP SEQUENCE IF EXISTS public.seller_reports_id_seq;
DROP TABLE IF EXISTS public.seller_reports;
DROP SEQUENCE IF EXISTS public.seller_memberships_id_seq;
DROP TABLE IF EXISTS public.seller_memberships;
DROP SEQUENCE IF EXISTS public.reviews_id_seq;
DROP TABLE IF EXISTS public.reviews;
DROP SEQUENCE IF EXISTS public.products_id_seq;
DROP TABLE IF EXISTS public.products;
DROP SEQUENCE IF EXISTS public.product_variants_id_seq;
DROP TABLE IF EXISTS public.product_variants;
DROP SEQUENCE IF EXISTS public.orders_id_seq;
DROP TABLE IF EXISTS public.orders;
DROP SEQUENCE IF EXISTS public.newsletter_subscribers_id_seq;
DROP TABLE IF EXISTS public.newsletter_subscribers;
DROP SEQUENCE IF EXISTS public.membership_plans_id_seq;
DROP TABLE IF EXISTS public.membership_plans;
DROP TABLE IF EXISTS public.exchange_rates;
DROP SEQUENCE IF EXISTS public.coupons_id_seq;
DROP TABLE IF EXISTS public.coupons;
DROP SEQUENCE IF EXISTS public.countries_id_seq;
DROP TABLE IF EXISTS public.countries;
DROP SEQUENCE IF EXISTS public.cms_pages_id_seq;
DROP TABLE IF EXISTS public.cms_pages;
DROP SEQUENCE IF EXISTS public.categories_id_seq;
DROP TABLE IF EXISTS public.categories;
DROP SEQUENCE IF EXISTS public.carts_id_seq;
DROP TABLE IF EXISTS public.carts;
DROP SEQUENCE IF EXISTS public.brands_id_seq;
DROP TABLE IF EXISTS public.brands;
DROP SEQUENCE IF EXISTS public.blog_posts_id_seq;
DROP TABLE IF EXISTS public.blog_posts;
DROP SEQUENCE IF EXISTS public.banners_id_seq;
DROP TABLE IF EXISTS public.banners;
DROP SEQUENCE IF EXISTS public.b2b_vendors_id_seq;
DROP TABLE IF EXISTS public.b2b_vendors;
DROP SEQUENCE IF EXISTS public.announcements_id_seq;
DROP TABLE IF EXISTS public.announcements;
DROP SEQUENCE IF EXISTS public.affiliates_id_seq;
DROP TABLE IF EXISTS public.affiliates;
DROP SEQUENCE IF EXISTS public.affiliate_links_id_seq;
DROP TABLE IF EXISTS public.affiliate_links;
DROP SEQUENCE IF EXISTS public.affiliate_earnings_id_seq;
DROP TABLE IF EXISTS public.affiliate_earnings;
DROP SEQUENCE IF EXISTS public.affiliate_banners_id_seq;
DROP TABLE IF EXISTS public.affiliate_banners;
DROP SEQUENCE IF EXISTS public.affiliate_bank_accounts_id_seq;
DROP TABLE IF EXISTS public.affiliate_bank_accounts;
DROP SEQUENCE IF EXISTS public.ad_subscriptions_id_seq;
DROP TABLE IF EXISTS public.ad_subscriptions;
DROP SEQUENCE IF EXISTS public.ad_packages_id_seq;
DROP TABLE IF EXISTS public.ad_packages;
DROP SEQUENCE IF EXISTS public.ad_events_id_seq;
DROP TABLE IF EXISTS public.ad_events;
DROP SEQUENCE IF EXISTS public.ad_campaigns_id_seq;
DROP TABLE IF EXISTS public.ad_campaigns;
DROP FUNCTION IF EXISTS public.set_updated_at_metadata();
DROP FUNCTION IF EXISTS public.set_updated_at();
--
-- Name: set_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.set_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
begin
  new._updated_at = now();
  return NEW;
end;
$$;


--
-- Name: set_updated_at_metadata(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.set_updated_at_metadata() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
begin
  new.updated_at = now();
  return NEW;
end;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: ad_campaigns; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ad_campaigns (
    id integer NOT NULL,
    user_id integer NOT NULL,
    package_id integer NOT NULL,
    subscription_id integer,
    name text NOT NULL,
    type text NOT NULL,
    title text,
    description text,
    image_url text,
    target_url text,
    google_ad_code text,
    placement text NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    impressions integer DEFAULT 0 NOT NULL,
    clicks integer DEFAULT 0 NOT NULL,
    start_date timestamp with time zone,
    end_date timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: ad_campaigns_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.ad_campaigns_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: ad_campaigns_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.ad_campaigns_id_seq OWNED BY public.ad_campaigns.id;


--
-- Name: ad_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ad_events (
    id integer NOT NULL,
    campaign_id integer NOT NULL,
    event_type text NOT NULL,
    country text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: ad_events_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.ad_events_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: ad_events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.ad_events_id_seq OWNED BY public.ad_events.id;


--
-- Name: ad_packages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ad_packages (
    id integer NOT NULL,
    name text NOT NULL,
    description text,
    price real NOT NULL,
    duration_days integer DEFAULT 30 NOT NULL,
    max_ads integer DEFAULT 1 NOT NULL,
    ad_types text[] DEFAULT '{}'::text[] NOT NULL,
    placements text[] DEFAULT '{}'::text[] NOT NULL,
    impressions_limit integer,
    features text[] DEFAULT '{}'::text[] NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: ad_packages_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.ad_packages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: ad_packages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.ad_packages_id_seq OWNED BY public.ad_packages.id;


--
-- Name: ad_subscriptions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ad_subscriptions (
    id integer NOT NULL,
    user_id integer NOT NULL,
    package_id integer NOT NULL,
    package_name text NOT NULL,
    start_date timestamp with time zone DEFAULT now() NOT NULL,
    end_date timestamp with time zone NOT NULL,
    status text DEFAULT 'active'::text NOT NULL,
    max_ads integer DEFAULT 1 NOT NULL,
    ads_used integer DEFAULT 0 NOT NULL,
    amount_paid real DEFAULT 0 NOT NULL,
    payment_method text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: ad_subscriptions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.ad_subscriptions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: ad_subscriptions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.ad_subscriptions_id_seq OWNED BY public.ad_subscriptions.id;


--
-- Name: affiliate_bank_accounts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.affiliate_bank_accounts (
    id integer NOT NULL,
    user_id integer NOT NULL,
    bank_name text NOT NULL,
    account_holder_name text NOT NULL,
    account_number text NOT NULL,
    routing_number text,
    iban text,
    swift_code text,
    country text DEFAULT 'US'::text NOT NULL,
    currency text DEFAULT 'USD'::text NOT NULL,
    is_default boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: affiliate_bank_accounts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.affiliate_bank_accounts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: affiliate_bank_accounts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.affiliate_bank_accounts_id_seq OWNED BY public.affiliate_bank_accounts.id;


--
-- Name: affiliate_banners; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.affiliate_banners (
    id integer NOT NULL,
    affiliate_id integer NOT NULL,
    link_id integer NOT NULL,
    product_id integer,
    size text DEFAULT '300x250'::text NOT NULL,
    headline text,
    cta_text text DEFAULT 'Shop Now'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: affiliate_banners_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.affiliate_banners_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: affiliate_banners_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.affiliate_banners_id_seq OWNED BY public.affiliate_banners.id;


--
-- Name: affiliate_earnings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.affiliate_earnings (
    id integer NOT NULL,
    affiliate_id integer NOT NULL,
    order_id integer NOT NULL,
    link_id integer,
    product_id integer,
    seller_id integer,
    commission_rate real,
    amount real NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    settled_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: affiliate_earnings_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.affiliate_earnings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: affiliate_earnings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.affiliate_earnings_id_seq OWNED BY public.affiliate_earnings.id;


--
-- Name: affiliate_links; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.affiliate_links (
    id integer NOT NULL,
    affiliate_id integer NOT NULL,
    code text NOT NULL,
    product_id integer,
    seller_id integer,
    commission_rate real,
    impressions integer DEFAULT 0 NOT NULL,
    clicks integer DEFAULT 0 NOT NULL,
    conversions integer DEFAULT 0 NOT NULL,
    earned real DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: affiliate_links_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.affiliate_links_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: affiliate_links_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.affiliate_links_id_seq OWNED BY public.affiliate_links.id;


--
-- Name: affiliates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.affiliates (
    id integer NOT NULL,
    user_id integer NOT NULL,
    status text DEFAULT 'active'::text NOT NULL,
    commission_rate real DEFAULT 5 NOT NULL,
    referral_code text NOT NULL,
    website_url text,
    promotion_method text,
    social_media_links text[] DEFAULT '{}'::text[] NOT NULL,
    total_earned real DEFAULT 0 NOT NULL,
    pending_balance real DEFAULT 0 NOT NULL,
    available_balance real DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: affiliates_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.affiliates_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: affiliates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.affiliates_id_seq OWNED BY public.affiliates.id;


--
-- Name: announcements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.announcements (
    id integer NOT NULL,
    title text NOT NULL,
    message text NOT NULL,
    type text DEFAULT 'info'::text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    is_dismissible boolean DEFAULT true NOT NULL,
    target_role text,
    expires_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: announcements_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.announcements_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: announcements_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.announcements_id_seq OWNED BY public.announcements.id;


--
-- Name: b2b_vendors; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.b2b_vendors (
    id integer NOT NULL,
    seller_id integer NOT NULL,
    company_name text NOT NULL,
    company_description text,
    logo_url text,
    banner_url text,
    industry text,
    country_code text,
    status text DEFAULT 'pending'::text NOT NULL,
    verified boolean DEFAULT false NOT NULL,
    documents jsonb DEFAULT '[]'::jsonb NOT NULL,
    documents_status text DEFAULT 'not_submitted'::text NOT NULL,
    documents_rejection_reason text,
    documents_submitted_at timestamp with time zone,
    documents_reviewed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: b2b_vendors_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.b2b_vendors_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: b2b_vendors_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.b2b_vendors_id_seq OWNED BY public.b2b_vendors.id;


--
-- Name: banners; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.banners (
    id integer NOT NULL,
    title text NOT NULL,
    subtitle text,
    image_url text,
    link_url text,
    "position" text DEFAULT 'hero'::text NOT NULL,
    background_color text,
    is_active boolean DEFAULT true NOT NULL,
    starts_at timestamp with time zone,
    ends_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: banners_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.banners_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: banners_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.banners_id_seq OWNED BY public.banners.id;


--
-- Name: blog_posts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.blog_posts (
    id integer NOT NULL,
    slug text NOT NULL,
    title text NOT NULL,
    excerpt text,
    content text,
    cover_image text,
    author_id integer,
    status text DEFAULT 'draft'::text NOT NULL,
    seo_title text,
    seo_description text,
    seo_keywords text,
    published_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: blog_posts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.blog_posts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: blog_posts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.blog_posts_id_seq OWNED BY public.blog_posts.id;


--
-- Name: brands; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.brands (
    id integer NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    description text,
    logo_url text,
    website text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: brands_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.brands_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: brands_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.brands_id_seq OWNED BY public.brands.id;


--
-- Name: carts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.carts (
    id integer NOT NULL,
    user_id integer NOT NULL,
    items jsonb DEFAULT '[]'::jsonb NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: carts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.carts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: carts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.carts_id_seq OWNED BY public.carts.id;


--
-- Name: categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.categories (
    id integer NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    description text,
    image_url text,
    parent_id integer,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: categories_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.categories_id_seq OWNED BY public.categories.id;


--
-- Name: cms_pages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cms_pages (
    id integer NOT NULL,
    slug text NOT NULL,
    title text NOT NULL,
    content text,
    meta_title text,
    meta_url text,
    meta_description text,
    location text DEFAULT 'none'::text NOT NULL,
    is_published boolean DEFAULT false NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: cms_pages_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.cms_pages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: cms_pages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.cms_pages_id_seq OWNED BY public.cms_pages.id;


--
-- Name: countries; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.countries (
    id integer NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    currency text NOT NULL,
    currency_symbol text NOT NULL,
    language text NOT NULL,
    language_code text NOT NULL,
    tax_rate real DEFAULT 0 NOT NULL,
    shipping_base_rate real DEFAULT 5 NOT NULL,
    commission_rate real DEFAULT 5 NOT NULL,
    is_enabled boolean DEFAULT true NOT NULL,
    flag_emoji text
);


--
-- Name: countries_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.countries_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: countries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.countries_id_seq OWNED BY public.countries.id;


--
-- Name: coupons; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.coupons (
    id integer NOT NULL,
    code text NOT NULL,
    description text,
    discount_type text DEFAULT 'percentage'::text NOT NULL,
    discount_value real NOT NULL,
    min_order_amount real,
    max_discount real,
    is_active boolean DEFAULT true NOT NULL,
    expires_at timestamp with time zone,
    seller_id integer,
    usage_count integer DEFAULT 0 NOT NULL,
    max_uses integer,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: coupons_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.coupons_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: coupons_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.coupons_id_seq OWNED BY public.coupons.id;


--
-- Name: exchange_rates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.exchange_rates (
    currency_code text NOT NULL,
    units_per_usd numeric(18,6) DEFAULT '1'::numeric NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: membership_plans; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.membership_plans (
    id integer NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    description text,
    price real NOT NULL,
    currency text DEFAULT 'USD'::text NOT NULL,
    "interval" text DEFAULT 'monthly'::text NOT NULL,
    features text,
    is_active boolean DEFAULT true NOT NULL,
    trial_days integer DEFAULT 0 NOT NULL,
    max_products integer,
    commission_rate real,
    badge text,
    stripe_price_id text,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: membership_plans_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.membership_plans_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: membership_plans_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.membership_plans_id_seq OWNED BY public.membership_plans.id;


--
-- Name: newsletter_subscribers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.newsletter_subscribers (
    id integer NOT NULL,
    email text NOT NULL,
    active boolean DEFAULT true NOT NULL,
    subscribed_at timestamp with time zone DEFAULT now() NOT NULL,
    unsubscribed_at timestamp with time zone
);


--
-- Name: newsletter_subscribers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.newsletter_subscribers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: newsletter_subscribers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.newsletter_subscribers_id_seq OWNED BY public.newsletter_subscribers.id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orders (
    id integer NOT NULL,
    order_number text,
    user_id integer NOT NULL,
    seller_id integer,
    status text DEFAULT 'pending'::text NOT NULL,
    items jsonb DEFAULT '[]'::jsonb NOT NULL,
    subtotal real DEFAULT 0 NOT NULL,
    discount real DEFAULT 0 NOT NULL,
    shipping real DEFAULT 0 NOT NULL,
    tax real DEFAULT 0 NOT NULL,
    total real DEFAULT 0 NOT NULL,
    currency text DEFAULT 'USD'::text NOT NULL,
    shipping_address jsonb DEFAULT '{}'::jsonb NOT NULL,
    tracking_number text,
    coupon_code text,
    payment_method text,
    payment_id text,
    payment_status text DEFAULT 'pending'::text NOT NULL,
    notes text,
    shipping_method_id integer,
    shipping_method_name text,
    shipping_carrier text,
    affiliate_code text,
    affiliate_link_id integer,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.orders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- Name: product_variants; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.product_variants (
    id integer NOT NULL,
    product_id integer NOT NULL,
    attribute_name text NOT NULL,
    attribute_value text NOT NULL,
    sku text,
    price_modifier real DEFAULT 0 NOT NULL,
    stock integer DEFAULT 0 NOT NULL,
    image_url text,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: product_variants_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.product_variants_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: product_variants_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.product_variants_id_seq OWNED BY public.product_variants.id;


--
-- Name: products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.products (
    id integer NOT NULL,
    seller_id integer NOT NULL,
    category_id integer NOT NULL,
    title text NOT NULL,
    description text,
    full_description text,
    price real NOT NULL,
    original_price real,
    currency text DEFAULT 'USD'::text NOT NULL,
    sku text,
    stock integer DEFAULT 0 NOT NULL,
    images text[] DEFAULT '{}'::text[] NOT NULL,
    thumbnail_url text,
    tags text[] DEFAULT '{}'::text[] NOT NULL,
    status text DEFAULT 'active'::text NOT NULL,
    is_featured boolean DEFAULT false NOT NULL,
    sales_count integer DEFAULT 0 NOT NULL,
    rating real DEFAULT 0 NOT NULL,
    review_count integer DEFAULT 0 NOT NULL,
    country_code text,
    unit text,
    specifications text,
    video_url text,
    video_embed_code text,
    is_b2b boolean DEFAULT false NOT NULL,
    moq integer,
    affiliate_enabled boolean DEFAULT false NOT NULL,
    affiliate_commission_rate real,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: products_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.products_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: products_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.products_id_seq OWNED BY public.products.id;


--
-- Name: reviews; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reviews (
    id integer NOT NULL,
    product_id integer NOT NULL,
    user_id integer NOT NULL,
    rating integer NOT NULL,
    title text,
    comment text,
    verified boolean DEFAULT false NOT NULL,
    helpful integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: reviews_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.reviews_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: reviews_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.reviews_id_seq OWNED BY public.reviews.id;


--
-- Name: seller_memberships; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.seller_memberships (
    id integer NOT NULL,
    seller_id integer NOT NULL,
    user_id integer NOT NULL,
    plan_id integer NOT NULL,
    plan_name text NOT NULL,
    status text DEFAULT 'active'::text NOT NULL,
    start_date timestamp with time zone DEFAULT now() NOT NULL,
    end_date timestamp with time zone NOT NULL,
    auto_renew boolean DEFAULT true NOT NULL,
    amount_paid real DEFAULT 0 NOT NULL,
    currency text DEFAULT 'USD'::text NOT NULL,
    payment_method text,
    cancelled_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: seller_memberships_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.seller_memberships_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: seller_memberships_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.seller_memberships_id_seq OWNED BY public.seller_memberships.id;


--
-- Name: seller_reports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.seller_reports (
    id integer NOT NULL,
    seller_id integer NOT NULL,
    reported_by_user_id integer,
    reason text NOT NULL,
    details text,
    status text DEFAULT 'pending'::text NOT NULL,
    admin_notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: seller_reports_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.seller_reports_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: seller_reports_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.seller_reports_id_seq OWNED BY public.seller_reports.id;


--
-- Name: seller_reviews; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.seller_reviews (
    id integer NOT NULL,
    seller_id integer NOT NULL,
    user_id integer NOT NULL,
    rating integer NOT NULL,
    comment text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT seller_reviews_rating_check CHECK (((rating >= 1) AND (rating <= 5)))
);


--
-- Name: seller_reviews_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.seller_reviews_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: seller_reviews_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.seller_reviews_id_seq OWNED BY public.seller_reviews.id;


--
-- Name: sellers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sellers (
    id integer NOT NULL,
    user_id integer NOT NULL,
    business_name text NOT NULL,
    business_description text,
    logo_url text,
    banner_url text,
    country_code text,
    status text DEFAULT 'pending'::text NOT NULL,
    rating real DEFAULT 0 NOT NULL,
    review_count integer DEFAULT 0 NOT NULL,
    total_sales integer DEFAULT 0 NOT NULL,
    total_products integer DEFAULT 0 NOT NULL,
    verified boolean DEFAULT false NOT NULL,
    membership_plan text,
    stripe_customer_id text,
    business_type text,
    tax_id text,
    joined_at timestamp with time zone DEFAULT now() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    is_featured boolean DEFAULT false NOT NULL,
    affiliate_commission_rate real DEFAULT 10 NOT NULL,
    affiliate_enabled boolean DEFAULT true NOT NULL,
    documents jsonb DEFAULT '[]'::jsonb NOT NULL,
    documents_status text DEFAULT 'not_submitted'::text NOT NULL,
    documents_rejection_reason text,
    documents_submitted_at timestamp with time zone,
    documents_reviewed_at timestamp with time zone
);


--
-- Name: sellers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sellers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sellers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sellers_id_seq OWNED BY public.sellers.id;


--
-- Name: sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sessions (
    id integer NOT NULL,
    user_id integer NOT NULL,
    token text NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: sessions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sessions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sessions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sessions_id_seq OWNED BY public.sessions.id;


--
-- Name: shipping_methods; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shipping_methods (
    id integer NOT NULL,
    zone_id integer NOT NULL,
    name text NOT NULL,
    description text,
    carrier text,
    price real DEFAULT 0 NOT NULL,
    estimated_days_min integer DEFAULT 1 NOT NULL,
    estimated_days_max integer DEFAULT 7 NOT NULL,
    is_free_above real,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: shipping_methods_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.shipping_methods_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: shipping_methods_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.shipping_methods_id_seq OWNED BY public.shipping_methods.id;


--
-- Name: shipping_zones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shipping_zones (
    id integer NOT NULL,
    name text NOT NULL,
    description text,
    countries jsonb DEFAULT '[]'::jsonb NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: shipping_zones_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.shipping_zones_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: shipping_zones_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.shipping_zones_id_seq OWNED BY public.shipping_zones.id;


--
-- Name: site_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.site_settings (
    id text NOT NULL,
    site_name text NOT NULL,
    tagline text,
    logo_type text DEFAULT 'text'::text NOT NULL,
    logo_text text,
    logo_image_url text,
    footer_logo_image_url text,
    favicon_url text,
    social_facebook text,
    social_instagram text,
    social_twitter text,
    social_youtube text,
    social_tiktok text,
    social_linkedin text,
    social_whatsapp text,
    support_email text,
    google_analytics_id text,
    google_tag_manager_id text,
    theme text DEFAULT 'flame'::text NOT NULL,
    tax_enabled boolean DEFAULT true NOT NULL,
    stripe_enabled boolean DEFAULT true NOT NULL,
    paypal_enabled boolean DEFAULT false NOT NULL,
    paypal_client_id text,
    paypal_client_secret text,
    paypal_mode text DEFAULT 'sandbox'::text NOT NULL,
    bank_transfer_enabled boolean DEFAULT true NOT NULL,
    bank_transfer_instructions text,
    geo_ip_detection_enabled boolean DEFAULT false NOT NULL,
    twilio_account_sid text,
    twilio_auth_token text,
    twilio_sms_from text,
    twilio_whatsapp_from text,
    twilio_sms_enabled boolean DEFAULT false NOT NULL,
    twilio_whatsapp_enabled boolean DEFAULT false NOT NULL,
    b2b_module_enabled boolean DEFAULT true NOT NULL,
    b2b_min_moq integer DEFAULT 1 NOT NULL,
    b2b_commission_rate real DEFAULT 5 NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    affiliate_withdrawal_fee_percent real DEFAULT 2 NOT NULL,
    affiliate_minimum_payout real DEFAULT 100 NOT NULL,
    verification_enabled boolean DEFAULT false NOT NULL,
    verification_method text DEFAULT 'email'::text NOT NULL
);


--
-- Name: support_tickets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.support_tickets (
    id integer NOT NULL,
    user_id integer,
    subject text NOT NULL,
    message text NOT NULL,
    status text DEFAULT 'open'::text NOT NULL,
    priority text DEFAULT 'medium'::text NOT NULL,
    category text DEFAULT 'general'::text NOT NULL,
    admin_reply text,
    replied_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    recipient_type text DEFAULT 'admin'::text NOT NULL,
    seller_id integer,
    seller_reply text,
    seller_replied_at timestamp with time zone,
    sender_role text DEFAULT 'buyer'::text NOT NULL,
    broadcast_to text
);


--
-- Name: support_tickets_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.support_tickets_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: support_tickets_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.support_tickets_id_seq OWNED BY public.support_tickets.id;


--
-- Name: tax_rates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tax_rates (
    id integer NOT NULL,
    name text NOT NULL,
    rate real DEFAULT 0 NOT NULL,
    region text,
    is_active boolean DEFAULT true NOT NULL,
    applies_to_shipping boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: tax_rates_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.tax_rates_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: tax_rates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.tax_rates_id_seq OWNED BY public.tax_rates.id;


--
-- Name: ticket_messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ticket_messages (
    id integer NOT NULL,
    ticket_id integer NOT NULL,
    user_id integer,
    sender_role text NOT NULL,
    sender_name text,
    message text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: ticket_messages_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.ticket_messages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: ticket_messages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.ticket_messages_id_seq OWNED BY public.ticket_messages.id;


--
-- Name: units; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.units (
    id integer NOT NULL,
    name text NOT NULL,
    abbreviation text,
    type text DEFAULT 'general'::text NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: units_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.units_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: units_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.units_id_seq OWNED BY public.units.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id integer NOT NULL,
    email text NOT NULL,
    password_hash text,
    name text NOT NULL,
    phone text,
    avatar text,
    cover_image text,
    role text DEFAULT 'buyer'::text NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    email_verified boolean DEFAULT false NOT NULL,
    phone_verified boolean DEFAULT false NOT NULL,
    country_code text,
    preferred_currency text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    google_id text,
    password_reset_token text,
    password_reset_expiry timestamp with time zone
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: variation_types; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.variation_types (
    id integer NOT NULL,
    name text NOT NULL,
    "values" text[] DEFAULT '{}'::text[] NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: variation_types_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.variation_types_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: variation_types_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.variation_types_id_seq OWNED BY public.variation_types.id;


--
-- Name: verification_codes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.verification_codes (
    id integer NOT NULL,
    user_id integer NOT NULL,
    type text NOT NULL,
    code text NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    used boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: verification_codes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.verification_codes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: verification_codes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.verification_codes_id_seq OWNED BY public.verification_codes.id;


--
-- Name: wallet_transactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wallet_transactions (
    id integer NOT NULL,
    wallet_id integer NOT NULL,
    type text NOT NULL,
    amount real NOT NULL,
    currency text DEFAULT 'USD'::text NOT NULL,
    description text,
    status text DEFAULT 'pending'::text NOT NULL,
    reference_id text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: wallet_transactions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.wallet_transactions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: wallet_transactions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.wallet_transactions_id_seq OWNED BY public.wallet_transactions.id;


--
-- Name: wallets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wallets (
    id integer NOT NULL,
    user_id integer NOT NULL,
    available_balance real DEFAULT 0 NOT NULL,
    pending_balance real DEFAULT 0 NOT NULL,
    total_withdrawn real DEFAULT 0 NOT NULL,
    total_earned real DEFAULT 0 NOT NULL,
    currency text DEFAULT 'USD'::text NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: wallets_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.wallets_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: wallets_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.wallets_id_seq OWNED BY public.wallets.id;


--
-- Name: wishlists; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wishlists (
    id integer NOT NULL,
    user_id integer NOT NULL,
    product_id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: wishlists_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.wishlists_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: wishlists_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.wishlists_id_seq OWNED BY public.wishlists.id;


--
-- Name: ad_campaigns id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ad_campaigns ALTER COLUMN id SET DEFAULT nextval('public.ad_campaigns_id_seq'::regclass);


--
-- Name: ad_events id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ad_events ALTER COLUMN id SET DEFAULT nextval('public.ad_events_id_seq'::regclass);


--
-- Name: ad_packages id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ad_packages ALTER COLUMN id SET DEFAULT nextval('public.ad_packages_id_seq'::regclass);


--
-- Name: ad_subscriptions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ad_subscriptions ALTER COLUMN id SET DEFAULT nextval('public.ad_subscriptions_id_seq'::regclass);


--
-- Name: affiliate_bank_accounts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliate_bank_accounts ALTER COLUMN id SET DEFAULT nextval('public.affiliate_bank_accounts_id_seq'::regclass);


--
-- Name: affiliate_banners id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliate_banners ALTER COLUMN id SET DEFAULT nextval('public.affiliate_banners_id_seq'::regclass);


--
-- Name: affiliate_earnings id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliate_earnings ALTER COLUMN id SET DEFAULT nextval('public.affiliate_earnings_id_seq'::regclass);


--
-- Name: affiliate_links id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliate_links ALTER COLUMN id SET DEFAULT nextval('public.affiliate_links_id_seq'::regclass);


--
-- Name: affiliates id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliates ALTER COLUMN id SET DEFAULT nextval('public.affiliates_id_seq'::regclass);


--
-- Name: announcements id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.announcements ALTER COLUMN id SET DEFAULT nextval('public.announcements_id_seq'::regclass);


--
-- Name: b2b_vendors id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.b2b_vendors ALTER COLUMN id SET DEFAULT nextval('public.b2b_vendors_id_seq'::regclass);


--
-- Name: banners id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.banners ALTER COLUMN id SET DEFAULT nextval('public.banners_id_seq'::regclass);


--
-- Name: blog_posts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.blog_posts ALTER COLUMN id SET DEFAULT nextval('public.blog_posts_id_seq'::regclass);


--
-- Name: brands id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.brands ALTER COLUMN id SET DEFAULT nextval('public.brands_id_seq'::regclass);


--
-- Name: carts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.carts ALTER COLUMN id SET DEFAULT nextval('public.carts_id_seq'::regclass);


--
-- Name: categories id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories ALTER COLUMN id SET DEFAULT nextval('public.categories_id_seq'::regclass);


--
-- Name: cms_pages id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cms_pages ALTER COLUMN id SET DEFAULT nextval('public.cms_pages_id_seq'::regclass);


--
-- Name: countries id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.countries ALTER COLUMN id SET DEFAULT nextval('public.countries_id_seq'::regclass);


--
-- Name: coupons id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupons ALTER COLUMN id SET DEFAULT nextval('public.coupons_id_seq'::regclass);


--
-- Name: membership_plans id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.membership_plans ALTER COLUMN id SET DEFAULT nextval('public.membership_plans_id_seq'::regclass);


--
-- Name: newsletter_subscribers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.newsletter_subscribers ALTER COLUMN id SET DEFAULT nextval('public.newsletter_subscribers_id_seq'::regclass);


--
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- Name: product_variants id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_variants ALTER COLUMN id SET DEFAULT nextval('public.product_variants_id_seq'::regclass);


--
-- Name: products id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products ALTER COLUMN id SET DEFAULT nextval('public.products_id_seq'::regclass);


--
-- Name: reviews id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews ALTER COLUMN id SET DEFAULT nextval('public.reviews_id_seq'::regclass);


--
-- Name: seller_memberships id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seller_memberships ALTER COLUMN id SET DEFAULT nextval('public.seller_memberships_id_seq'::regclass);


--
-- Name: seller_reports id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seller_reports ALTER COLUMN id SET DEFAULT nextval('public.seller_reports_id_seq'::regclass);


--
-- Name: seller_reviews id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seller_reviews ALTER COLUMN id SET DEFAULT nextval('public.seller_reviews_id_seq'::regclass);


--
-- Name: sellers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sellers ALTER COLUMN id SET DEFAULT nextval('public.sellers_id_seq'::regclass);


--
-- Name: sessions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions ALTER COLUMN id SET DEFAULT nextval('public.sessions_id_seq'::regclass);


--
-- Name: shipping_methods id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipping_methods ALTER COLUMN id SET DEFAULT nextval('public.shipping_methods_id_seq'::regclass);


--
-- Name: shipping_zones id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipping_zones ALTER COLUMN id SET DEFAULT nextval('public.shipping_zones_id_seq'::regclass);


--
-- Name: support_tickets id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.support_tickets ALTER COLUMN id SET DEFAULT nextval('public.support_tickets_id_seq'::regclass);


--
-- Name: tax_rates id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tax_rates ALTER COLUMN id SET DEFAULT nextval('public.tax_rates_id_seq'::regclass);


--
-- Name: ticket_messages id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_messages ALTER COLUMN id SET DEFAULT nextval('public.ticket_messages_id_seq'::regclass);


--
-- Name: units id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.units ALTER COLUMN id SET DEFAULT nextval('public.units_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: variation_types id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.variation_types ALTER COLUMN id SET DEFAULT nextval('public.variation_types_id_seq'::regclass);


--
-- Name: verification_codes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.verification_codes ALTER COLUMN id SET DEFAULT nextval('public.verification_codes_id_seq'::regclass);


--
-- Name: wallet_transactions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_transactions ALTER COLUMN id SET DEFAULT nextval('public.wallet_transactions_id_seq'::regclass);


--
-- Name: wallets id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallets ALTER COLUMN id SET DEFAULT nextval('public.wallets_id_seq'::regclass);


--
-- Name: wishlists id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlists ALTER COLUMN id SET DEFAULT nextval('public.wishlists_id_seq'::regclass);


--
-- Data for Name: ad_campaigns; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.ad_campaigns (id, user_id, package_id, subscription_id, name, type, title, description, image_url, target_url, google_ad_code, placement, status, impressions, clicks, start_date, end_date, created_at, updated_at) FROM stdin;
1	162	2	1	Build your Ecommerce store Hassel free	image	No commission	List unlimited products on Store. Weekly Payout	#	https://grouperlogic.com/	\N	homepage	active	0	0	2026-08-26 13:49:17.283+00	2026-09-09 13:41:40.62+00	2026-08-26 13:43:27.328765+00	2026-08-26 13:49:17.283+00
\.


--
-- Data for Name: ad_events; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.ad_events (id, campaign_id, event_type, country, created_at) FROM stdin;
\.


--
-- Data for Name: ad_packages; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.ad_packages (id, name, description, price, duration_days, max_ads, ad_types, placements, impressions_limit, features, is_active, sort_order, created_at) FROM stdin;
1	Starter	Perfect for first-time advertisers. Get your brand in front of buyers.	9.99	7	1	{image,text}	{sidebar}	5000	{"1 active ad","Sidebar placement","Up to 5,000 impressions","Basic analytics"}	t	1	2026-07-02 12:05:25.879025+00
2	Growth	Ideal for growing sellers who want more visibility across the platform.	29.99	14	3	{image,text,popup}	{homepage,sidebar,product_listing}	25000	{"3 active ads","Homepage + Sidebar + Listing","Up to 25,000 impressions","Banner & popup support","Detailed analytics"}	t	2	2026-07-02 12:05:25.879025+00
3	Pro	Maximum reach for serious advertisers. Full platform coverage and premium placements.	69.99	30	10	{image,text,popup}	{homepage,sidebar,product_listing,product_detail,cart}	100000	{"10 active ads","All placements including Cart & Product","Up to 100,000 impressions","Priority ad rotation","Full analytics + country breakdown","Popup ads support"}	t	3	2026-07-02 12:05:25.879025+00
4	Enterprise	Unlimited advertising power for large brands and high-volume sellers.	149.99	30	50	{image,text,popup}	{homepage,sidebar,product_listing,product_detail,cart}	\N	{"50 active ads","All placements","Unlimited impressions","Highest priority rotation","Dedicated account support","Full analytics suite","Custom banner sizes"}	t	4	2026-07-02 12:05:25.879025+00
\.


--
-- Data for Name: ad_subscriptions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.ad_subscriptions (id, user_id, package_id, package_name, start_date, end_date, status, max_ads, ads_used, amount_paid, payment_method, created_at) FROM stdin;
1	162	2	Growth	2026-08-26 13:41:40.62+00	2026-09-09 13:41:40.62+00	active	3	1	29.99	card	2026-08-26 13:41:40.62043+00
2	168	1	Starter	2026-08-31 12:17:30.518+00	2026-09-07 12:17:30.518+00	active	1	0	9.99	card	2026-08-31 12:17:30.518495+00
3	168	2	Growth	2026-08-31 12:18:07.267+00	2026-09-14 12:18:07.267+00	active	3	0	29.99	card	2026-08-31 12:18:07.267414+00
\.


--
-- Data for Name: affiliate_bank_accounts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.affiliate_bank_accounts (id, user_id, bank_name, account_holder_name, account_number, routing_number, iban, swift_code, country, currency, is_default, created_at) FROM stdin;
1	4	Chase Bank	Test Affiliate	1234567890	021000021	\N	\N	US	USD	t	2026-07-26 14:46:15.690806+00
\.


--
-- Data for Name: affiliate_banners; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.affiliate_banners (id, affiliate_id, link_id, product_id, size, headline, cta_text, created_at) FROM stdin;
1	1	1	1	300x250	Great Deal	Shop Now	2026-07-02 18:51:53.531154+00
\.


--
-- Data for Name: affiliate_earnings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.affiliate_earnings (id, affiliate_id, order_id, link_id, product_id, seller_id, commission_rate, amount, status, settled_at, created_at) FROM stdin;
1	1	1001	1	1	2	8	11.8	paid	\N	2026-06-04 10:52:48.003552+00
2	1	1002	1	1	2	8	11.8	paid	\N	2026-06-07 10:52:48.003552+00
3	1	1003	1	1	2	8	11.8	pending	\N	2026-06-12 10:52:48.003552+00
4	1	1004	1	1	2	8	11.8	pending	\N	2026-06-15 10:52:48.003552+00
5	1	1005	2	2	3	7.5	29.99	paid	\N	2026-06-12 10:52:48.003552+00
6	1	1006	2	2	3	7.5	29.99	pending	\N	2026-06-20 10:52:48.003552+00
7	1	1007	3	3	4	9	12.5	pending	\N	2026-06-18 10:52:48.003552+00
8	1	1008	4	4	5	6.5	4.05	paid	\N	2026-06-23 10:52:48.003552+00
9	1	1009	4	4	5	6.5	4.05	paid	\N	2026-06-24 10:52:48.003552+00
10	1	1010	4	4	5	6.5	4.05	paid	\N	2026-06-25 10:52:48.003552+00
11	1	1011	4	4	5	6.5	4.05	paid	\N	2026-06-26 10:52:48.003552+00
12	1	1012	4	4	5	6.5	4.05	paid	\N	2026-06-27 10:52:48.003552+00
13	1	1013	4	4	5	6.5	4.05	pending	\N	2026-06-29 10:52:48.003552+00
14	1	1014	4	4	5	6.5	4.05	pending	\N	2026-06-30 10:52:48.003552+00
15	1	1015	5	5	6	10	39.99	pending	\N	2026-06-28 10:52:48.003552+00
16	1	3	1	\N	2	8	71.9992	pending	\N	2026-07-02 18:43:57.167341+00
17	1	4	1	\N	2	8	71.9992	available	2026-07-02 18:44:56.919019+00	2026-07-02 18:44:38.879977+00
18	1	5	1	\N	2	8	215.9976	pending	\N	2026-07-02 18:50:25.151233+00
\.


--
-- Data for Name: affiliate_links; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.affiliate_links (id, affiliate_id, code, product_id, seller_id, commission_rate, impressions, clicks, conversions, earned, created_at) FROM stdin;
2	1	LINK-MACBOOK-002	2	3	7.5	0	89	2	59.98	2026-06-10 10:52:28.651759+00
3	1	LINK-HEADPH-003	3	4	9	0	56	1	12.5	2026-06-17 10:52:28.651759+00
4	1	LINK-NIKE-004	4	5	6.5	0	210	7	28.35	2026-06-22 10:52:28.651759+00
5	1	LINK-DYSON-005	5	6	10	0	33	1	39.99	2026-06-27 10:52:28.651759+00
6	1	LINK-OLED-006	22	2	8	0	18	0	0	2026-06-30 10:52:28.651759+00
7	1	080fb1916c0e	20	21	10	0	0	0	0	2026-07-26 14:22:51.915167+00
8	1	2eeb25373c5d	25	3	10	0	0	0	0	2026-07-26 14:23:09.510688+00
1	1	LINK-SAMSUNG-001	1	2	8	6	144	7	407.19598	2026-06-02 10:52:28.651759+00
9	25	6261810a98ca	142	46	10	0	0	0	0	2026-08-31 12:14:35.771729+00
10	25	48115b5f0a7b	143	46	10	0	0	0	0	2026-08-31 12:33:23.711605+00
\.


--
-- Data for Name: affiliates; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.affiliates (id, user_id, status, commission_rate, referral_code, website_url, promotion_method, social_media_links, total_earned, pending_balance, available_balance, created_at) FROM stdin;
2	25	active	7.5	AFFLIFESTYL750	\N	instagram	{}	6029.68	59.89	354.83	2026-06-27 12:41:16.694303+00
3	26	active	9	AFFTECHWITH394	\N	youtube	{}	2523.59	129.23	355.78	2026-06-27 12:41:16.701622+00
4	27	active	8.9	AFFPRIYADEA673	\N	tiktok	{}	4449.07	114.23	189.15	2026-06-27 12:41:16.7079+00
5	28	active	13.6	AFFJAMESOBR500	\N	blog	{}	5537.89	4.05	177.63	2026-06-27 12:41:16.7141+00
6	29	active	14.3	AFFYUKISTYL207	\N	instagram	{}	1743.04	176.52	457.28	2026-06-27 12:41:16.719825+00
7	30	active	11.6	AFFFATIMAUN225	\N	youtube	{}	1512.81	111.02	53.91	2026-06-27 12:41:16.725402+00
8	31	active	7.9	AFFCARLOSFI681	\N	tiktok	{}	546.3	7.69	63.79	2026-06-27 12:41:16.731425+00
9	32	active	5	AFFSOPHIESH349	\N	blog	{}	4314.82	20.34	171.5	2026-06-27 12:41:16.738108+00
10	33	active	12.9	AFFDAVIDTEC808	\N	instagram	{}	2613.98	35.67	390.19	2026-06-27 12:41:16.742965+00
11	34	active	5	AFFAISHAFAS796	\N	youtube	{}	5937.6	73.66	25.23	2026-06-27 12:41:16.750248+00
12	35	active	9.4	AFFTOMNGUYE633	\N	tiktok	{}	3601.99	80.47	356.3	2026-06-27 12:41:16.756424+00
13	36	active	7.1	AFFBELLADEA817	\N	instagram	{}	3722.39	180.48	333.21	2026-06-27 12:41:16.763903+00
14	37	active	12	AFFOMARFIND922	\N	blog	{}	3553.09	138.37	135.09	2026-06-27 12:41:16.769399+00
15	38	active	13.9	AFFNINANORD530	\N	youtube	{}	2163.47	193.53	277.26	2026-06-27 12:41:16.778015+00
16	39	active	12.5	AFFRAJDEALS967	\N	tiktok	{}	1829.58	0.87	48.31	2026-06-27 12:41:16.783424+00
17	40	active	14.9	AFFCHLOEPAR490	\N	instagram	{}	5512.01	167.85	20.11	2026-06-27 12:41:16.788925+00
18	41	active	13.5	AFFKWAMEREV920	\N	youtube	{}	3614.56	164.41	44.99	2026-06-27 12:41:16.794382+00
19	42	active	6.1	AFFANAPOPES159	\N	tiktok	{}	5824.85	48.26	226.44	2026-06-27 12:41:16.801727+00
20	43	active	6	AFFFELIXWAG927	\N	blog	{}	1807	125.64	166.92	2026-06-27 12:41:16.808356+00
21	44	active	12.1	AFFMEILINLI794	\N	instagram	{}	6233.51	170.66	150.65	2026-06-27 12:41:16.813952+00
22	1	active	5	E79F64A7	\N	\N	{}	0	0	0	2026-06-27 14:16:30.531269+00
1	4	active	10	AFF000004	\N	\N	{}	259.0192	400.57678	146.43921	2026-06-27 12:40:44.55249+00
23	116	active	10	50B06F36	\N	\N	{}	0	0	0	2026-07-29 11:56:04.843623+00
24	118	active	10	33128383	\N	\N	{}	0	0	0	2026-07-29 11:56:28.029296+00
25	166	active	10	CB404984	\N	\N	{}	0	0	0	2026-08-31 12:04:07.816181+00
\.


--
-- Data for Name: announcements; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.announcements (id, title, message, type, is_active, is_dismissible, target_role, expires_at, created_at) FROM stdin;
\.


--
-- Data for Name: b2b_vendors; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.b2b_vendors (id, seller_id, company_name, company_description, logo_url, banner_url, industry, country_code, status, verified, documents, documents_status, documents_rejection_reason, documents_submitted_at, documents_reviewed_at, created_at, updated_at) FROM stdin;
8	2	TechVault Pro	Leading wholesale distributor of premium consumer electronics. We supply retailers and resellers worldwide with top-brand gadgets, smart devices, and accessories at competitive bulk pricing.	https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&q=80	https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200&q=80	Consumer Electronics	US	active	t	[]	approved	\N	\N	\N	2026-07-02 22:24:01.861659+00	2026-07-03 19:15:19.77489+00
12	20	ReadRight Books	Physical books, eReaders, and digital content bundles at wholesale rates for bookstores and libraries.	https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&q=80	https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200&q=80	Publishing	AU	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
13	11	DigitalDesk Hub	Bulk laptops, monitors, and office technology for corporate procurement, schools, and IT resellers.	https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400&q=80	https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80	Computers & Office Tech	AE	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
14	17	ActiveLife Sports	Commercial-grade fitness equipment, yoga, and outdoor gear supplied in bulk to gyms and sports retailers.	https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&q=80	https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=1200&q=80	Fitness Equipment	AE	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
15	12	SnapShot Pro	Professional cameras, lenses, and studio gear in wholesale lots for studios, schools, and camera retailers.	https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&q=80	https://images.unsplash.com/photo-1452780212461-64df7dfe2016?w=1200&q=80	Photography Equipment	DE	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
16	10	MobileWorld Direct	Wholesale phones, tablets, and mobile accessories. Carrier-grade stock for repair shops and electronics resellers.	https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&q=80	https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?w=1200&q=80	Mobile & Telecom	AE	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
17	18	PureSkin Lab	Dermatologist-tested skincare solutions in wholesale quantities for pharmacies, clinics, and beauty stores.	https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&q=80	https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1200&q=80	Skincare & Cosmetics	DE	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
18	15	CozyNest Furniture	Modern furniture manufactured and supplied in volume for offices, hotels, and interior design projects.	https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80	https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1200&q=80	Furniture & Interiors	SG	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
19	13	UrbanThreads Co.	Men's streetwear and casual fashion in bulk. Private-label options available for fashion brands and boutiques.	https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=400&q=80	https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=1200&q=80	Apparel & Fashion	FR	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
20	21	BrewMasters Coffee	Premium coffee, tea, and brewing equipment supplied wholesale to cafés, offices, and hospitality businesses.	https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&q=80	https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=1200&q=80	Food & Beverage	AE	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
21	5	SportsPeak Gear	Professional sports equipment supplied in bulk to gyms, clubs, schools, and sporting goods retailers worldwide.	https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&q=80	https://images.unsplash.com/photo-1517649763962-0c623066013b?w=1200&q=80	Sporting Goods	AU	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
22	19	BrickWorld LEGO Store	Building block sets and educational toys in bulk for toy retailers, schools, and entertainment centers.	https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400&q=80	https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?w=1200&q=80	Toys & Games	SG	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
23	8	LearnWise Books	Bulk educational books, courses, and study materials for schools, libraries, and training institutions.	https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400&q=80	https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1200&q=80	Publishing & Education	SG	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
24	6	GlowUp Beauty Store	Wholesale luxury skincare, makeup, and wellness products for salons, spas, and beauty retailers. MOQ-friendly bulk lots.	https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&q=80	https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1200&q=80	Cosmetics & Personal Care	AE	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
25	16	PowerUp Accessories	Cables, chargers, and power banks in bulk cartons. OEM and white-label options for electronics retailers.	https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&q=80	https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1200&q=80	Electronics Accessories	US	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
26	4	HomeSmart Essentials	B2B distributor of quality home appliances and décor. Volume pricing for furniture stores, hotels, and property developers.	https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=80	https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1200&q=80	Home Appliances	DE	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
27	3	FashionForward Hub	Wholesale supplier of trendy clothing and accessories. Bulk lots for boutiques, online stores, and fashion retailers with seasonal collections.	https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&q=80	https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&q=80	Apparel & Fashion	FR	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
28	14	ElleParis Fashion	Women's luxury fashion and designer wear supplied wholesale to high-end boutiques and department stores.	https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80	https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1200&q=80	Luxury Fashion	SG	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
29	9	KidZone Toys	Safe, certified toys supplied in bulk to toy stores, daycare centers, and gift retailers across all age groups.	https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80	https://images.unsplash.com/photo-1530325553241-4af803f01b4e?w=1200&q=80	Toys & Games	FR	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
30	7	FreshGrove Organics	Farm-fresh organic food and grocery items supplied in wholesale quantities to restaurants, cafés, and grocery chains.	https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80	https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1200&q=80	Food & Beverage	AU	active	t	[]	approved	\N	\N	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
\.


--
-- Data for Name: banners; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.banners (id, title, subtitle, image_url, link_url, "position", background_color, is_active, starts_at, ends_at, created_at, updated_at) FROM stdin;
1	Summer Sale — Up to 50% Off	Shop the latest tech, fashion & home goods at unbeatable prices.	https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200	/products	hero	\N	t	\N	\N	2026-08-05 21:29:30.032813+00	2026-08-05 21:29:30.032813+00
2	New Arrivals Every Week	Discover fresh products from verified sellers worldwide.	https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=1200	/products?sort=newest	hero	\N	t	\N	\N	2026-08-05 21:29:30.032813+00	2026-08-05 21:29:30.032813+00
3	Summer Sale — Up to 50% Off	Shop the latest tech, fashion & home goods at unbeatable prices.	https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200	/products	hero	\N	t	\N	\N	2026-08-05 21:29:49.018241+00	2026-08-05 21:29:49.018241+00
4	New Arrivals Every Week	Discover fresh products from verified sellers worldwide.	https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=1200	/products?sort=newest	hero	\N	t	\N	\N	2026-08-05 21:29:49.018241+00	2026-08-05 21:29:49.018241+00
5	Summer Sale — Up to 50% Off	Shop the latest tech, fashion & home goods at unbeatable prices.	https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200	/products	hero	\N	t	\N	\N	2026-08-05 21:30:15.965494+00	2026-08-05 21:30:15.965494+00
6	New Arrivals Every Week	Discover fresh products from verified sellers worldwide.	https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=1200	/products?sort=newest	hero	\N	t	\N	\N	2026-08-05 21:30:15.965494+00	2026-08-05 21:30:15.965494+00
7	Summer Sale — Up to 50% Off	Shop the latest tech, fashion & home goods at unbeatable prices.	https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200	/products	hero	\N	t	\N	\N	2026-08-05 21:30:47.854331+00	2026-08-05 21:30:47.854331+00
8	New Arrivals Every Week	Discover fresh products from verified sellers worldwide.	https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=1200	/products?sort=newest	hero	\N	t	\N	\N	2026-08-05 21:30:47.854331+00	2026-08-05 21:30:47.854331+00
\.


--
-- Data for Name: blog_posts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.blog_posts (id, slug, title, excerpt, content, cover_image, author_id, status, seo_title, seo_description, seo_keywords, published_at, created_at, updated_at) FROM stdin;
1	how-to-start-selling-online	10 Proven Tips to Start Selling Online Successfully	Whether you are brand new to ecommerce or looking to scale your existing shop, these 10 actionable tips will help you build a profitable online business from day one.	<p>Starting an online store has never been more accessible — but building one that <strong>actually makes money</strong> takes strategy. Here are 10 tips that top sellers on NekSell swear by.</p>\n\n  <h2>1. Choose a Niche You Understand</h2>\n  <p>The most successful sellers pick a category they know well. Understanding your customers' pain points gives you a huge edge over generic competitors. Ask yourself: what problems can my products solve?</p>\n\n  <h2>2. Write Product Descriptions That Sell</h2>\n  <p>Your description is your silent salesperson. Instead of listing features, describe <em>benefits</em>. "This backpack has a padded laptop sleeve" becomes "Keep your MacBook safe and your back comfortable on any commute."</p>\n\n  <h2>3. Invest in Photography</h2>\n  <p>Buyers cannot touch your product — your photos must do the work. A clean white background, multiple angles, and at least one lifestyle shot dramatically increases conversion rates. Studies show quality images can boost sales by up to 30%.</p>\n\n  <h2>4. Price Competitively, Not Cheaply</h2>\n  <p>Undercutting everyone is a race to the bottom. Research your market, know your costs, and price where you can sustain quality and service. Customers who buy on price alone rarely become loyal repeat buyers.</p>\n\n  <h2>5. Offer Free Shipping (Even If You Have To Build It In)</h2>\n  <p>Shipping costs are the #1 reason shoppers abandon carts. If you can build shipping into your price and offer "free" shipping, conversions improve significantly.</p>\n\n  <h2>6. Collect Reviews Early</h2>\n  <p>Social proof is everything. After every sale, follow up with buyers and ask for an honest review. Even a handful of 5-star reviews can double click-through rates on your listings.</p>\n\n  <h2>7. Use Promotions Strategically</h2>\n  <p>Flash sales, bundle deals, and first-time buyer discounts create urgency without permanently devaluing your brand. Use NekSell's promo code system to run time-limited offers.</p>\n\n  <h2>8. Monitor Your Analytics Weekly</h2>\n  <p>Your seller dashboard shows you which products get views but no clicks (fix the image/title), which get clicks but no sales (fix the price/description), and which are your best performers (double down on those).</p>\n\n  <h2>9. Respond to Messages Within 24 Hours</h2>\n  <p>Fast response times build trust and often convert fence-sitters into buyers. Sellers with response rates above 90% consistently rank higher in search results.</p>\n\n  <h2>10. Join the Affiliate Programme</h2>\n  <p>Let other people market your products for you. NekSell's affiliate programme allows content creators and influencers to earn commission on sales — giving you reach you'd never get alone.</p>\n\n  <p>Ready to get started? <strong>Open your seller account today</strong> and list your first product in under 10 minutes.</p>	https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80	1	published	10 Proven Tips to Start Selling Online Successfully — NekSell Blog	Discover 10 actionable tips to launch and grow a profitable online store on NekSell marketplace.	\N	2026-06-22 14:32:51.177896+00	2026-06-22 14:32:51.177896+00	2026-06-22 14:32:51.177896+00
2	buyer-guide-safe-online-shopping	The Smart Buyer's Guide to Safe Online Shopping	Shopping online is convenient and often cheaper — but only if you know what to look for. Here is everything you need to shop safely, spot great deals, and avoid getting burned.	<p>Online marketplaces are full of great deals — but navigating them smartly makes the difference between a brilliant purchase and a frustrating return. This guide covers everything a savvy buyer needs to know.</p>\n\n  <h2>Check Seller Ratings Before You Buy</h2>\n  <p>A seller's rating is their track record. Before adding anything to your cart, glance at their overall score and read the most recent reviews. A 4.8-star seller with 200 reviews is a much safer bet than a 3.9-star seller with 10. Look specifically for mentions of packaging quality, delivery speed, and how the seller handled problems.</p>\n\n  <h2>Read Product Descriptions Carefully</h2>\n  <p>Photographs can be misleading. Always read the full description, especially dimensions, materials, and compatibility notes. If something is unclear, use the seller messaging feature to ask — good sellers respond quickly and appreciate buyers who communicate before problems arise.</p>\n\n  <h2>Understand the Return Policy</h2>\n  <p>Every seller on NekSell displays their return window and conditions. Check this <em>before</em> purchasing, especially for electronics, apparel, or anything size-specific. Most sellers accept returns within 14–30 days for unused items in original packaging.</p>\n\n  <h2>Use Wishlists to Track Price Changes</h2>\n  <p>Add items you are considering to your wishlist. Prices fluctuate — especially around seasonal sales events. You may find that item you liked drops by 20% a week later. Your wishlist is also a great way to build a gift list others can browse.</p>\n\n  <h2>Look for Verified Seller Badges</h2>\n  <p>NekSell's verified sellers have passed identity checks and meet minimum quality standards. The verification badge signals extra accountability and is especially worth looking for on high-value purchases.</p>\n\n  <h2>Pay Attention to Shipping Estimates</h2>\n  <p>Delivery time varies by seller location and shipping tier. Always check the estimated delivery date at checkout — especially if you need an item for a specific occasion. Expedited shipping options are available from most top-rated sellers.</p>\n\n  <h2>Keep Records of Your Orders</h2>\n  <p>Screenshot or save your order confirmation. If a dispute ever arises, having the original listing details, price, and delivery promise makes resolution much faster. NekSell's order history page keeps this information for you automatically.</p>\n\n  <h2>Buyer Protection Has You Covered</h2>\n  <p>Every purchase on NekSell is covered by Buyer Protection. If your item doesn't arrive, arrives damaged, or is significantly different from the listing, you can open a dispute and receive a full refund. Shop with confidence.</p>	https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200&q=80	1	published	The Smart Buyer Guide to Safe Online Shopping — NekSell Blog	Learn how to shop safely online, find great deals, and shop with confidence on NekSell marketplace.	\N	2026-06-15 14:33:21.315291+00	2026-06-15 14:33:21.315291+00	2026-06-15 14:33:21.315291+00
3	affiliate-marketing-earn-commission	How Affiliate Marketing Can Earn You Passive Income on NekSell	You don't need your own products to make money on NekSell. Our affiliate programme lets you earn real commission just by sharing links — here's exactly how it works.	<p>What if you could earn money from a marketplace without stocking a single product? That is exactly what NekSell's affiliate programme makes possible — and thousands of content creators, bloggers, and social media personalities are already doing it.</p>\n\n  <h2>What Is Affiliate Marketing?</h2>\n  <p>Affiliate marketing is a performance-based model where you earn a commission for every sale you refer. You share a unique tracking link — when someone clicks it and makes a purchase, you get paid. No inventory, no customer service, no shipping headaches.</p>\n\n  <h2>How NekSell's Affiliate Programme Works</h2>\n  <p>Signing up is free. Once approved, you get access to your affiliate dashboard where you can:</p>\n  <ul>\n  <li>Generate unique referral links for any product or seller on the platform</li>\n  <li>Track clicks, conversions, and earnings in real time</li>\n  <li>View your commission history and pending payouts</li>\n  <li>Request withdrawals once your balance hits the minimum threshold</li>\n  </ul>\n\n  <h2>Who Can Become an Affiliate?</h2>\n  <p>Anyone with an audience — big or small. Whether you run a YouTube channel reviewing tech gadgets, a fashion blog, an Instagram account, or even a niche WhatsApp group, you can monetise your recommendations. Micro-influencers (1,000–10,000 followers) often achieve <em>higher</em> conversion rates than mega-accounts because their audiences trust them more.</p>\n\n  <h2>Choosing the Right Products to Promote</h2>\n  <p>The best affiliates promote products they genuinely use and believe in. Browse NekSell's catalogue, filter by category and top ratings, and pick products that align with your audience's interests. Electronics, home goods, fashion, and beauty products tend to perform particularly well.</p>\n\n  <h2>Creating Content That Converts</h2>\n  <p>A product mention buried in a caption rarely converts. What works is genuine storytelling: unboxing videos, honest reviews, before-and-after results, and comparisons. Show your audience <em>why</em> you are recommending something, not just that you are recommending it.</p>\n\n  <h2>Getting Paid</h2>\n  <p>Commissions are tracked in real time and paid out monthly. Your dashboard shows a full breakdown of clicks vs conversions — useful data that helps you understand what content is working and where to focus your energy.</p>\n\n  <h2>Tips From Top NekSell Affiliates</h2>\n  <ul>\n  <li><strong>Be consistent:</strong> One viral post is great, but a steady publishing cadence builds compounding income over time.</li>\n  <li><strong>Disclose your links:</strong> Transparency builds trust. Your audience will respect you more for being upfront.</li>\n  <li><strong>Track what works:</strong> Use the analytics in your dashboard to double down on your highest-converting content formats.</li>\n  </ul>\n\n  <p>Ready to start earning? <strong>Apply for the NekSell Affiliate Programme</strong> today and turn your recommendations into real income.</p>	https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&q=80	1	published	How Affiliate Marketing Can Earn You Passive Income on NekSell — NekSell Blog	Learn how NekSell's affiliate programme works and how you can earn passive income by sharing product links.	\N	2026-06-07 14:33:38.360721+00	2026-06-07 14:33:38.360721+00	2026-06-07 14:33:38.360721+00
4	top-10-tech-gadgets-2024	Top 10 Tech Gadgets You Need in 2024	From AI-powered cameras to foldable phones, here are the must-have gadgets of 2024.	<p>The tech world never slows down. Whether you're a gadget enthusiast or just looking to upgrade your daily tools, 2024 has brought some remarkable devices to the market.</p><h2>1. AI-Powered Cameras</h2><p>Modern cameras now come with built-in AI that can automatically identify scenes, adjust settings, and even suggest the best shot composition in real-time.</p><h2>2. Foldable Smartphones</h2><p>Foldable devices have matured significantly. With improved durability and crease-free displays, they offer a genuinely useful form factor for productivity and media consumption.</p><p>Stay tuned for our in-depth reviews of each product!</p>	\N	122	published	\N	\N	\N	2026-07-31 21:29:01.227803+00	2026-08-05 21:29:01.227803+00	2026-08-05 21:29:01.227803+00
6	fashion-trends-summer-2024	Fashion Trends Dominating Summer 2024	From bold colours to sustainable fabrics — what to wear this summer and where to find it.	<p>Summer 2024 fashion is all about self-expression, sustainability, and versatility. Here's what the runways and street styles are telling us.</p><h2>Vibrant Colour Palettes</h2><p>Electric blues, coral oranges, and lime greens are taking centre stage. Don't be afraid to mix bold colours for a confident statement look.</p><h2>Sustainable Fabrics</h2><p>Buyers are increasingly conscious of where their clothes come from. Linen, organic cotton, and recycled materials are no longer niche — they're mainstream.</p>	\N	122	published	\N	\N	\N	2026-08-03 21:29:01.227803+00	2026-08-05 21:29:01.227803+00	2026-08-05 21:29:01.227803+00
7	skincare-routine-beginners	Building the Perfect Skincare Routine for Beginners	Simple, effective steps to achieve healthy, glowing skin without spending a fortune.	<p>Good skin doesn't have to be complicated. With just a few essential products and consistent habits, anyone can achieve a healthy, radiant complexion.</p><h2>Morning Routine</h2><p><strong>Step 1:</strong> Gentle cleanser to remove overnight oils.<br><strong>Step 2:</strong> Vitamin C serum for brightening and protection.<br><strong>Step 3:</strong> Moisturiser to lock in hydration.<br><strong>Step 4:</strong> SPF 50 sunscreen — the most important step!</p><h2>Evening Routine</h2><p>Double cleanse, apply a retinol or peptide serum, and finish with a rich night cream. Consistency is key — results take 4-6 weeks.</p>	\N	122	published	\N	\N	\N	2026-08-04 21:29:01.227803+00	2026-08-05 21:29:01.227803+00	2026-08-05 21:29:01.227803+00
8	healthy-home-gym-setup	How to Build a Home Gym on Any Budget	Create an effective workout space at home — from a $100 budget to a full setup.	<p>You don't need a fancy gym membership to get fit. A well-planned home gym can be just as effective — and far more convenient.</p><h2>Budget Setup ($100-$300)</h2><p>Start with resistance bands, a pair of adjustable dumbbells, and a quality yoga mat. These three items alone can support hundreds of different exercises.</p><h2>Intermediate Setup ($500-$1,000)</h2><p>Add a pull-up bar, a kettlebell set, and a jump rope. Consider a stability ball for core work.</p><h2>Full Setup ($1,500+)</h2><p>A power rack, barbell set, and cardio machine round out a complete home gym that rivals any commercial facility.</p>	\N	122	published	\N	\N	\N	2026-07-29 21:29:01.227803+00	2026-08-05 21:29:01.227803+00	2026-08-05 21:29:01.227803+00
\.


--
-- Data for Name: brands; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.brands (id, name, slug, description, logo_url, website, is_active, created_at) FROM stdin;
\.


--
-- Data for Name: carts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.carts (id, user_id, items, updated_at) FROM stdin;
1	1	[]	2026-06-27 12:48:40.377058+00
2	3	[]	2026-07-02 18:38:48.544241+00
3	4	[]	2026-07-02 18:51:08.774284+00
8	2	[]	2026-07-20 13:19:53.816403+00
9	162	[]	2026-08-26 13:43:35.6683+00
10	166	[]	2026-08-31 12:04:19.511402+00
11	167	[]	2026-08-31 12:14:09.308443+00
12	168	[]	2026-08-31 12:17:00.078693+00
13	171	[]	2026-08-31 12:30:37.336041+00
\.


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.categories (id, name, slug, description, image_url, parent_id, created_at) FROM stdin;
1	Electronics	electronics	Electronic devices and gadgets	\N	\N	2026-06-27 12:39:08.360792+00
2	Fashion	fashion	Clothing, shoes, and accessories	\N	\N	2026-06-27 12:39:08.360792+00
3	Home & Garden	home-garden	Home decor and garden supplies	\N	\N	2026-06-27 12:39:08.360792+00
4	Sports & Outdoors	sports-outdoors	Sports equipment and outdoor gear	\N	\N	2026-06-27 12:39:08.360792+00
5	Beauty & Health	beauty-health	Beauty products and health items	\N	\N	2026-06-27 12:39:08.360792+00
6	Toys & Games	toys-games	Toys, games, and hobbies	\N	\N	2026-06-27 12:39:08.360792+00
7	Food & Grocery	food-grocery	Food, beverages, and grocery	\N	\N	2026-06-27 12:39:08.360792+00
8	Books	books	Books, e-books, and educational material	\N	\N	2026-06-27 12:39:08.360792+00
9	Mobile Phones	mobile-phones	Smartphones and accessories	\N	\N	2026-06-27 12:39:08.360792+00
10	Computers	computers	Laptops, desktops, and accessories	\N	\N	2026-06-27 12:39:08.360792+00
11	Cameras	cameras	Digital cameras and photography	\N	\N	2026-06-27 12:39:08.360792+00
12	Automotive	automotive	Car parts and accessories	\N	\N	2026-06-27 12:39:08.360792+00
13	Jewelry	jewelry	Jewelry and watches	\N	\N	2026-06-27 12:39:08.360792+00
14	Office Supplies	office-supplies	Office and stationery supplies	\N	\N	2026-06-27 12:39:08.360792+00
18	Sports	sports	Sports equipment and activewear	\N	\N	2026-08-05 21:30:15.903974+00
19	Beauty	beauty	Skincare, makeup and fragrances	\N	\N	2026-08-05 21:30:15.903974+00
21	Smartphones	smartphones	Latest mobile phones	\N	1	2026-08-05 21:30:15.910003+00
22	Laptops	laptops	Notebooks and ultrabooks	\N	1	2026-08-05 21:30:15.912498+00
23	Men's Clothing	mens-clothing	T-shirts, jeans, suits	\N	2	2026-08-05 21:30:15.918297+00
24	Women's Clothing	womens-clothing	Dresses, tops and skirts	\N	2	2026-08-05 21:30:15.921598+00
25	Kitchen	kitchen	Cookware, appliances and utensils	\N	3	2026-08-05 21:30:15.924075+00
26	Fitness	fitness	Gym equipment and workout gear	\N	18	2026-08-05 21:30:15.926698+00
\.


--
-- Data for Name: cms_pages; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.cms_pages (id, slug, title, content, meta_title, meta_url, meta_description, location, is_published, sort_order, created_at, updated_at) FROM stdin;
1	privacy-policy	Privacy Policy	<h2>Introduction</h2><p>Welcome to NekSell. We are committed to protecting your personal information and your right to privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our marketplace platform.</p><h2>Information We Collect</h2><p>We collect information that you provide directly to us, including:</p><ul><li><strong>Account Information:</strong> Name, email address, password, and profile details when you register.</li><li><strong>Transaction Data:</strong> Purchase history, payment information, and order details.</li><li><strong>Communications:</strong> Messages you send to sellers, reviews, and support requests.</li><li><strong>Usage Data:</strong> Pages visited, search queries, clicks, and time spent on the platform.</li><li><strong>Device Information:</strong> IP address, browser type, operating system, and device identifiers.</li></ul><h2>How We Use Your Information</h2><p>We use the information we collect to:</p><ul><li>Process transactions and send related information including confirmations, invoices, and receipts.</li><li>Manage your account and provide customer support.</li><li>Send promotional communications with your consent.</li><li>Detect, investigate, and prevent fraudulent transactions and abuse.</li><li>Improve our platform, products, and services.</li><li>Comply with legal obligations.</li></ul><h2>Sharing Your Information</h2><p>We do not sell your personal data. We may share your information with:</p><ul><li><strong>Sellers:</strong> Order details necessary to fulfill your purchase.</li><li><strong>Service Providers:</strong> Third-party vendors who assist with payment processing, analytics, and email delivery.</li><li><strong>Legal Requirements:</strong> When required by law or to protect rights and safety.</li></ul><h2>Data Security</h2><p>We implement industry-standard security measures including SSL encryption, secure password hashing, and regular security audits. However, no method of transmission over the Internet is 100% secure.</p><h2>Your Rights</h2><p>You have the right to access, update, or delete your personal information at any time through your account settings. You may also opt out of marketing communications by clicking unsubscribe in any email.</p><h2>Cookies</h2><p>We use cookies and similar tracking technologies to enhance your experience. You can control cookie settings through your browser preferences.</p><h2>Contact Us</h2><p>If you have questions about this Privacy Policy, please contact us at <strong>privacy@neksell.com</strong> or through our support portal.</p>	Privacy Policy — NekSell	\N	Learn how NekSell collects, uses, and protects your personal information.	footer	t	1	2026-06-27 14:26:13.489868+00	2026-06-27 14:26:13.489868+00
2	terms-of-service	Terms of Service	<h2>Acceptance of Terms</h2><p>By accessing or using the NekSell marketplace platform, you agree to be bound by these Terms of Service. If you do not agree to these Terms, please do not use the Platform.</p><h2>Eligibility</h2><p>You must be at least 18 years old to use NekSell. By using the Platform, you represent that you meet this requirement and have the legal capacity to enter into binding agreements.</p><h2>Account Registration</h2><p>To access certain features, you must register for an account. You agree to:</p><ul><li>Provide accurate, current, and complete information.</li><li>Maintain the security of your password and account.</li><li>Promptly update your account information if it changes.</li><li>Accept responsibility for all activity that occurs under your account.</li></ul><h2>Buyer Terms</h2><p>As a buyer on NekSell, you agree to:</p><ul><li>Pay for all purchases in full at the time of order.</li><li>Provide accurate shipping and payment information.</li><li>Not misuse the dispute or refund process.</li><li>Respect sellers and their intellectual property.</li></ul><h2>Seller Terms</h2><p>As a seller on NekSell, you agree to:</p><ul><li>List only products you have the legal right to sell.</li><li>Provide accurate product descriptions, images, and pricing.</li><li>Fulfill orders promptly and as described.</li><li>Comply with all applicable laws and regulations.</li><li>Not engage in deceptive pricing or misleading practices.</li></ul><h2>Prohibited Activities</h2><p>You may not use the Platform to:</p><ul><li>Sell counterfeit, illegal, or prohibited items.</li><li>Engage in fraud, deception, or manipulation.</li><li>Violate any applicable laws or regulations.</li><li>Interfere with the Platform functionality or security.</li><li>Harass, threaten, or harm other users.</li></ul><h2>Fees and Payments</h2><p>NekSell charges transaction fees on sales made through the Platform. Current fee structures are available in the seller dashboard. All fees are subject to change with reasonable notice.</p><h2>Intellectual Property</h2><p>The NekSell name, logo, and all related materials are trademarks of NekSell, Inc. You may not use our intellectual property without prior written consent.</p><h2>Disclaimer of Warranties</h2><p>The Platform is provided as-is without warranties of any kind. NekSell does not guarantee the accuracy of listings, the quality of products, or the reliability of sellers.</p><h2>Limitation of Liability</h2><p>To the maximum extent permitted by law, NekSell shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the Platform.</p><h2>Governing Law</h2><p>These Terms are governed by the laws of the State of Delaware, United States, without regard to conflict of law principles.</p><h2>Contact</h2><p>For questions about these Terms, contact us at <strong>legal@neksell.com</strong>.</p>	Terms of Service — NekSell	\N	Read the terms and conditions governing your use of the NekSell marketplace.	footer	t	2	2026-06-27 14:26:25.826584+00	2026-06-27 14:26:25.826584+00
5	careers	Careers	<h2>Why Work at NekSell?</h2><p>At NekSell, we're building the future of global commerce. We're a team of curious, driven people who care deeply about the impact of our work on millions of buyers and sellers around the world.</p><h2>Our Culture</h2><ul><li><strong>Remote-first</strong> — Work from anywhere in the world</li><li><strong>Ownership</strong> — Every team member has real responsibility and impact</li><li><strong>Growth</strong> — We invest heavily in learning, mentorship, and career development</li><li><strong>Diversity</strong> — We hire from 30+ countries and embrace every background</li></ul><h2>Benefits</h2><ul><li>Competitive salary + equity</li><li>Flexible working hours</li><li>Unlimited PTO</li><li>Health, dental &amp; vision insurance</li><li>Annual learning budget ($2,000/year)</li><li>Home office setup allowance</li><li>Annual team retreat</li></ul><h2>Open Positions</h2><p>We're currently hiring across Engineering, Product, Design, Marketing, and Operations. Browse our open roles below and apply directly — no recruiters, just a conversation with our team.</p><h2>Don't See a Match?</h2><p>We're always looking for exceptional people. Send your CV to <strong>careers@neksell.com</strong> with a note about what you'd love to work on. We read every application.</p>	Careers at NekSell — Join Our Team	/careers	Explore open positions at NekSell and join a team building the future of global commerce.	footer	t	3	2026-07-02 12:09:33.567822+00	2026-07-02 12:09:33.567822+00
3	about-us	About Us	<h2>Our Story TESTMARKER123</h2><p>NekSell was born from a simple idea: buying and selling online should be fast, safe, and fair — for boutique sellers, global brands, and everyday shoppers alike.</p><p>We started in 2026 with a team of four people and a shared frustration: existing marketplaces charged too much, protected too little, and moved too slowly.</p><p>Today, NekSell powers hundreds of thousands of transactions every month across 47 countries. Our platform gives sellers powerful tools — analytics, affiliate programs, and ad placements — while giving buyers the transparency and security they deserve.</p><h2>Our Mission</h2><p>We exist to empower commerce at every scale. Whether you're a solo artisan selling handmade goods or a brand scaling to new markets, NekSell is built for you.</p><h2>Our Values</h2><ul><li><strong>Trust &amp; Safety</strong> — Every seller is verified. Every transaction is protected.</li><li><strong>Speed &amp; Simplicity</strong> — From discovery to doorstep in days, not weeks.</li><li><strong>Community First</strong> — We believe in empowering local entrepreneurs alongside global brands.</li><li><strong>Global Reach</strong> — We connect buyers and sellers across 47 countries with multi-currency support.</li></ul>	About NekSell — Our Story, Mission & Values	/about	Learn about NekSell — who we are, our mission, and the values that guide everything we do.	footer	t	1	2026-07-02 12:09:33.567822+00	2026-07-02 14:45:22.210699+00
4	contact-us	Contact Us	<h2>Get in Touch</h2><p>Have a question, a partnership idea, or need support? Drop us a message and our team will get back to you promptly.</p><h2>Contact Information</h2><ul><li><p><strong>Email:</strong> support@neksell.com (we reply within 24 hours)</p></li><li><p><strong>Phone:</strong> 00971 504674053 — Mon–Fri, 9 AM – 6 PM AEST</p></li><li><p><strong>Address:</strong> CWEP6772<br>Compass Building, Al Shohada Road, Al Hamra Industrial Zone-FZ, Ras Al Khaimah,<br>United Arab Emirates</p></li></ul><h2>For Sellers</h2><p>If you're a seller with questions about your account, products, or payouts, please use the <strong>Support</strong> section in your Seller Dashboard for the fastest response.</p><h2>Press &amp; Partnerships</h2><p>For media inquiries, partnership proposals, or investor relations, email us at <strong>info@neksell.com</strong>. We aim to respond within 48 hours.</p>	Contact NekSell — Get in Touch	/contact	Get in touch with the NekSell team. We reply within 24 hours.	footer	t	2	2026-07-02 12:09:33.567822+00	2026-09-11 02:47:46.97+00
\.


--
-- Data for Name: countries; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.countries (id, code, name, currency, currency_symbol, language, language_code, tax_rate, shipping_base_rate, commission_rate, is_enabled, flag_emoji) FROM stdin;
3	EG	Egypt	EGP	E£	Arabic	ar	14	4	5	t	🇪🇬
4	JO	Jordan	JOD	JD	Arabic	ar	16	4	5	t	🇯🇴
6	ID	Indonesia	IDR	Rp	Bahasa Indonesia	id	11	3	5	t	🇮🇩
7	CN	China	CNY	¥	Chinese	zh	13	2	5	t	🇨🇳
10	DE	Germany	EUR	€	English	en	19	5	5	f	🇩🇪
13	IN	India	INR	₹	English	en	18	3	5	f	🇮🇳
14	MY	Malaysia	MYR	RM	English	en	6	3	5	f	🇲🇾
12	NG	Nigeria	NGN	₦	English	en	7.5	4	5	f	🇳🇬
11	TR	Turkey	TRY	₺	English	en	20	4	5	f	🇹🇷
9	GB	United Kingdom	GBP	£	English	en	20	6	5	f	🇬🇧
2	PK	Pakistan	PKR	₨	Urdu	ur	17	3	5	f	🇵🇰
8	SA	Saudi Arabia	SAR	﷼	Arabic	ar	15	5	5	f	🇸🇦
47	PH	Philippines	PHP	₱	Filipino	fil	12	4	5	f	🇵🇭
49	PL	Poland	PLN	zł	Polish	pl	23	5	5	f	🇵🇱
5	AE	United Arab Emirates	AED	د.إ	Arabic	ar	5	5	5	t	🇦🇪
16	AR	Argentina	ARS	$	Spanish	es	21	7	5	f	🇦🇷
53	RU	Russia	RUB	₽	Russian	ru	20	6	5	f	🇷🇺
57	SY	Syria	SYP	£S	Arabic	ar	0	5	5	f	🇸🇾
66	YE	Yemen	YER	﷼	Arabic	ar	0	5	5	f	🇾🇪
62	TZ	Tanzania	TZS	TSh	Swahili	sw	18	4	5	f	🇹🇿
59	TN	Tunisia	TND	د.ت	Arabic	ar	19	4	5	f	🇹🇳
63	UA	Ukraine	UAH	₴	Ukrainian	uk	20	5	5	f	🇺🇦
65	VN	Vietnam	VND	₫	Vietnamese	vi	10	3	5	f	🇻🇳
19	BR	Brazil	BRL	R$	Portuguese	pt	17	6	5	f	🇧🇷
1	US	United States	USD	$	English	en	0	5	5	t	🇺🇸
58	TH	Thailand	THB	฿	Thai	th	7	4	5	f	🇹🇭
61	TW	Taiwan	TWD	NT$	Chinese	zh	5	4	5	f	🇹🇼
21	CH	Switzerland	CHF	Fr	German	de	7.7	9	5	f	🇨🇭
25	ES	Spain	EUR	€	Spanish	es	21	6	5	f	🇪🇸
67	ZA	South Africa	ZAR	R	English	en	15	5	5	f	🇿🇦
36	KR	South Korea	KRW	₩	Korean	ko	10	5	5	f	🇰🇷
55	SE	Sweden	SEK	kr	Swedish	sv	25	7	5	f	🇸🇪
56	SG	Singapore	SGD	S$	English	en	9	5	5	f	🇸🇬
52	RO	Romania	RON	lei	Romanian	ro	19	5	5	f	🇷🇴
50	PT	Portugal	EUR	€	Portuguese	pt	23	6	5	f	🇵🇹
51	QA	Qatar	QAR	ر.ق	Arabic	ar	0	6	5	f	🇶🇦
18	BD	Bangladesh	BDT	৳	Bengali	bn	15	3	5	f	🇧🇩
20	CA	Canada	CAD	C$	English	en	5	7	5	f	🇨🇦
26	FR	France	EUR	€	French	fr	20	6	5	f	🇫🇷
28	GH	Ghana	GHS	₵	English	en	12.5	4	5	f	🇬🇭
32	IT	Italy	EUR	€	Italian	it	22	6	5	f	🇮🇹
31	IQ	Iraq	IQD	ع.د	Arabic	ar	0	5	5	f	🇮🇶
34	JP	Japan	JPY	¥	Japanese	ja	10	8	5	f	🇯🇵
35	KE	Kenya	KES	KSh	English	en	16	4	5	f	🇰🇪
37	KW	Kuwait	KWD	د.ك	Arabic	ar	0	6	5	f	🇰🇼
41	MX	Mexico	MXN	Mex$	Spanish	es	16	6	5	f	🇲🇽
39	LY	Libya	LYD	ل.د	Arabic	ar	0	5	5	f	🇱🇾
38	LB	Lebanon	LBP	ل.ل	Arabic	ar	11	5	5	t	🇱🇧
44	NL	Netherlands	EUR	€	Dutch	nl	21	6	5	f	🇳🇱
40	MA	Morocco	MAD	د.م.	Arabic	ar	20	4	5	f	🇲🇦
45	NZ	New Zealand	NZD	NZ$	English	en	15	8	5	f	🇳🇿
46	OM	Oman	OMR	ر.ع.	Arabic	ar	5	6	5	f	🇴🇲
17	AU	Australia	AUD	A$	English	en	10	8	5	f	🇦🇺
\.


--
-- Data for Name: coupons; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.coupons (id, code, description, discount_type, discount_value, min_order_amount, max_discount, is_active, expires_at, seller_id, usage_count, max_uses, created_at) FROM stdin;
1	WELCOME10	\N	percentage	10	0	20	t	2027-08-05 21:30:47.835883+00	\N	0	1000	2026-08-05 21:30:47.835883+00
2	SAVE25	\N	percentage	25	100	50	t	2027-02-05 21:30:47.835883+00	\N	0	500	2026-08-05 21:30:47.835883+00
3	FLAT15OFF	\N	fixed	15	50	\N	t	2026-11-05 21:30:47.835883+00	\N	0	200	2026-08-05 21:30:47.835883+00
4	377UDGGQ	\N	percentage	10	500	\N	t	2026-08-31 00:00:00+00	48	0	5000	2026-08-26 09:09:19.232102+00
\.


--
-- Data for Name: exchange_rates; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.exchange_rates (currency_code, units_per_usd, updated_at) FROM stdin;
USD	1.000000	2026-07-01 08:54:36.308515+00
EUR	0.920000	2026-07-01 08:54:36.308515+00
GBP	0.790000	2026-07-01 08:54:36.308515+00
EGP	48.500000	2026-07-01 08:54:36.308515+00
SAR	3.750000	2026-07-01 08:54:36.308515+00
AED	3.670000	2026-07-01 08:54:36.308515+00
CAD	1.360000	2026-07-01 08:54:36.308515+00
AUD	1.530000	2026-07-01 08:54:36.308515+00
JPY	149.500000	2026-07-01 08:54:36.308515+00
CNY	7.240000	2026-07-01 08:54:36.308515+00
INR	83.500000	2026-07-01 08:54:36.308515+00
BRL	4.970000	2026-07-01 08:54:36.308515+00
MXN	17.200000	2026-07-01 08:54:36.308515+00
TRY	32.500000	2026-07-01 08:54:36.308515+00
PKR	278.500000	2026-07-01 08:54:36.308515+00
NGN	1580.000000	2026-07-01 08:54:36.308515+00
KWD	0.310000	2026-07-01 08:54:36.308515+00
QAR	3.640000	2026-07-01 08:54:36.308515+00
OMR	0.380000	2026-07-01 08:54:36.308515+00
BHD	0.380000	2026-07-01 08:54:36.308515+00
JOD	0.710000	2026-07-01 08:54:36.308515+00
MAD	10.000000	2026-07-01 08:54:36.308515+00
TND	3.120000	2026-07-01 08:54:36.308515+00
ZAR	18.700000	2026-07-01 08:54:36.308515+00
SGD	1.340000	2026-07-01 08:54:36.308515+00
HKD	7.820000	2026-07-01 08:54:36.308515+00
KRW	1330.000000	2026-07-01 08:54:36.308515+00
IDR	15700.000000	2026-07-01 08:54:36.308515+00
THB	35.500000	2026-07-01 08:54:36.308515+00
MYR	4.720000	2026-07-01 08:54:36.308515+00
PHP	56.500000	2026-07-01 08:54:36.308515+00
\.


--
-- Data for Name: membership_plans; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.membership_plans (id, name, slug, description, price, currency, "interval", features, is_active, trial_days, max_products, commission_rate, badge, stripe_price_id, sort_order, created_at, updated_at) FROM stdin;
1	Starter	starter	Perfect for new sellers just getting started	0	USD	monthly	["Up to 10 products","Basic analytics","Standard support","5% commission rate"]	t	0	10	5	\N	\N	1	2026-06-29 10:18:24.203294+00	2026-06-29 10:18:24.203294+00
2	Basic	basic	Grow your store with more listings	19.99	USD	monthly	["Up to 50 products","Advanced analytics","Priority support","4% commission rate","Promotional tools"]	t	7	50	4	\N	\N	2	2026-06-29 10:18:24.203294+00	2026-06-29 10:18:24.203294+00
3	Professional	professional	For serious sellers ready to scale	49.99	USD	monthly	["Up to 200 products","Full analytics suite","Dedicated support","3% commission rate","Featured placement","Bulk upload"]	t	14	200	3	Most Popular	\N	3	2026-06-29 10:18:24.203294+00	2026-06-29 10:18:24.203294+00
4	Business	business	High-volume sellers with advanced needs	99.99	USD	monthly	["Up to 1000 products","Real-time analytics","24/7 support","2% commission rate","Homepage feature","API access"]	t	14	1000	2	\N	\N	4	2026-06-29 10:18:24.203294+00	2026-06-29 10:18:24.203294+00
5	Enterprise	enterprise	Unlimited power for enterprise	199.99	USD	monthly	["Unlimited products","Custom analytics","Dedicated account manager","1% commission rate","Premium placement","White-label options"]	t	30	\N	1	Best Value	\N	5	2026-06-29 10:18:24.203294+00	2026-06-29 10:18:24.203294+00
6	Free	free	Get started with basic selling features.	0	USD	monthly	["Up to 10 products","Standard commission","Email support"]	t	0	10	15	Free	\N	1	2026-08-05 21:29:01.19579+00	2026-08-05 21:29:01.19579+00
7	Pro	pro	Scale your business with advanced tools.	29	USD	monthly	["Up to 100 products","Reduced commission","Priority support","Analytics dashboard","Featured listings"]	t	14	100	8	Pro	\N	2	2026-08-05 21:29:01.19579+00	2026-08-05 21:29:01.19579+00
\.


--
-- Data for Name: newsletter_subscribers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.newsletter_subscribers (id, email, active, subscribed_at, unsubscribed_at) FROM stdin;
2	safdarabbas@gmail.com	t	2026-07-20 19:53:44.364644+00	\N
3	newuser999@test.com	t	2026-07-21 00:04:30.670133+00	\N
4	testsubscriber@example.com	t	2026-07-21 00:05:29.229931+00	\N
5	anothertest@example.com	t	2026-07-21 00:08:15.835756+00	\N
1	test@example.com	t	2026-07-20 19:52:13.975267+00	\N
6	pakiboy@gmail.com	t	2026-07-29 14:49:38.126126+00	\N
7	john.subscriber@gmail.com	t	2026-06-06 21:29:30.02597+00	\N
8	emily.news@yahoo.com	t	2026-06-21 21:29:30.02597+00	\N
9	mike.deals@hotmail.com	t	2026-07-06 21:29:30.02597+00	\N
10	sarah.updates@outlook.com	t	2026-07-21 21:29:30.02597+00	\N
11	david.promos@icloud.com	t	2026-07-31 21:29:30.02597+00	\N
27	agribusiness.hub@gmail.com	t	2026-08-20 09:49:32.825751+00	\N
28	aadielahabader@yahoo.com	t	2026-09-13 08:25:57.306994+00	\N
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.orders (id, order_number, user_id, seller_id, status, items, subtotal, discount, shipping, tax, total, currency, shipping_address, tracking_number, coupon_code, payment_method, payment_id, payment_status, notes, shipping_method_id, shipping_method_name, shipping_carrier, affiliate_code, affiliate_link_id, created_at, updated_at) FROM stdin;
1	ORD-1782571376669	1	\N	pending	[{"name": "Velvet Accent Chair Grey", "price": 349.99, "total": 1399.96, "quantity": 4, "product_id": 51}]	1399.96	0	0	0	1399.96	USD	{"zip": "46000", "city": "Rawalpindi", "line1": "Office no 2, 2nd Floor, Hong Kong Plaza, 5th Road, Commercial Market", "state": "Punjab", "country": "US", "full_name": "Safdar Abbas"}	\N	\N	card	pi_3TmxyRGkhf2DgYd40hJh3JQD	pending	\N	\N	\N	\N	\N	\N	2026-06-27 14:42:56.670984+00	2026-06-27 14:42:56.670984+00
2	ORD-1782586236000	1	\N	pending	[{"name": "Apple MacBook Pro 14\\"", "price": 1799.99, "total": 7199.96, "quantity": 4, "product_id": 2}]	7199.96	0	0	0	7199.96	USD	{"zip": "46000", "city": "Rawalpindi", "line1": "Office no 2, 2nd Floor, Hong Kong Plaza, 5th Road, Commercial Market", "state": "Punjab", "country": "US", "full_name": "Safdar Abbas"}	\N	\N	card	pi_3Tn1JJGkhf2DgYd4031irdZF	pending	\N	\N	\N	\N	\N	\N	2026-06-27 18:50:36.001412+00	2026-06-27 18:50:36.001412+00
3	ORD-1783017837149	3	\N	pending	[{"name": "Samsung Galaxy S24 Ultra", "price": 899.99, "total": 899.99, "quantity": 1, "product_id": 1}]	899.99	0	0	0	899.99	USD	{"zip": "90001", "city": "Testville", "line1": "123 Test St", "state": "CA", "country": "US", "full_name": "Test Buyer"}	\N	\N	card	\N	pending	\N	\N	\N	\N	LINK-SAMSUNG-001	1	2026-07-02 18:43:57.15105+00	2026-07-02 18:43:57.15105+00
4	ORD-1783017878787	3	\N	delivered	[{"name": "Samsung Galaxy S24 Ultra", "price": 899.99, "total": 899.99, "quantity": 1, "product_id": 1}]	899.99	0	0	0	899.99	USD	{"zip": "90001", "city": "Testville", "line1": "123 Test St", "state": "CA", "country": "US", "full_name": "Test Buyer"}	\N	\N	bank_transfer	\N	pending	\N	\N	\N	\N	LINK-SAMSUNG-001	1	2026-07-02 18:44:38.788791+00	2026-07-02 18:44:38.788791+00
5	ORD-1783018225033	3	\N	pending	[{"name": "Samsung Galaxy S24 Ultra", "price": 899.99, "total": 2699.9700000000003, "quantity": 3, "product_id": 1}]	2699.97	0	0	0	2699.97	USD	{"zip": "90001", "city": "Testville", "line1": "123 Test St", "state": "CA", "country": "US", "full_name": "Test Buyer"}	\N	\N	bank_transfer	\N	pending	\N	\N	\N	\N	LINK-SAMSUNG-001	1	2026-07-02 18:50:25.034453+00	2026-07-02 18:50:25.034453+00
8	ORD-001	125	46	delivered	[{"qty": 1, "name": "iPhone 15 Pro Max 256GB", "price": 1199.00, "product_id": 1}]	1199	0	4.99	0	1203.99	USD	{"zip": "10001", "city": "New York", "name": "John Smith", "state": "NY", "address": "123 Main St", "country": "US"}	\N	\N	card	\N	paid	\N	\N	\N	\N	\N	\N	2026-07-06 21:30:47.848835+00	2026-08-05 21:30:47.848835+00
9	ORD-002	126	46	shipped	[{"qty": 1, "name": "MacBook Pro 14 M3", "price": 1999.00, "product_id": 4}]	1999	0	0	0	1999	USD	{"zip": "10001", "city": "New York", "name": "John Smith", "state": "NY", "address": "123 Main St", "country": "US"}	\N	\N	card	\N	paid	\N	\N	\N	\N	\N	\N	2026-07-26 21:30:47.848835+00	2026-08-05 21:30:47.848835+00
10	ORD-003	127	47	delivered	[{"qty": 2, "name": "Floral Wrap Midi Dress", "price": 79.99, "product_id": 11}]	159.98	0	4.99	0	164.97	USD	{"zip": "10001", "city": "New York", "name": "John Smith", "state": "NY", "address": "123 Main St", "country": "US"}	\N	\N	card	\N	paid	\N	\N	\N	\N	\N	\N	2026-07-16 21:30:47.848835+00	2026-08-05 21:30:47.848835+00
11	ORD-004	128	47	processing	[{"qty": 1, "name": "Vitamin C Serum", "price": 34.99, "product_id": 14}]	34.99	0	1.99	0	36.98	USD	{"zip": "10001", "city": "New York", "name": "John Smith", "state": "NY", "address": "123 Main St", "country": "US"}	\N	\N	card	\N	paid	\N	\N	\N	\N	\N	\N	2026-08-03 21:30:47.848835+00	2026-08-05 21:30:47.848835+00
12	ORD-005	129	46	processing	[{"qty": 1, "name": "Sony WH-1000XM5", "price": 349.00, "product_id": 6}]	349	0	4.99	0	353.99	USD	{"zip": "10001", "city": "New York", "name": "John Smith", "state": "NY", "address": "123 Main St", "country": "US"}	\N	\N	card	\N	pending	\N	\N	\N	\N	\N	\N	2026-08-04 21:30:47.848835+00	2026-08-05 21:30:47.848835+00
\.


--
-- Data for Name: product_variants; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.product_variants (id, product_id, attribute_name, attribute_value, sku, price_modifier, stock, image_url, sort_order, created_at) FROM stdin;
5	1	Storage	256GB	\N	0	40	\N	4	2026-06-27 13:10:59.881541+00
6	1	Storage	512GB	\N	100	30	\N	5	2026-06-27 13:11:04.830907+00
7	1	Storage	1TB	\N	200	15	\N	6	2026-06-27 13:11:09.766945+00
12	4	Size	US 7	\N	0	10	\N	4	2026-06-27 13:11:39.49932+00
13	4	Size	US 8	\N	0	15	\N	5	2026-06-27 13:11:44.607479+00
14	4	Size	US 9	\N	0	20	\N	6	2026-06-27 13:11:49.189482+00
15	4	Size	US 10	\N	0	18	\N	7	2026-06-27 13:11:54.192347+00
16	4	Size	US 11	\N	0	12	\N	8	2026-06-27 13:11:58.935139+00
17	4	Size	US 12	\N	5	8	\N	9	2026-06-27 13:12:03.955321+00
22	9	Size	28x30	\N	0	12	\N	4	2026-06-27 13:12:32.769116+00
23	9	Size	30x32	\N	0	18	\N	5	2026-06-27 13:12:37.380315+00
24	9	Size	32x34	\N	0	20	\N	6	2026-06-27 13:12:42.323632+00
25	9	Size	34x36	\N	0	15	\N	7	2026-06-27 13:12:46.743241+00
26	9	Size	36x34	\N	0	10	\N	8	2026-06-27 13:13:06.879153+00
32	14	Size	XS	\N	-5	8	\N	5	2026-06-27 13:13:44.374424+00
33	14	Size	S	\N	0	15	\N	6	2026-06-27 13:13:49.24485+00
34	14	Size	M	\N	0	20	\N	7	2026-06-27 13:13:53.947381+00
35	14	Size	L	\N	0	18	\N	8	2026-06-27 13:13:58.943995+00
36	14	Size	XL	\N	5	12	\N	9	2026-06-27 13:14:03.494281+00
37	14	Size	XXL	\N	10	6	\N	10	2026-06-27 13:14:08.492567+00
42	25	Size	S	\N	0	10	\N	4	2026-06-27 13:14:37.553787+00
43	25	Size	M	\N	0	15	\N	5	2026-06-27 13:14:42.175857+00
44	25	Size	L	\N	0	12	\N	6	2026-06-27 13:14:47.192833+00
45	25	Size	XL	\N	5	8	\N	7	2026-06-27 13:14:51.834886+00
46	25	Size	XXL	\N	10	4	\N	8	2026-06-27 13:14:56.872473+00
50	17	Size	30ml	\N	0	50	\N	0	2026-06-27 13:15:25.958752+00
51	17	Size	50ml	\N	15	35	\N	1	2026-06-27 13:15:30.516925+00
52	17	Size	100ml	\N	30	20	\N	2	2026-06-27 13:15:35.301739+00
55	2	RAM	18GB	\N	0	25	\N	2	2026-06-27 13:15:55.338922+00
56	2	RAM	36GB	\N	400	10	\N	3	2026-06-27 13:16:00.354818+00
57	2	Storage	512GB SSD	\N	0	20	\N	4	2026-06-27 13:16:05.025457+00
58	2	Storage	1TB SSD	\N	200	12	\N	5	2026-06-27 13:16:10.004084+00
59	2	Storage	2TB SSD	\N	400	5	\N	6	2026-06-27 13:16:14.615877+00
1	1	Color	Titanium Black	\N	0	30	https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=600&q=80	0	2026-06-27 13:10:39.506444+00
2	1	Color	Titanium Gray	\N	0	25	https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=600&q=80	1	2026-06-27 13:10:45.006975+00
3	1	Color	Titanium Violet	\N	20	15	https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80	2	2026-06-27 13:10:49.809086+00
4	1	Color	Titanium Yellow	\N	20	10	https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=600&q=80	3	2026-06-27 13:10:54.923733+00
8	4	Color	Black/White	\N	0	20	https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80	0	2026-06-27 13:11:19.66798+00
9	4	Color	Blue/White	\N	0	18	https://images.unsplash.com/photo-1600269452121-4f2416e55c28?auto=format&fit=crop&w=600&q=80	1	2026-06-27 13:11:24.61009+00
10	4	Color	Red/Black	\N	5	12	https://images.unsplash.com/photo-1584735175315-9d5df23be7be?auto=format&fit=crop&w=600&q=80	2	2026-06-27 13:11:29.299898+00
11	4	Color	Triple White	\N	10	8	https://images.unsplash.com/photo-1556906781-9a412961a28c?auto=format&fit=crop&w=600&q=80	3	2026-06-27 13:11:34.754982+00
18	9	Color	Classic Blue	\N	0	25	https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=80	0	2026-06-27 13:12:13.645021+00
19	9	Color	Black	\N	0	20	https://images.unsplash.com/photo-1591195853828-11db59a44f43?auto=format&fit=crop&w=600&q=80	1	2026-06-27 13:12:18.333807+00
20	9	Color	Grey	\N	0	15	https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=600&q=80	2	2026-06-27 13:12:23.37014+00
21	9	Color	Dark Wash	\N	5	10	https://images.unsplash.com/photo-1565084888279-aca607ecce0c?auto=format&fit=crop&w=600&q=80	3	2026-06-27 13:12:28.020992+00
27	14	Color	Black	\N	0	20	https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=600&q=80	0	2026-06-27 13:13:17.019299+00
28	14	Color	Navy Blue	\N	0	15	https://images.unsplash.com/photo-1608063615781-e2ef8c73d114?auto=format&fit=crop&w=600&q=80	1	2026-06-27 13:13:21.853535+00
29	14	Color	Red	\N	0	12	https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=80	2	2026-06-27 13:13:26.708923+00
30	14	Color	Forest Green	\N	10	8	https://images.unsplash.com/photo-1544966503-7cc5ac882d5e?auto=format&fit=crop&w=600&q=80	3	2026-06-27 13:13:31.993519+00
31	14	Color	Beige	\N	10	6	https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=600&q=80	4	2026-06-27 13:13:39.610471+00
38	25	Color	Black	\N	0	15	https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80	0	2026-06-27 13:14:18.099068+00
39	25	Color	Brown	\N	0	12	https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=600&q=80	1	2026-06-27 13:14:22.810951+00
40	25	Color	Tan	\N	20	8	https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&w=600&q=80	2	2026-06-27 13:14:27.720425+00
41	25	Color	Burgundy	\N	20	6	https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=600&q=80	3	2026-06-27 13:14:32.45018+00
47	3	Color	Black	\N	0	30	https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80	0	2026-06-27 13:15:06.532577+00
48	3	Color	Silver	\N	0	20	https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=600&q=80	1	2026-06-27 13:15:11.103337+00
49	3	Color	Midnight Blue	\N	10	15	https://images.unsplash.com/photo-1545127398-14699f92334b?auto=format&fit=crop&w=600&q=80	2	2026-06-27 13:15:16.085312+00
53	2	Color	Space Black	\N	0	15	https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80	0	2026-06-27 13:15:45.811154+00
54	2	Color	Silver	\N	0	20	https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80	1	2026-06-27 13:15:50.709325+00
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.products (id, seller_id, category_id, title, description, full_description, price, original_price, currency, sku, stock, images, thumbnail_url, tags, status, is_featured, sales_count, rating, review_count, country_code, unit, specifications, video_url, video_embed_code, is_b2b, moq, affiliate_enabled, affiliate_commission_rate, created_at, updated_at) FROM stdin;
33	6	5	Luxury Perfume Gift Set	Luxury Perfume Gift Set — quality product from a trusted seller	\N	129.99	199.99	USD	\N	44	{https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=400&q=80,https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=800&q=80}	https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=400&q=80	{}	active	f	0	3.8	56	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:03:17.846443+00	2026-06-27 13:03:17.846443+00
25	3	2	Premium Leather Jacket	Premium Leather Jacket — quality product from a trusted seller	\N	299.99	449.99	USD	\N	39	{https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&q=80,https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80}	https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&q=80	{}	active	f	0	4	167	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:02:36.665903+00	2026-06-27 13:02:36.665903+00
55	17	4	Premium Yoga Mat Non-Slip	Premium Yoga Mat Non-Slip — quality product from a trusted seller	\N	69.99	99.99	USD	\N	38	{https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&q=80,https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&q=80}	https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&q=80	{}	active	f	0	4.8	20	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:05:07.455127+00	2026-06-27 13:05:07.455127+00
3	4	1	Sony WH-1000XM5 Headphones	Industry-leading noise cancellation with 30h battery	\N	279.99	349.99	USD	SKU-FEAT-003	345	{https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80,https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80}	https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80	{sony,headphones,noise-cancelling}	active	t	4139	4.4	265	GB	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.926216+00	2026-06-27 12:41:16.926216+00
5	6	3	Dyson V15 Detect Vacuum	Laser dust detection and powerful suction up to 60 min	\N	649.99	749.99	USD	SKU-FEAT-005	336	{https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80,https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80}	https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80	{dyson,vacuum,home}	active	t	3724	4.8	139	DE	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.93501+00	2026-06-27 12:41:16.93501+00
7	8	2	Adidas Ultraboost 23	Responsive Boost midsole for all-day comfort	\N	159.99	190	USD	SKU-FEAT-007	63	{https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400&q=80,https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800&q=80}	https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400&q=80	{adidas,running,shoes}	active	t	4314	3.7	256	AE	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.942305+00	2026-06-27 12:41:16.942305+00
8	9	10	LG 27" 4K UHD Monitor	IPS panel, 144Hz, USB-C, perfect for creatives	\N	429.99	499.99	USD	SKU-FEAT-008	130	{https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&q=80,https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80}	https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&q=80	{lg,monitor,4k}	active	t	3340	4.7	195	DE	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.945913+00	2026-06-27 12:41:16.945913+00
9	10	12	Levi's 501 Original Jeans	The original straight-fit jean since 1873	\N	69.99	89.99	USD	SKU-FEAT-009	298	{https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&q=80,https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&q=80}	https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&q=80	{levis,jeans,denim}	active	t	651	4.3	108	AU	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.948632+00	2026-06-27 12:41:16.948632+00
10	11	3	Instant Pot Duo 7-in-1	Pressure cooker, slow cooker, rice cooker, and more	\N	89.99	119.99	USD	SKU-FEAT-010	92	{https://images.unsplash.com/photo-1585515320310-259814833e62?w=400&q=80,https://images.unsplash.com/photo-1585515320310-259814833e62?w=800&q=80}	https://images.unsplash.com/photo-1585515320310-259814833e62?w=400&q=80	{kitchen,cooking,appliance}	active	t	372	4.7	217	DE	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.951903+00	2026-06-27 12:41:16.951903+00
12	13	2	Puma RS-X Sneakers	Bold chunky design inspired by 80s running shoes	\N	89.99	110	USD	SKU-FEAT-012	494	{https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&q=80,https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&q=80}	https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&q=80	{puma,sneakers,fashion}	active	t	362	4.4	201	SG	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.95856+00	2026-06-27 12:41:16.95856+00
13	14	14	IKEA KALLAX Shelf Unit	Versatile cube shelving in white — 4x2 configuration	\N	149.99	179.99	USD	SKU-FEAT-013	441	{https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80,https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80}	https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80	{ikea,furniture,storage}	active	t	1165	3.8	57	AE	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.961258+00	2026-06-27 12:41:16.961258+00
15	16	1	Anker 65W USB-C Charger	GaN II technology — charges laptop, phone, tablet at once	\N	39.99	54.99	USD	SKU-FEAT-015	449	{https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=400&q=80,https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&q=80}	https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=400&q=80	{anker,charger,usb-c}	active	t	3116	3.6	119	SG	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.966907+00	2026-06-27 12:41:16.966907+00
17	18	5	L'Oréal Revitalift Serum	Pure 1.5% hyaluronic acid for deep skin hydration	\N	29.99	39.99	USD	SKU-FEAT-017	239	{https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&q=80,https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=800&q=80}	https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&q=80	{loreal,skincare,serum}	active	t	4711	4.7	298	DE	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.973342+00	2026-06-27 12:41:16.973342+00
18	19	8	LEGO Technic Bugatti Chiron	3599 pieces — working gearbox and iconic W16 engine	\N	349.99	399.99	USD	SKU-FEAT-018	425	{https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400&q=80,https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=800&q=80}	https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400&q=80	{lego,technic,toys}	active	t	236	3.8	118	CA	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.976673+00	2026-06-27 12:41:16.976673+00
23	2	1	Bose SoundBar 900	Bose SoundBar 900 — quality product from a trusted seller	\N	799.99	999.99	USD	\N	83	{https://images.unsplash.com/photo-1545454675-3531b543be5d?w=400&q=80,https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&q=80}	https://images.unsplash.com/photo-1545454675-3531b543be5d?w=400&q=80	{}	active	f	0	4.3	117	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:02:26.743741+00	2026-06-27 13:02:26.743741+00
24	2	9	iPhone 15 Pro Max	iPhone 15 Pro Max — quality product from a trusted seller	\N	1199.99	1399.99	USD	\N	21	{https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&q=80,https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&q=80}	https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&q=80	{}	active	f	0	3.8	97	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:02:31.425568+00	2026-06-27 13:02:31.425568+00
26	3	2	Designer Silk Scarf	Designer Silk Scarf — quality product from a trusted seller	\N	89.99	129.99	USD	\N	45	{https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=400&q=80,https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800&q=80}	https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=400&q=80	{}	active	f	0	4.9	32	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:02:41.623193+00	2026-06-27 13:02:41.623193+00
27	3	2	Luxury Handbag	Luxury Handbag — quality product from a trusted seller	\N	459.99	699.99	USD	\N	78	{https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&q=80,https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80}	https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&q=80	{}	active	f	0	4.4	190	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:02:46.683616+00	2026-06-27 13:02:46.683616+00
28	4	3	Smart Air Purifier Pro	Smart Air Purifier Pro — quality product from a trusted seller	\N	249.99	349.99	USD	\N	15	{https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&q=80,https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&q=80}	https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&q=80	{}	active	f	0	4.5	102	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:02:51.560471+00	2026-06-27 13:02:51.560471+00
29	4	3	Robot Vacuum X9	Robot Vacuum X9 — quality product from a trusted seller	\N	349.99	499.99	USD	\N	11	{https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80,https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80}	https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80	{}	active	f	0	4.9	38	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:02:56.527641+00	2026-06-27 13:02:56.527641+00
30	5	4	Carbon Fiber Tennis Racket	Carbon Fiber Tennis Racket — quality product from a trusted seller	\N	189.99	249.99	USD	\N	73	{https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=400&q=80,https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800&q=80}	https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=400&q=80	{}	active	f	0	4.7	60	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:03:01.154009+00	2026-06-27 13:03:01.154009+00
31	5	4	Trail Running Shoes Ultra	Trail Running Shoes Ultra — quality product from a trusted seller	\N	129.99	179.99	USD	\N	10	{https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80,https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80}	https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80	{}	active	f	0	3.6	133	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:03:06.48464+00	2026-06-27 13:03:06.48464+00
32	6	5	Vitamin C Serum Brightening	Vitamin C Serum Brightening — quality product from a trusted seller	\N	49.99	79.99	USD	\N	72	{https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80,https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80}	https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80	{}	active	f	0	4.3	152	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:03:12.939159+00	2026-06-27 13:03:12.939159+00
34	7	7	Organic Green Tea Premium	Organic Green Tea Premium — quality product from a trusted seller	\N	34.99	49.99	USD	\N	68	{https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=80,https://images.unsplash.com/photo-1547592180-85f173990554?w=800&q=80}	https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=80	{}	active	f	0	4.4	199	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:03:22.90183+00	2026-06-27 13:03:22.90183+00
35	7	7	Cold-Pressed Olive Oil 1L	Cold-Pressed Olive Oil 1L — quality product from a trusted seller	\N	24.99	39.99	USD	\N	78	{https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&q=80,https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=800&q=80}	https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&q=80	{}	active	f	0	3.6	204	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:03:27.847731+00	2026-06-27 13:03:27.847731+00
36	8	8	The Complete Python Bootcamp	The Complete Python Bootcamp — quality product from a trusted seller	\N	39.99	59.99	USD	\N	28	{https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400&q=80,https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800&q=80}	https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400&q=80	{}	active	f	0	4.7	189	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:03:33.132022+00	2026-06-27 13:03:33.132022+00
37	8	8	Financial Freedom Blueprint	Financial Freedom Blueprint — quality product from a trusted seller	\N	24.99	34.99	USD	\N	45	{https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=400&q=80,https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=800&q=80}	https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=400&q=80	{}	active	f	0	4.3	14	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:03:37.871947+00	2026-06-27 13:03:37.871947+00
38	9	6	STEM Robot Building Kit	STEM Robot Building Kit — quality product from a trusted seller	\N	79.99	109.99	USD	\N	10	{https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80,https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80}	https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80	{}	active	f	0	4.7	191	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:03:42.890716+00	2026-06-27 13:03:42.890716+00
39	9	6	Creative Painting Art Set	Creative Painting Art Set — quality product from a trusted seller	\N	44.99	64.99	USD	\N	65	{https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&q=80,https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&q=80}	https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&q=80	{}	active	f	0	4	191	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:03:47.418252+00	2026-06-27 13:03:47.418252+00
40	10	9	Samsung Galaxy Z Fold 5	Samsung Galaxy Z Fold 5 — quality product from a trusted seller	\N	999.99	1299.99	USD	\N	11	{https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&q=80,https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&q=80}	https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&q=80	{}	active	f	0	4.4	178	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:03:52.485407+00	2026-06-27 13:03:52.485407+00
41	10	9	Wireless Charging Stand 15W	Wireless Charging Stand 15W — quality product from a trusted seller	\N	39.99	59.99	USD	\N	21	{https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&q=80,https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80}	https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&q=80	{}	active	f	0	3.7	179	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:03:57.448779+00	2026-06-27 13:03:57.448779+00
42	11	10	LG UltraWide 34" Monitor	LG UltraWide 34" Monitor — quality product from a trusted seller	\N	649.99	849.99	USD	\N	63	{https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&q=80,https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80}	https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&q=80	{}	active	f	0	4.1	18	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:04:04.444458+00	2026-06-27 13:04:04.444458+00
43	11	10	Mechanical Keyboard RGB Pro	Mechanical Keyboard RGB Pro — quality product from a trusted seller	\N	149.99	199.99	USD	\N	81	{https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=400&q=80,https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=800&q=80}	https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=400&q=80	{}	active	f	0	4.1	153	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:04:09.821877+00	2026-06-27 13:04:09.821877+00
44	12	11	Canon EOS R6 Mark II Body	Canon EOS R6 Mark II Body — quality product from a trusted seller	\N	1999.99	2499.99	USD	\N	54	{https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&q=80,https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80}	https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&q=80	{}	active	f	0	4.1	188	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:04:14.358904+00	2026-06-27 13:04:14.358904+00
45	12	11	DJI Mini 4 Pro Drone	DJI Mini 4 Pro Drone — quality product from a trusted seller	\N	759.99	999.99	USD	\N	35	{https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=400&q=80,https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=800&q=80}	https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=400&q=80	{}	active	f	0	4	179	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:04:19.413112+00	2026-06-27 13:04:19.413112+00
46	13	2	Streetwear Hoodie Essentials	Streetwear Hoodie Essentials — quality product from a trusted seller	\N	69.99	99.99	USD	\N	86	{https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=400&q=80,https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=800&q=80}	https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=400&q=80	{}	active	f	0	3.6	159	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:04:24.116785+00	2026-06-27 13:04:24.116785+00
47	13	2	Cargo Pants Urban Fit	Cargo Pants Urban Fit — quality product from a trusted seller	\N	79.99	119.99	USD	\N	13	{https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&q=80,https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800&q=80}	https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&q=80	{}	active	f	0	4.2	64	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:04:29.136412+00	2026-06-27 13:04:29.136412+00
48	14	2	Parisian Wrap Dress	Parisian Wrap Dress — quality product from a trusted seller	\N	149.99	219.99	USD	\N	43	{https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&q=80,https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80}	https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&q=80	{}	active	f	0	4.3	17	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:04:33.864949+00	2026-06-27 13:04:33.864949+00
49	14	2	Statement Earrings Gold Set	Statement Earrings Gold Set — quality product from a trusted seller	\N	59.99	89.99	USD	\N	29	{https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&q=80,https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80}	https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&q=80	{}	active	f	0	5	175	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:04:38.653096+00	2026-06-27 13:04:38.653096+00
50	15	3	Nordic Minimalist Desk Lamp	Nordic Minimalist Desk Lamp — quality product from a trusted seller	\N	89.99	129.99	USD	\N	84	{https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&q=80,https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80}	https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&q=80	{}	active	f	0	4.9	182	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:04:43.47904+00	2026-06-27 13:04:43.47904+00
51	15	3	Velvet Accent Chair Grey	Velvet Accent Chair Grey — quality product from a trusted seller	\N	349.99	499.99	USD	\N	30	{https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=400&q=80,https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=800&q=80}	https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=400&q=80	{}	active	f	0	3.8	126	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:04:48.54601+00	2026-06-27 13:04:48.54601+00
52	16	1	20000mAh Power Bank Ultra	20000mAh Power Bank Ultra — quality product from a trusted seller	\N	59.99	89.99	USD	\N	20	{https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400&q=80,https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800&q=80}	https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400&q=80	{}	active	f	0	3.6	63	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:04:52.654929+00	2026-06-27 13:04:52.654929+00
53	16	1	USB-C Hub 12-in-1 Pro	USB-C Hub 12-in-1 Pro — quality product from a trusted seller	\N	79.99	109.99	USD	\N	69	{https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=400&q=80,https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=800&q=80}	https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=400&q=80	{}	active	f	0	4.1	10	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:04:57.658805+00	2026-06-27 13:04:57.658805+00
54	17	4	Adjustable Dumbbell Set 50kg	Adjustable Dumbbell Set 50kg — quality product from a trusted seller	\N	299.99	449.99	USD	\N	18	{https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&q=80,https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80}	https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&q=80	{}	active	f	0	3.9	20	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:05:02.533419+00	2026-06-27 13:05:02.533419+00
56	18	5	Retinol Night Cream Advanced	Retinol Night Cream Advanced — quality product from a trusted seller	\N	64.99	89.99	USD	\N	11	{https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80,https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80}	https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80	{}	active	f	0	3.7	67	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:05:12.121329+00	2026-06-27 13:05:12.121329+00
57	18	5	Hyaluronic Acid Moisturizer	Hyaluronic Acid Moisturizer — quality product from a trusted seller	\N	42.99	59.99	USD	\N	66	{https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&q=80,https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=800&q=80}	https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&q=80	{}	active	f	0	4.1	103	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:05:17.176779+00	2026-06-27 13:05:17.176779+00
58	19	6	Architecture Skyline Set 1200pcs	Architecture Skyline Set 1200pcs — quality product from a trusted seller	\N	199.99	259.99	USD	\N	27	{https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?w=400&q=80,https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?w=800&q=80}	https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?w=400&q=80	{}	active	f	0	3.9	19	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:05:22.12888+00	2026-06-27 13:05:22.12888+00
59	19	6	Technic Sports Car Kit	Technic Sports Car Kit — quality product from a trusted seller	\N	149.99	199.99	USD	\N	85	{https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400&q=80,https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=800&q=80}	https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400&q=80	{}	active	f	0	3.9	137	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:05:27.326532+00	2026-06-27 13:05:27.326532+00
60	20	8	The Art of Storytelling	The Art of Storytelling — quality product from a trusted seller	\N	19.99	29.99	USD	\N	67	{https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&q=80,https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80}	https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&q=80	{}	active	f	0	3.7	52	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:05:32.650687+00	2026-06-27 13:05:32.650687+00
61	20	8	World Atlas Premium Edition	World Atlas Premium Edition — quality product from a trusted seller	\N	54.99	79.99	USD	\N	80	{https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=400&q=80,https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=800&q=80}	https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=400&q=80	{}	active	f	0	4	204	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:05:38.450321+00	2026-06-27 13:05:38.450321+00
62	21	7	Ethiopian Yirgacheffe Coffee 500g	Ethiopian Yirgacheffe Coffee 500g — quality product from a trusted seller	\N	22.99	32.99	USD	\N	64	{https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&q=80,https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80}	https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&q=80	{}	active	f	0	3.9	34	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:05:44.052832+00	2026-06-27 13:05:44.052832+00
63	21	7	French Press Coffee Maker	French Press Coffee Maker — quality product from a trusted seller	\N	44.99	64.99	USD	\N	52	{https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&q=80,https://images.unsplash.com/photo-1544145945-f90425340c7e?w=800&q=80}	https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&q=80	{}	active	f	0	4.2	70	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:05:49.425821+00	2026-06-27 13:05:49.425821+00
64	22	13	Swiss Automatic Watch Classic	Swiss Automatic Watch Classic — quality product from a trusted seller	\N	849.99	1199.99	USD	\N	43	{https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80,https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80}	https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80	{}	active	f	0	3.8	39	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:05:54.265328+00	2026-06-27 13:05:54.265328+00
65	22	13	Gold Plated Bracelet Set	Gold Plated Bracelet Set — quality product from a trusted seller	\N	129.99	189.99	USD	\N	50	{https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400&q=80,https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&q=80}	https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400&q=80	{}	active	f	0	3.7	14	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:05:59.324596+00	2026-06-27 13:05:59.324596+00
66	22	13	Diamond Pendant Necklace	Diamond Pendant Necklace — quality product from a trusted seller	\N	349.99	499.99	USD	\N	86	{https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&q=80,https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80}	https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&q=80	{}	active	f	0	4.3	128	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:06:04.055662+00	2026-06-27 13:06:04.055662+00
67	23	3	Bamboo Kitchen Utensil Set	Bamboo Kitchen Utensil Set — quality product from a trusted seller	\N	34.99	54.99	USD	\N	34	{https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=80,https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80}	https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=80	{}	active	f	0	3.7	28	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:06:09.157064+00	2026-06-27 13:06:09.157064+00
68	23	3	Reusable Beeswax Food Wraps	Reusable Beeswax Food Wraps — quality product from a trusted seller	\N	19.99	29.99	USD	\N	17	{https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&q=80,https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&q=80}	https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&q=80	{}	active	f	0	4.5	16	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:06:14.664351+00	2026-06-27 13:06:14.664351+00
70	24	6	Interactive Cat Toy Laser Set	Interactive Cat Toy Laser Set — quality product from a trusted seller	\N	29.99	44.99	USD	\N	40	{https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400&q=80,https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&q=80}	https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400&q=80	{}	active	f	0	3.6	31	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:06:24.873104+00	2026-06-27 13:06:24.873104+00
71	24	6	Dog Agility Training Kit	Dog Agility Training Kit — quality product from a trusted seller	\N	89.99	129.99	USD	\N	25	{https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&q=80,https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&q=80}	https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&q=80	{}	active	f	0	4.2	105	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:06:29.687436+00	2026-06-27 13:06:29.687436+00
72	24	6	Premium Pet Grooming Bundle	Premium Pet Grooming Bundle — quality product from a trusted seller	\N	54.99	79.99	USD	\N	58	{https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400&q=80,https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&q=80}	https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400&q=80	{}	active	f	0	3.7	198	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:06:34.747726+00	2026-06-27 13:06:34.747726+00
69	23	5	Organic Cotton Tote Bag Pack	Organic Cotton Tote Bag Pack — quality product from a trusted seller	\N	24.99	39.99	USD	\N	62	{https://images.unsplash.com/photo-1557804506-669a67965ba0?w=400&q=80,https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80}	https://images.unsplash.com/photo-1557804506-669a67965ba0?w=400&q=80	{}	active	f	0	4.1	194	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:06:19.644546+00	2026-06-27 13:06:19.644546+00
80	2	2	Bulk Cotton T-Shirts (per unit)	Wholesale 100% cotton t-shirts, assorted sizes and colors. Sold in bulk.	\N	4.5	6	USD	B2B-TSHIRT-001	5000	{https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&q=80}	\N	{apparel,wholesale}	active	f	0	0	0	\N	\N	\N	\N	\N	t	100	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
81	2	1	Wireless Earbuds - Wholesale Lot	OEM wireless Bluetooth earbuds with charging case. Bulk pricing per unit.	\N	8.9	14	USD	B2B-EARBUD-002	3000	{https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&q=80}	\N	{electronics,wholesale}	active	f	0	0	0	\N	\N	\N	\N	\N	t	50	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
82	2	3	Ceramic Coffee Mugs 350ml (bulk)	Plain white ceramic mugs, ideal for branding and promotional printing.	\N	1.8	2.6	USD	B2B-MUG-003	10000	{https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400&q=80}	\N	{homeware,wholesale}	active	f	0	0	0	\N	\N	\N	\N	\N	t	200	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
83	2	1	USB-C Charging Cables 1m (bulk)	Durable braided USB-C cables, 1 meter. Carton-packed for resale.	\N	0.95	1.5	USD	B2B-CABLE-004	20000	{https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=400&q=80}	\N	{electronics,accessories}	active	f	0	0	0	\N	\N	\N	\N	\N	t	500	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
84	2	5	Hand Sanitizer 500ml (case of units)	Antibacterial hand sanitizer gel, 70% alcohol. Per-unit bulk price.	\N	1.2	2	USD	B2B-SANI-005	8000	{https://images.unsplash.com/photo-1584483766114-2cea6facdf57?w=400&q=80}	\N	{health,wholesale}	active	f	0	0	0	\N	\N	\N	\N	\N	t	240	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
85	2	2	Canvas Tote Bags (per unit)	Natural canvas tote bags, perfect for screen printing and retail.	\N	2.1	3.2	USD	B2B-TOTE-006	6000	{https://images.unsplash.com/photo-1597484662317-9bd7bdda2907?w=400&q=80}	\N	{bags,eco}	active	f	0	0	0	\N	\N	\N	\N	\N	t	150	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
86	2	1	LED Desk Lamps - Wholesale	Adjustable LED desk lamps with touch dimmer. Bulk carton of 20.	\N	6.75	11	USD	B2B-LAMP-007	2000	{https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&q=80}	\N	{lighting,office}	active	f	0	0	0	\N	\N	\N	\N	\N	t	40	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
87	2	7	Organic Green Tea 100g Packs (bulk)	Premium loose-leaf organic green tea, retail-ready packaging.	\N	2.4	3.8	USD	B2B-TEA-008	4000	{https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=400&q=80}	\N	{food,organic}	active	f	0	0	0	\N	\N	\N	\N	\N	t	100	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
88	2	4	Yoga Mats 6mm (per unit)	Non-slip TPE yoga mats, assorted colors. Gym and studio supply.	\N	5.6	9	USD	B2B-YOGA-009	2500	{https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=400&q=80}	\N	{fitness,wholesale}	active	f	0	0	0	\N	\N	\N	\N	\N	t	60	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
89	2	3	Stainless Steel Water Bottles 750ml	Double-wall insulated bottles, ready for laser engraving.	\N	3.9	6.5	USD	B2B-BOTTLE-010	7000	{https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&q=80}	\N	{drinkware,wholesale}	active	f	0	0	0	\N	\N	\N	\N	\N	t	120	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
90	2	6	Plush Teddy Bears 25cm (bulk)	Soft plush teddy bears, CE certified. Ideal for retail and events.	\N	3.2	5	USD	B2B-TEDDY-011	3500	{https://images.unsplash.com/photo-1562040506-a9b32cb51b94?w=400&q=80}	\N	{toys,wholesale}	active	f	0	0	0	\N	\N	\N	\N	\N	t	100	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
91	2	1	Power Banks 10000mAh (per unit)	Slim aluminum power banks with dual USB output. OEM branding available.	\N	7.4	12	USD	B2B-PWR-012	4500	{https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400&q=80}	\N	{electronics,wholesale}	active	f	0	0	0	\N	\N	\N	\N	\N	t	50	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
92	2	2	Baseball Caps - Blank (bulk)	Blank 6-panel cotton caps for embroidery, assorted colors.	\N	2.3	3.5	USD	B2B-CAP-013	9000	{https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=400&q=80}	\N	{apparel,headwear}	active	f	0	0	0	\N	\N	\N	\N	\N	t	144	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
93	2	8	A5 Hardcover Notebooks (per unit)	Lined A5 notebooks with elastic band, ready for foil stamping.	\N	1.6	2.8	USD	B2B-NOTE-014	12000	{https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=400&q=80}	\N	{stationery,office}	active	f	0	0	0	\N	\N	\N	\N	\N	t	250	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
94	2	5	Bamboo Toothbrushes (bulk pack)	Eco-friendly bamboo toothbrushes with charcoal bristles.	\N	0.55	1.1	USD	B2B-BRUSH-015	25000	{https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=400&q=80}	\N	{eco,health}	active	f	0	0	0	\N	\N	\N	\N	\N	t	500	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
95	2	1	Bluetooth Speakers Mini (wholesale)	Portable mini Bluetooth speakers, 5W, assorted colors.	\N	5.9	9.9	USD	B2B-SPKR-016	3000	{https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&q=80}	\N	{electronics,audio}	active	f	0	0	0	\N	\N	\N	\N	\N	t	60	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
96	2	3	Scented Soy Candles 200g (bulk)	Hand-poured soy wax candles in amber jars, private label ready.	\N	2.7	4.5	USD	B2B-CNDL-017	5000	{https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?w=400&q=80}	\N	{home,candles}	active	f	0	0	0	\N	\N	\N	\N	\N	t	120	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
97	2	4	Resistance Bands Set (per set)	5-piece latex resistance band sets with carry pouch.	\N	2.95	4.8	USD	B2B-BAND-018	4000	{https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=400&q=80}	\N	{fitness,wholesale}	active	f	0	0	0	\N	\N	\N	\N	\N	t	80	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
98	2	2	Polyester Hoodies - Blank (bulk)	Blank pullover hoodies for sublimation printing, sizes S-XXL.	\N	8.2	13	USD	B2B-HOOD-019	3500	{https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&q=80}	\N	{apparel,wholesale}	active	f	0	0	0	\N	\N	\N	\N	\N	t	60	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
99	2	7	Protein Bars 60g (case units)	High-protein snack bars, mixed flavors, 12-month shelf life.	\N	0.85	1.4	USD	B2B-PROT-020	15000	{https://images.unsplash.com/photo-1622484212850-eb596d769edc?w=400&q=80}	\N	{food,fitness}	active	f	0	0	0	\N	\N	\N	\N	\N	t	288	f	\N	2026-07-03 16:50:11.72741+00	2026-07-03 16:50:11.72741+00
22	2	1	Sony 65" 4K OLED TV	Sony 65" 4K OLED TV — quality product from a trusted seller	\N	1299.99	1599.99	USD	\N	99	{https://images.unsplash.com/photo-1509281373149-e957c6296406?w=400&q=80,https://images.unsplash.com/photo-1509281373149-e957c6296406?w=800&q=80}	https://images.unsplash.com/photo-1509281373149-e957c6296406?w=400&q=80	{}	active	f	0	4.9	163	\N	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 13:02:21.284956+00	2026-06-27 13:02:21.284956+00
100	3	2	Denim Jackets Assorted Sizes (bulk)	Classic denim jackets, mixed size run S-XXL. Wholesale carton pricing for boutiques.	\N	18.5	\N	USD	\N	800	{https://images.unsplash.com/photo-1543076447-215ad9ba6923?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	50	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
101	3	2	Summer Dresses Mixed Lot	Assorted summer dresses, current season styles. Ideal for fashion resellers.	\N	12.9	\N	USD	\N	1200	{https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	60	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
102	4	3	Stainless Steel Cookware Sets (bulk)	10-piece stainless steel cookware sets. Hotel and retail supply, boxed.	\N	42	\N	USD	\N	400	{https://images.unsplash.com/photo-1584990347449-a2d4c2c044ea?w=400&q=80}	\N	{}	active	f	0	0	0	\N	set	\N	\N	\N	t	25	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
103	4	3	LED Table Lamps Wholesale	Modern LED table lamps with touch dimmer. Bulk cartons of 20.	\N	9.8	\N	USD	\N	1000	{https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	40	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
104	5	4	Soccer Balls Size 5 (bulk)	Match-quality size 5 soccer balls. Club and school volume pricing.	\N	8.5	\N	USD	\N	2000	{https://images.unsplash.com/photo-1614632537190-23e4146777db?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	50	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
105	5	4	Resistance Bands Sets Wholesale	5-level resistance band sets with carry bag. Gym starter packs.	\N	4.2	\N	USD	\N	3000	{https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=400&q=80}	\N	{}	active	f	0	0	0	\N	set	\N	\N	\N	t	100	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
106	6	5	Vitamin C Serum 30ml (bulk)	Brightening vitamin C serum, salon-grade. Cartons of 48 units.	\N	6.8	\N	USD	\N	2400	{https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	48	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
107	6	5	Sheet Mask Assorted Pack (bulk)	Korean-style hydrating sheet masks, assorted. Beauty store restock lots.	\N	0.85	\N	USD	\N	10000	{https://images.unsplash.com/photo-1570194065650-d99fb4b8ccb0?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	500	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
108	7	7	Organic Extra Virgin Olive Oil 1L (case)	Cold-pressed organic olive oil. Restaurant supply, cases of 12.	\N	11.5	\N	USD	\N	600	{https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&q=80}	\N	{}	active	f	0	0	0	\N	bottle	\N	\N	\N	t	24	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
109	7	7	Organic Quinoa 5kg Bags (bulk)	Premium organic white quinoa in 5kg food-service bags.	\N	22	\N	USD	\N	500	{https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&q=80}	\N	{}	active	f	0	0	0	\N	bag	\N	\N	\N	t	20	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
110	8	8	STEM Workbook Series Grades 1-6 (bulk)	Complete STEM workbook series for schools. Class-set pricing.	\N	5.4	\N	USD	\N	3000	{https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	100	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
111	8	8	Hardcover Notebooks A5 (bulk)	Premium A5 hardcover notebooks, 192 pages. Institutional supply.	\N	2.1	\N	USD	\N	8000	{https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	200	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
112	9	6	Wooden Educational Puzzles (bulk)	CE-certified wooden puzzles for ages 3+. Daycare and retail lots.	\N	3.6	\N	USD	\N	2500	{https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	100	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
113	9	6	Plush Teddy Bears 30cm Wholesale	Soft plush teddy bears, gift-ready. Cartons of 60.	\N	4.8	\N	USD	\N	3000	{https://images.unsplash.com/photo-1562040506-a9b32cb51b94?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	60	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
114	10	9	Tempered Glass Screen Protectors (bulk)	9H tempered glass protectors for popular phone models. Repair shop supply.	\N	0.65	\N	USD	\N	20000	{https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	500	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
115	10	9	Refurbished Smartphones Grade A (lot)	Grade A refurbished smartphones, tested and unlocked. Reseller lots.	\N	145	\N	USD	\N	300	{https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	20	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
116	11	10	24" Office Monitors (bulk)	Full HD 24-inch monitors for corporate deployment. Pallet pricing.	\N	78	\N	USD	\N	500	{https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	20	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
117	11	10	Wireless Keyboard & Mouse Combos (bulk)	Business-class wireless keyboard and mouse sets. Office procurement.	\N	12.5	\N	USD	\N	1500	{https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&q=80}	\N	{}	active	f	0	0	0	\N	set	\N	\N	\N	t	50	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
118	12	11	Camera Tripods Aluminum (bulk)	Lightweight aluminum tripods 160cm. Studio and retail supply.	\N	14	\N	USD	\N	800	{https://images.unsplash.com/photo-1495707902641-75cac588d2e9?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	30	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
119	12	11	SD Cards 128GB Class 10 (bulk)	High-speed 128GB SD cards, retail blister packs. Cartons of 100.	\N	6.9	\N	USD	\N	5000	{https://images.unsplash.com/photo-1516724562728-afc824a36e84?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	100	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
120	13	2	Graphic Hoodies Streetwear (bulk)	Heavyweight graphic hoodies, mixed designs S-XXL. Private label available.	\N	11.2	\N	USD	\N	1500	{https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	60	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
121	13	2	Cargo Pants Wholesale Lot	Utility cargo pants, current streetwear fit. Boutique restock lots.	\N	13.4	\N	USD	\N	900	{https://images.unsplash.com/photo-1517445312882-bc9910d016b7?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	50	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
122	14	2	Silk Scarves Designer Prints (bulk)	100% silk scarves with designer-inspired prints. Boutique lots of 40.	\N	8.9	\N	USD	\N	800	{https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	40	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
123	14	13	Evening Clutch Bags Wholesale	Elegant evening clutch bags, assorted colors. Department store supply.	\N	9.6	\N	USD	\N	1000	{https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	50	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
124	15	3	Ergonomic Office Chairs (bulk)	Mesh-back ergonomic office chairs. Corporate and hotel volume orders.	\N	58	\N	USD	\N	400	{https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	20	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
125	15	3	Solid Oak Coffee Tables (bulk)	Solid oak coffee tables, flat-packed. Interior project pricing.	\N	74	\N	USD	\N	200	{https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	10	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
126	16	1	Braided USB-C Cables 2m (bulk)	Nylon-braided fast-charge cables. OEM branding available. Cartons of 200.	\N	1.15	\N	USD	\N	20000	{https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	200	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
127	16	1	20000mAh Power Banks Wholesale	Dual-port 20000mAh power banks, CE/FCC certified. Reseller lots.	\N	7.8	\N	USD	\N	3000	{https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	50	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
128	17	4	Rubber Hex Dumbbells Set (bulk)	Commercial rubber hex dumbbells 5-30kg pairs. Gym fit-out pricing.	\N	89	\N	USD	\N	150	{https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&q=80}	\N	{}	active	f	0	0	0	\N	set	\N	\N	\N	t	10	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
129	17	4	Premium Yoga Mats 6mm (bulk)	Non-slip TPE yoga mats 6mm with straps. Studio supply cartons.	\N	5.9	\N	USD	\N	2000	{https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	60	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
130	18	5	Hyaluronic Moisturizer 50ml (bulk)	Clinical hyaluronic acid moisturizer. Pharmacy supply, cartons of 36.	\N	5.2	\N	USD	\N	1800	{https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	36	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
131	18	5	SPF50 Sunscreen 100ml Wholesale	Broad-spectrum SPF50 sunscreen, dermatologist tested. Clinic restock.	\N	3.9	\N	USD	\N	2400	{https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	48	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
132	19	6	Building Block Sets 500pc (bulk)	Compatible 500-piece building block sets. Toy store cartons of 24.	\N	9.4	\N	USD	\N	1200	{https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?w=400&q=80}	\N	{}	active	f	0	0	0	\N	set	\N	\N	\N	t	24	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
133	19	6	Mini Figure Assortment Packs (bulk)	Assorted mini figures, blind-pack ready. Retail counter displays.	\N	1.6	\N	USD	\N	8000	{https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	200	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
134	20	8	Bestseller Fiction Bundle (bulk)	Curated bestseller fiction bundles for bookstores. Mixed 20-title lots.	\N	4.6	\N	USD	\N	2000	{https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	100	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
135	20	8	Children's Picture Books Set (bulk)	Illustrated picture book sets for libraries and schools.	\N	3.2	\N	USD	\N	3000	{https://images.unsplash.com/photo-1509266272358-7701da638078?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	120	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
136	21	7	Arabica Coffee Beans 1kg (bulk)	Single-origin arabica beans, medium roast. Café supply, 1kg bags.	\N	12.8	\N	USD	\N	1000	{https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&q=80}	\N	{}	active	f	0	0	0	\N	bag	\N	\N	\N	t	20	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
137	21	7	Commercial French Presses 1L (bulk)	Borosilicate 1L french presses for cafés and offices. Cartons of 12.	\N	8.7	\N	USD	\N	600	{https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&q=80}	\N	{}	active	f	0	0	0	\N	piece	\N	\N	\N	t	24	f	\N	2026-07-03 19:15:19.77489+00	2026-07-03 19:15:19.77489+00
138	1	1	Bulk Test Product A	Test via bulk upload	\N	19.99	29.99	USD	BULK-001	50	{}	\N	{test,bulk}	draft	f	0	0	0	\N	\N	\N	\N	\N	f	\N	f	\N	2026-07-29 15:47:43.891764+00	2026-07-29 15:47:43.891764+00
139	1	1	Bulk Test Product B	Another test	\N	9.99	\N	USD	BULK-002	20	{}	\N	{test}	draft	f	0	0	0	\N	\N	\N	\N	\N	f	\N	f	\N	2026-07-29 15:47:44.068862+00	2026-07-29 15:47:44.068862+00
20	21	6	Nespresso Vertuo Next Coffee	Centrifusion technology brews 5 cup sizes at a touch	\N	149.99	199.99	USD	SKU-FEAT-020	218	{https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&q=80,https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80}	https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&q=80	{nespresso,coffee,kitchen}	active	t	1973	5	5	CA	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.983139+00	2026-06-27 12:41:16.983139+00
1	2	9	Samsung Galaxy S24 Ultra	Latest Samsung flagship with 200MP camera and S Pen	\N	899.99	1099.99	USD	SKU-FEAT-001	282	{https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&q=80,https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&q=80}	https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&q=80	{samsung,android,flagship}	active	t	1647	4.7	15	DE	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.918145+00	2026-06-27 12:41:16.918145+00
140	46	21	iPhone 15 Pro Max 256GB	Latest Apple flagship with titanium design and 48MP camera.	\N	1199	1299	USD	IPH15PM-256	25	{https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800}	\N	{apple,iphone,smartphone}	active	t	342	4.9	128	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
141	46	21	Samsung Galaxy S24 Ultra	Powerful Android flagship with S-Pen and 200MP camera.	\N	1099	1199	USD	SGS24U-512	18	{https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800}	\N	{samsung,android,smartphone}	active	t	275	4.8	95	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
142	46	21	Google Pixel 8	Pure Android experience with AI-powered photography.	\N	699	799	USD	GPX8-128	30	{https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800}	\N	{google,pixel,android}	active	f	88	4.6	42	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
2	3	10	Apple MacBook Pro 14"	M3 Pro chip, 18GB RAM, 512GB SSD — the fastest Mac laptop	\N	1799.99	1999.99	USD	SKU-FEAT-002	385	{https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&q=80,https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80}	https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&q=80	{apple,laptop,macbook}	active	t	1418	4.5	10	AU	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.922363+00	2026-06-27 12:41:16.922363+00
4	5	2	Nike Air Max 270	Iconic Air cushioning in a lifestyle sneaker	\N	119.99	150	USD	SKU-FEAT-004	60	{https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80,https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80}	https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80	{nike,sneakers,shoes}	active	t	2413	5	10	DE	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.930091+00	2026-06-27 12:41:16.930091+00
6	7	11	Canon EOS R6 Mark II	Full-frame mirrorless with 40fps burst and 4K video	\N	2299.99	2499.99	USD	SKU-FEAT-006	364	{https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&q=80,https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80}	https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&q=80	{canon,camera,mirrorless}	active	t	1523	4.5	10	AE	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.938993+00	2026-06-27 12:41:16.938993+00
11	12	9	iPad Pro 12.9" M2	M2 chip, Liquid Retina XDR display, Apple Pencil ready	\N	1099.99	1299.99	USD	SKU-FEAT-011	266	{https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&q=80,https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&q=80}	https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&q=80	{apple,ipad,tablet}	active	t	50	5	5	US	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.954734+00	2026-06-27 12:41:16.954734+00
14	15	2	The North Face Puffer Jacket	700-fill goose down insulation for extreme cold	\N	229.99	299.99	USD	SKU-FEAT-014	379	{https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80,https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80}	https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80	{northface,jacket,outdoor}	active	t	2935	4.5	10	AE	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.964203+00	2026-06-27 12:41:16.964203+00
16	17	4	Yoga Mat Premium Cork	Eco-friendly cork surface, 6mm thick, non-slip grip	\N	59.99	79.99	USD	SKU-FEAT-016	185	{https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&q=80,https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&q=80}	https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&q=80	{yoga,fitness,eco}	active	t	3511	5	5	FR	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.970496+00	2026-06-27 12:41:16.970496+00
19	20	7	Kindle Paperwhite 2023	6.8" glare-free display with adjustable warm light	\N	139.99	159.99	USD	SKU-FEAT-019	120	{https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=400&q=80,https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=800&q=80}	https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=400&q=80	{kindle,reading,ebook}	active	t	948	5	5	DE	\N	\N	\N	\N	f	\N	f	\N	2026-06-27 12:41:16.979837+00	2026-06-27 12:41:16.979837+00
143	46	22	MacBook Pro 14" M3	Apple M3 chip, 18-hour battery, Liquid Retina XDR display.	\N	1999	2199	USD	MBP14-M3	12	{https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800}	\N	{apple,macbook,laptop}	active	t	156	4.9	73	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
144	46	22	Dell XPS 15 OLED	Intel Core i9, 32GB RAM, 4K OLED display for creators.	\N	1799	1999	USD	DXP15-OLED	8	{https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=800}	\N	{dell,windows,laptop,creator}	active	f	64	4.7	38	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
145	46	1	Sony WH-1000XM5 Headphones	Industry-leading noise cancelling wireless headphones.	\N	349	399	USD	SNY-WH1000	50	{https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800}	\N	{sony,headphones,audio,wireless}	active	t	520	4.8	215	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
146	46	1	Apple Watch Series 9	Advanced health sensors, always-on display, carbon neutral.	\N	399	449	USD	APWT-S9-45	35	{https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=800}	\N	{apple,smartwatch,fitness}	active	f	310	4.7	142	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
147	47	23	Classic Oxford Dress Shirt	Premium cotton Oxford shirt, slim fit, wrinkle-resistant.	\N	59.99	79.99	USD	OXFD-SHT-WH	100	{https://images.unsplash.com/photo-1602810316693-3667c854239a?w=800}	\N	{shirt,formal,cotton,slim-fit}	active	f	430	4.5	187	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
148	47	23	Slim Fit Chino Pants	Stretch cotton chinos, modern slim fit, multiple colors available.	\N	49.99	69.99	USD	CHN-PANT-BG	80	{https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800}	\N	{pants,chinos,casual,slim}	active	f	265	4.4	98	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
149	47	23	Leather Bifold Wallet	Genuine full-grain leather wallet, RFID blocking, 8 card slots.	\N	39.99	\N	USD	LTH-WLLT-BR	150	{https://images.unsplash.com/photo-1627123424574-724758594785?w=800}	\N	{wallet,leather,rfid,accessories}	active	f	178	4.6	64	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
150	47	24	Floral Wrap Midi Dress	Elegant floral print wrap dress, perfect for any occasion.	\N	79.99	99.99	USD	FLRL-DRSS-BL	60	{https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800}	\N	{dress,floral,midi,elegant}	active	t	320	4.7	143	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
151	47	24	High-Rise Skinny Jeans	Stretch denim, high-waist design, flattering fit for all body types.	\N	54.99	74.99	USD	HRSJ-DEN-DK	90	{https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800}	\N	{jeans,denim,skinny,highrise}	active	f	410	4.5	198	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
152	47	19	Luxury Perfume Gift Set	3-piece eau de parfum set, floral and woody notes, 50ml each.	\N	89.99	119.99	USD	PRFM-SET-3PC	40	{https://images.unsplash.com/photo-1541643600914-78b084683702?w=800}	\N	{perfume,fragrance,gift,luxury}	active	t	95	4.8	52	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
153	47	19	Vitamin C Serum 30ml	Brightening serum with 20% Vitamin C, hyaluronic acid, niacinamide.	\N	34.99	44.99	USD	VIT-C-SRM	200	{https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800}	\N	{skincare,serum,vitamin-c,beauty}	active	f	560	4.6	234	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
154	46	3	Bamboo Cutting Board Set	3-piece organic bamboo cutting board set, juice groove, easy clean.	\N	34.99	\N	USD	BMBO-CUT-3PC	75	{https://images.unsplash.com/photo-1606857521015-7f9fcf423740?w=800}	\N	{kitchen,bamboo,cutting-board,eco}	active	f	145	4.5	67	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
155	46	25	Instant Pot Duo 7-in-1	7-in-1 electric pressure cooker, 6-quart, 13 one-touch programs.	\N	89.99	129.99	USD	INPOT-DUO-6Q	30	{https://images.unsplash.com/photo-1585515320310-259814833e62?w=800}	\N	{instant-pot,pressure-cooker,kitchen}	active	t	480	4.8	312	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
156	46	26	Adjustable Dumbbell Set 52.5lb	Space-saving adjustable dumbbells, 15 weight settings, fast adjust.	\N	349	399	USD	ADBL-52LB	20	{https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800}	\N	{dumbbells,fitness,gym,weights}	active	t	87	4.7	45	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
157	47	18	Running Shoes Pro X	Lightweight responsive foam, engineered mesh upper, 8mm drop.	\N	129.99	159.99	USD	RUN-SHOE-PX	60	{https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800}	\N	{shoes,running,sport,lightweight}	active	f	234	4.6	108	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
158	47	8	Atomic Habits by James Clear	Proven framework for improving every day — #1 NYT Bestseller.	\N	16.99	\N	USD	BK-ATOMIC-H	500	{https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800}	\N	{book,self-help,habits,bestseller}	active	f	670	4.9	425	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
159	46	1	Portable Bluetooth Speaker	IPX7 waterproof, 24-hour battery, 360° surround sound.	\N	79.99	99.99	USD	BTH-SPK-360	45	{https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800}	\N	{speaker,bluetooth,portable,audio}	active	f	192	4.5	89	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-05 21:30:47.825215+00	2026-08-05 21:30:47.825215+00
160	50	9	mobile 	A modern smartphone designed for smooth performance, clear photography, fast connectivity, and everyday entertainment. Perfect for communication, work, study, and staying connected on the go.	\N	360	345	USD		12	{/api/uploads/1788178521836-d13c75213e.jpg}	\N	{}	active	f	0	0	0	\N	\N	\N	\N	\N	f	\N	f	\N	2026-08-31 12:12:02.35747+00	2026-08-31 12:12:02.35747+00
\.


--
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.reviews (id, product_id, user_id, rating, title, comment, verified, helpful, created_at) FROM stdin;
1	1	127	4	Great but pricey	Incredible device, but the price is hard to justify for everyone.	t	15	2026-08-02 21:29:01.233043+00
2	1	126	5	Worth every penny	Titanium build feels premium. Battery lasts all day easily.	t	22	2026-07-31 21:29:01.233043+00
3	1	125	5	Absolutely love it!	Best phone I have ever owned. Camera quality is insane.	t	45	2026-07-26 21:29:01.233043+00
4	2	128	4	Brilliant camera system	200MP shots are jaw-dropping. Zoom quality beats everything.	t	12	2026-08-01 21:29:01.233043+00
5	2	125	5	S-Pen is a game changer	The S-Pen integration is seamless. Productivity has skyrocketed.	t	18	2026-07-28 21:29:01.233043+00
6	4	129	5	Battery life is unreal	18 hours of real-world use. Perfect for travel and long work days.	t	25	2026-07-27 21:29:01.233043+00
7	4	126	5	Best laptop I have ever used	M3 chip is blazing fast. Fan barely ever spins. Display is stunning.	t	30	2026-07-24 21:29:01.233043+00
8	6	128	4	Comfortable for long sessions	Wear them for 6+ hours with no discomfort at all.	t	35	2026-07-22 21:29:01.233043+00
9	6	127	5	Noise cancelling is perfect	Blocks out everything. Great for open offices and commutes.	t	60	2026-07-16 21:29:01.233043+00
10	11	125	5	Beautiful dress!	Fits perfectly and the floral print is even more stunning in person.	t	28	2026-07-25 21:29:01.233043+00
11	14	129	4	Good but smells strong	Results are great but the initial scent is a bit much. Fades quickly.	t	19	2026-07-29 21:29:01.233043+00
12	14	126	5	Skin looks amazing	After 4 weeks my dark spots are visibly reduced. Love this serum.	t	42	2026-07-20 21:29:01.233043+00
13	16	127	5	Changed how I cook	I use this every day. Pressure cooking, slow cooking, everything.	t	55	2026-07-14 21:29:01.233043+00
14	19	128	5	Life-changing book	Read it in 2 days. Already seeing changes in my daily habits.	t	90	2026-07-01 21:29:01.233043+00
15	20	129	5	Loud and clear sound	360° sound is amazing. Took it to the beach — waterproof works!	t	38	2026-07-21 21:29:01.233043+00
16	1	127	4	Great but pricey	Incredible device, but the price is hard to justify for everyone.	t	15	2026-08-02 21:29:30.01671+00
17	1	126	5	Worth every penny	Titanium build feels premium. Battery lasts all day easily.	t	22	2026-07-31 21:29:30.01671+00
18	1	125	5	Absolutely love it!	Best phone I have ever owned. Camera quality is insane.	t	45	2026-07-26 21:29:30.01671+00
19	2	128	4	Brilliant camera system	200MP shots are jaw-dropping. Zoom quality beats everything.	t	12	2026-08-01 21:29:30.01671+00
20	2	125	5	S-Pen is a game changer	The S-Pen integration is seamless. Productivity has skyrocketed.	t	18	2026-07-28 21:29:30.01671+00
21	4	129	5	Battery life is unreal	18 hours of real-world use. Perfect for travel and long work days.	t	25	2026-07-27 21:29:30.01671+00
22	4	126	5	Best laptop I have ever used	M3 chip is blazing fast. Fan barely ever spins. Display is stunning.	t	30	2026-07-24 21:29:30.01671+00
23	6	128	4	Comfortable for long sessions	Wear them for 6+ hours with no discomfort at all.	t	35	2026-07-22 21:29:30.01671+00
24	6	127	5	Noise cancelling is perfect	Blocks out everything. Great for open offices and commutes.	t	60	2026-07-16 21:29:30.01671+00
25	11	125	5	Beautiful dress!	Fits perfectly and the floral print is even more stunning in person.	t	28	2026-07-25 21:29:30.01671+00
26	14	129	4	Good but smells strong	Results are great but the initial scent is a bit much. Fades quickly.	t	19	2026-07-29 21:29:30.01671+00
27	14	126	5	Skin looks amazing	After 4 weeks my dark spots are visibly reduced. Love this serum.	t	42	2026-07-20 21:29:30.01671+00
28	16	127	5	Changed how I cook	I use this every day. Pressure cooking, slow cooking, everything.	t	55	2026-07-14 21:29:30.01671+00
29	19	128	5	Life-changing book	Read it in 2 days. Already seeing changes in my daily habits.	t	90	2026-07-01 21:29:30.01671+00
30	20	129	5	Loud and clear sound	360° sound is amazing. Took it to the beach — waterproof works!	t	38	2026-07-21 21:29:30.01671+00
31	1	127	4	Great but pricey	Incredible device, but the price is hard to justify for everyone.	t	15	2026-08-02 21:29:49.0062+00
32	1	126	5	Worth every penny	Titanium build feels premium. Battery lasts all day easily.	t	22	2026-07-31 21:29:49.0062+00
33	1	125	5	Absolutely love it!	Best phone I have ever owned. Camera quality is insane.	t	45	2026-07-26 21:29:49.0062+00
34	2	128	4	Brilliant camera system	200MP shots are jaw-dropping. Zoom quality beats everything.	t	12	2026-08-01 21:29:49.0062+00
35	2	125	5	S-Pen is a game changer	The S-Pen integration is seamless. Productivity has skyrocketed.	t	18	2026-07-28 21:29:49.0062+00
36	4	129	5	Battery life is unreal	18 hours of real-world use. Perfect for travel and long work days.	t	25	2026-07-27 21:29:49.0062+00
37	4	126	5	Best laptop I have ever used	M3 chip is blazing fast. Fan barely ever spins. Display is stunning.	t	30	2026-07-24 21:29:49.0062+00
38	6	128	4	Comfortable for long sessions	Wear them for 6+ hours with no discomfort at all.	t	35	2026-07-22 21:29:49.0062+00
39	6	127	5	Noise cancelling is perfect	Blocks out everything. Great for open offices and commutes.	t	60	2026-07-16 21:29:49.0062+00
40	11	125	5	Beautiful dress!	Fits perfectly and the floral print is even more stunning in person.	t	28	2026-07-25 21:29:49.0062+00
41	14	129	4	Good but smells strong	Results are great but the initial scent is a bit much. Fades quickly.	t	19	2026-07-29 21:29:49.0062+00
42	14	126	5	Skin looks amazing	After 4 weeks my dark spots are visibly reduced. Love this serum.	t	42	2026-07-20 21:29:49.0062+00
43	16	127	5	Changed how I cook	I use this every day. Pressure cooking, slow cooking, everything.	t	55	2026-07-14 21:29:49.0062+00
44	19	128	5	Life-changing book	Read it in 2 days. Already seeing changes in my daily habits.	t	90	2026-07-01 21:29:49.0062+00
45	20	129	5	Loud and clear sound	360° sound is amazing. Took it to the beach — waterproof works!	t	38	2026-07-21 21:29:49.0062+00
46	1	127	4	Great but pricey	Incredible device, but the price is hard to justify for everyone.	t	15	2026-08-02 21:30:15.955178+00
47	1	126	5	Worth every penny	Titanium build feels premium. Battery lasts all day easily.	t	22	2026-07-31 21:30:15.955178+00
48	1	125	5	Absolutely love it!	Best phone I have ever owned. Camera quality is insane.	t	45	2026-07-26 21:30:15.955178+00
49	2	128	4	Brilliant camera system	200MP shots are jaw-dropping. Zoom quality beats everything.	t	12	2026-08-01 21:30:15.955178+00
50	2	125	5	S-Pen is a game changer	The S-Pen integration is seamless. Productivity has skyrocketed.	t	18	2026-07-28 21:30:15.955178+00
51	4	129	5	Battery life is unreal	18 hours of real-world use. Perfect for travel and long work days.	t	25	2026-07-27 21:30:15.955178+00
52	4	126	5	Best laptop I have ever used	M3 chip is blazing fast. Fan barely ever spins. Display is stunning.	t	30	2026-07-24 21:30:15.955178+00
53	6	128	4	Comfortable for long sessions	Wear them for 6+ hours with no discomfort at all.	t	35	2026-07-22 21:30:15.955178+00
54	6	127	5	Noise cancelling is perfect	Blocks out everything. Great for open offices and commutes.	t	60	2026-07-16 21:30:15.955178+00
55	11	125	5	Beautiful dress!	Fits perfectly and the floral print is even more stunning in person.	t	28	2026-07-25 21:30:15.955178+00
56	14	129	4	Good but smells strong	Results are great but the initial scent is a bit much. Fades quickly.	t	19	2026-07-29 21:30:15.955178+00
57	14	126	5	Skin looks amazing	After 4 weeks my dark spots are visibly reduced. Love this serum.	t	42	2026-07-20 21:30:15.955178+00
58	16	127	5	Changed how I cook	I use this every day. Pressure cooking, slow cooking, everything.	t	55	2026-07-14 21:30:15.955178+00
59	19	128	5	Life-changing book	Read it in 2 days. Already seeing changes in my daily habits.	t	90	2026-07-01 21:30:15.955178+00
60	20	129	5	Loud and clear sound	360° sound is amazing. Took it to the beach — waterproof works!	t	38	2026-07-21 21:30:15.955178+00
61	1	127	4	Great but pricey	Incredible device, but the price is hard to justify for everyone.	t	15	2026-08-02 21:30:47.842001+00
62	1	126	5	Worth every penny	Titanium build feels premium. Battery lasts all day easily.	t	22	2026-07-31 21:30:47.842001+00
63	1	125	5	Absolutely love it!	Best phone I have ever owned. Camera quality is insane.	t	45	2026-07-26 21:30:47.842001+00
64	2	128	4	Brilliant camera system	200MP shots are jaw-dropping. Zoom quality beats everything.	t	12	2026-08-01 21:30:47.842001+00
65	2	125	5	S-Pen is a game changer	The S-Pen integration is seamless. Productivity has skyrocketed.	t	18	2026-07-28 21:30:47.842001+00
66	4	129	5	Battery life is unreal	18 hours of real-world use. Perfect for travel and long work days.	t	25	2026-07-27 21:30:47.842001+00
67	4	126	5	Best laptop I have ever used	M3 chip is blazing fast. Fan barely ever spins. Display is stunning.	t	30	2026-07-24 21:30:47.842001+00
68	6	128	4	Comfortable for long sessions	Wear them for 6+ hours with no discomfort at all.	t	35	2026-07-22 21:30:47.842001+00
69	6	127	5	Noise cancelling is perfect	Blocks out everything. Great for open offices and commutes.	t	60	2026-07-16 21:30:47.842001+00
70	11	125	5	Beautiful dress!	Fits perfectly and the floral print is even more stunning in person.	t	28	2026-07-25 21:30:47.842001+00
71	14	129	4	Good but smells strong	Results are great but the initial scent is a bit much. Fades quickly.	t	19	2026-07-29 21:30:47.842001+00
72	14	126	5	Skin looks amazing	After 4 weeks my dark spots are visibly reduced. Love this serum.	t	42	2026-07-20 21:30:47.842001+00
73	16	127	5	Changed how I cook	I use this every day. Pressure cooking, slow cooking, everything.	t	55	2026-07-14 21:30:47.842001+00
74	19	128	5	Life-changing book	Read it in 2 days. Already seeing changes in my daily habits.	t	90	2026-07-01 21:30:47.842001+00
75	20	129	5	Loud and clear sound	360° sound is amazing. Took it to the beach — waterproof works!	t	38	2026-07-21 21:30:47.842001+00
\.


--
-- Data for Name: seller_memberships; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.seller_memberships (id, seller_id, user_id, plan_id, plan_name, status, start_date, end_date, auto_renew, amount_paid, currency, payment_method, cancelled_at, created_at, updated_at) FROM stdin;
1	1	2	1	Starter	active	2026-07-02 20:04:56.925+00	2026-08-02 20:04:56.925+00	t	0	USD	wallet	\N	2026-07-02 20:04:56.926181+00	2026-07-02 20:04:56.926181+00
2	30	85	1	Starter	active	2026-07-02 20:06:57.152+00	2026-08-02 20:06:57.152+00	t	0	USD	wallet	\N	2026-07-02 20:06:57.152677+00	2026-07-02 20:06:57.152677+00
6	48	162	1	Starter	cancelled	2026-08-26 09:06:29.951+00	2026-09-26 09:06:29.951+00	t	0	USD	wallet	2026-08-26 09:06:37.532+00	2026-08-26 09:06:29.951958+00	2026-08-26 09:06:37.532+00
7	48	162	2	Basic	active	2026-08-26 09:06:37.533+00	2026-09-26 09:06:37.533+00	t	19.99	USD	wallet	\N	2026-08-26 09:06:37.534271+00	2026-08-26 09:06:37.534271+00
8	50	167	6	Free	active	2026-08-31 12:07:17.339+00	2026-10-01 12:07:17.339+00	t	0	USD	wallet	\N	2026-08-31 12:07:17.339967+00	2026-08-31 12:07:17.339967+00
\.


--
-- Data for Name: seller_reports; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.seller_reports (id, seller_id, reported_by_user_id, reason, details, status, admin_notes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: seller_reviews; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.seller_reviews (id, seller_id, user_id, rating, comment, created_at) FROM stdin;
\.


--
-- Data for Name: sellers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sellers (id, user_id, business_name, business_description, logo_url, banner_url, country_code, status, rating, review_count, total_sales, total_products, verified, membership_plan, stripe_customer_id, business_type, tax_id, joined_at, created_at, is_featured, affiliate_commission_rate, affiliate_enabled, documents, documents_status, documents_rejection_reason, documents_submitted_at, documents_reviewed_at) FROM stdin;
3	6	FashionForward Hub	Trendy clothing and accessories for all styles	https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&q=80	https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&q=80	FR	active	4	484	193	4	f	basic	\N	\N	\N	2026-06-27 12:41:16.563413+00	2026-06-27 12:41:16.563413+00	f	10	t	[]	approved	\N	\N	\N
4	7	HomeSmart Essentials	Quality home appliances and décor	https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=80	https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1200&q=80	DE	active	4.7	104	528	3	t	enterprise	\N	\N	\N	2026-06-27 12:41:16.570323+00	2026-06-27 12:41:16.570323+00	f	10	t	[]	approved	\N	\N	\N
5	8	SportsPeak Gear	Professional sports equipment and activewear	https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&q=80	https://images.unsplash.com/photo-1517649763962-0c623066013b?w=1200&q=80	AU	active	4.2	422	4530	3	t	basic	\N	\N	\N	2026-06-27 12:41:16.585289+00	2026-06-27 12:41:16.585289+00	f	10	t	[]	approved	\N	\N	\N
6	9	GlowUp Beauty Store	Luxury skincare, makeup, and wellness products	https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&q=80	https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1200&q=80	AE	active	4.6	305	2937	3	t	basic	\N	\N	\N	2026-06-27 12:41:16.591884+00	2026-06-27 12:41:16.591884+00	f	10	t	[]	approved	\N	\N	\N
7	10	FreshGrove Organics	Farm-fresh organic food and grocery items	https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80	https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1200&q=80	AU	active	4.8	45	4948	3	t	basic	\N	\N	\N	2026-06-27 12:41:16.598508+00	2026-06-27 12:41:16.598508+00	f	10	t	[]	approved	\N	\N	\N
8	11	LearnWise Books	Educational books, courses, and study materials	https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400&q=80	https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1200&q=80	SG	active	4.7	364	3866	3	f	basic	\N	\N	\N	2026-06-27 12:41:16.606191+00	2026-06-27 12:41:16.606191+00	f	10	t	[]	approved	\N	\N	\N
9	12	KidZone Toys	Safe and fun toys for all age groups	https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80	https://images.unsplash.com/photo-1530325553241-4af803f01b4e?w=1200&q=80	FR	active	3.5	15	3611	3	t	basic	\N	\N	\N	2026-06-27 12:41:16.612259+00	2026-06-27 12:41:16.612259+00	f	10	t	[]	approved	\N	\N	\N
10	13	MobileWorld Direct	Phones, tablets, and mobile accessories	https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&q=80	https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?w=1200&q=80	AE	active	4.7	98	3574	3	t	pro	\N	\N	\N	2026-06-27 12:41:16.617794+00	2026-06-27 12:41:16.617794+00	f	10	t	[]	approved	\N	\N	\N
11	14	DigitalDesk Hub	Laptops, monitors, and office tech	https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400&q=80	https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80	AE	active	3.5	102	1682	3	t	enterprise	\N	\N	\N	2026-06-27 12:41:16.624034+00	2026-06-27 12:41:16.624034+00	f	10	t	[]	approved	\N	\N	\N
12	15	SnapShot Pro	Cameras, lenses, and photography accessories	https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&q=80	https://images.unsplash.com/photo-1452780212461-64df7dfe2016?w=1200&q=80	DE	active	4.8	158	561	3	f	basic	\N	\N	\N	2026-06-27 12:41:16.629884+00	2026-06-27 12:41:16.629884+00	f	10	t	[]	approved	\N	\N	\N
13	16	UrbanThreads Co.	Men's streetwear and casual fashion	https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=400&q=80	https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=1200&q=80	FR	active	4.3	292	1115	3	t	pro	\N	\N	\N	2026-06-27 12:41:16.637+00	2026-06-27 12:41:16.637+00	f	10	t	[]	approved	\N	\N	\N
14	17	ElleParis Fashion	Women's luxury fashion and designer wear	https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80	https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1200&q=80	SG	active	3.7	94	1075	3	f	pro	\N	\N	\N	2026-06-27 12:41:16.642954+00	2026-06-27 12:41:16.642954+00	f	10	t	[]	approved	\N	\N	\N
15	18	CozyNest Furniture	Modern furniture for every room	https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80	https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1200&q=80	SG	active	4.4	393	4126	3	t	pro	\N	\N	\N	2026-06-27 12:41:16.651219+00	2026-06-27 12:41:16.651219+00	f	10	t	[]	approved	\N	\N	\N
16	19	PowerUp Accessories	Cables, chargers, and power banks	https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&q=80	https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1200&q=80	US	active	3.5	477	2514	3	t	basic	\N	\N	\N	2026-06-27 12:41:16.657578+00	2026-06-27 12:41:16.657578+00	f	10	t	[]	approved	\N	\N	\N
17	20	ActiveLife Sports	Fitness equipment, yoga, and outdoor gear	https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&q=80	https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=1200&q=80	AE	active	4.6	84	602	3	t	pro	\N	\N	\N	2026-06-27 12:41:16.663902+00	2026-06-27 12:41:16.663902+00	f	10	t	[]	approved	\N	\N	\N
18	21	PureSkin Lab	Dermatologist-tested skincare solutions	https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&q=80	https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1200&q=80	DE	active	4.3	72	943	3	t	basic	\N	\N	\N	2026-06-27 12:41:16.669907+00	2026-06-27 12:41:16.669907+00	f	10	t	[]	approved	\N	\N	\N
19	22	BrickWorld LEGO Store	LEGO sets for all ages and themes	https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400&q=80	https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?w=1200&q=80	SG	active	3.5	212	4236	3	t	pro	\N	\N	\N	2026-06-27 12:41:16.676671+00	2026-06-27 12:41:16.676671+00	f	10	t	[]	approved	\N	\N	\N
20	23	ReadRight Books	Physical books, eReaders, and digital content	https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&q=80	https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200&q=80	AU	active	5	34	376	3	t	basic	\N	\N	\N	2026-06-27 12:41:16.682433+00	2026-06-27 12:41:16.682433+00	f	10	t	[]	approved	\N	\N	\N
21	24	BrewMasters Coffee	Premium coffee, tea, and brewing equipment	https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&q=80	https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=1200&q=80	AE	active	4.6	441	2805	3	f	basic	\N	\N	\N	2026-06-27 12:41:16.688082+00	2026-06-27 12:41:16.688082+00	f	10	t	[]	approved	\N	\N	\N
22	75	Luxe Watch Gallery	Premium watches, luxury timepieces and accessories	https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80	https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=1200&q=80	US	active	4.5	85	320	3	t	pro	\N	\N	\N	2026-06-27 12:54:22.17899+00	2026-06-27 12:54:22.17899+00	f	10	t	[]	approved	\N	\N	\N
23	76	Green Planet Eco	Eco-friendly, sustainable, and organic lifestyle products	https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=400&q=80	https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=1200&q=80	US	active	4.5	85	320	3	t	pro	\N	\N	\N	2026-06-27 12:54:32.428008+00	2026-06-27 12:54:32.428008+00	f	10	t	[]	approved	\N	\N	\N
24	77	Pet Paradise Store	Everything for your pets - food, toys, and accessories	https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&q=80	https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=1200&q=80	US	active	4.5	85	320	3	t	pro	\N	\N	\N	2026-06-27 12:54:42.472633+00	2026-06-27 12:54:42.472633+00	f	10	t	[]	approved	\N	\N	\N
45	121	Auto Shop	\N	\N	\N	\N	active	0	0	0	0	t	\N	\N	\N	\N	2026-07-29 14:25:01.146952+00	2026-07-29 14:25:01.146952+00	f	10	t	[]	approved	\N	\N	\N
2	5	TechVault Pro	Premium electronics and gadgets from top brands	https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&q=80	https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200&q=80	US	active	4.8	114	3396	4	t	enterprise	\N	\N	\N	2026-06-27 12:41:16.555833+00	2026-06-27 12:41:16.555833+00	f	12	t	[]	approved	\N	\N	\N
30	85	API Test Co	\N	\N	\N	\N	active	0	0	0	0	f	starter	\N	\N	\N	2026-07-02 20:06:34.855968+00	2026-07-02 20:06:34.855968+00	f	10	t	[]	approved	\N	\N	\N
44	117	Acme Co	\N	\N	\N	\N	active	0	0	0	0	f	\N	\N	\N	\N	2026-07-29 11:56:27.88492+00	2026-07-29 11:56:27.88492+00	f	10	t	[]	approved	\N	\N	\N
1	2	Demo Seller Store	A demo seller store for testing	https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=400&q=80	https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&q=80	\N	active	0	0	0	0	t	starter	\N	\N	\N	2026-06-27 12:40:26.907708+00	2026-06-27 12:40:26.907708+00	f	10	t	[]	approved	\N	\N	\N
46	123	Ahmed Tech Store	Premium electronics and gadgets at unbeatable prices.	\N	\N	\N	active	4.7	0	0	0	t	\N	\N	\N	\N	2026-08-05 21:30:47.816269+00	2026-08-05 21:30:47.816269+00	f	10	t	[]	not_submitted	\N	\N	\N
47	124	Sara Fashion Hub	Trendy fashion and accessories for everyone.	\N	\N	\N	active	4.5	0	0	0	t	\N	\N	\N	\N	2026-08-05 21:30:47.816269+00	2026-08-05 21:30:47.816269+00	f	10	t	[]	not_submitted	\N	\N	\N
48	162	Agri Season Pvt.Ltd	\N	\N	\N	\N	active	0	0	0	0	t	basic	\N	\N	\N	2026-08-26 09:03:15.550923+00	2026-08-26 09:03:15.550923+00	f	10	t	[]	approved	\N	\N	\N
43	115	Acme Co	\N	\N	\N	\N	active	0	0	0	0	f	\N	\N	\N	\N	2026-07-29 11:56:00.441877+00	2026-07-29 11:56:00.441877+00	f	10	t	[]	approved	\N	\N	\N
41	105	Acme Supplies 43zDqH Co.	\N	\N	\N	\N	active	0	0	0	0	f	\N	\N	\N	\N	2026-07-02 22:55:52.957465+00	2026-07-02 22:55:52.957465+00	f	10	t	[]	approved	\N	\N	\N
51	172	Aspired Excellence 	\N	\N	\N	\N	active	0	0	0	0	f	\N	\N	\N	\N	2026-09-01 15:11:11.427597+00	2026-09-01 15:11:11.427597+00	f	10	t	[]	not_submitted	\N	\N	\N
49	165	Grouper logic 	\N	\N	\N	\N	active	0	0	0	0	t	\N	\N	\N	\N	2026-08-30 23:45:18.212762+00	2026-08-30 23:45:18.212762+00	f	10	t	[]	approved	\N	\N	\N
50	167	shopkper	\N	\N	\N	\N	active	0	0	0	0	t	free	\N	\N	\N	2026-08-31 12:05:00.248468+00	2026-08-31 12:05:00.248468+00	f	10	t	[]	approved	\N	\N	\N
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sessions (id, user_id, token, expires_at, created_at) FROM stdin;
1	1	889636f9401982f7a09698819eec797b6aea479d8dfad33974c1000db89fb9e2	2026-07-27 12:46:55.83+00	2026-06-27 12:46:55.831888+00
2	1	360a5a113c9d18323bc814f15c3015f6ce928b4751f161164f709b3f68cc2ce7	2026-07-27 12:47:46.722+00	2026-06-27 12:47:46.723059+00
3	1	614faed758043ad9eb2e5f048597ab636b4a00144cc919965e492102f7b60976	2026-07-27 14:09:10.551+00	2026-06-27 14:09:10.552201+00
4	1	6850d41179c36a6a1f15747a5d08a5bb61f2ea0b58660a7342963da7d5171af4	2026-07-27 14:09:17.71+00	2026-06-27 14:09:17.710974+00
5	1	6745c43b036cd885e056413b474aa5e25e11c048bce1edda783e6350989b5835	2026-07-27 14:18:28.603+00	2026-06-27 14:18:28.604541+00
6	3	1dc8945b799f3e65a7628cd49aadd703ccbaff5c9585de332c2b70ade3f8c2df	2026-07-27 15:14:58.637+00	2026-06-27 15:14:58.640336+00
7	3	280e46dd497ad753ca57e730fa22ea1d549213a084837c3a436b2c6123d54c07	2026-07-27 15:16:49.079+00	2026-06-27 15:16:49.080433+00
8	1	76486659eb071c037ce718d1565395819bab782bec5dcf416842a9a353aa46f2	2026-07-27 15:41:15.421+00	2026-06-27 15:41:15.421976+00
9	1	8e999940704b422b17db8b35ff239f994c0d6ff3602520a33c9ce5f3ff7a686a	2026-07-27 15:41:33.352+00	2026-06-27 15:41:33.353489+00
10	1	45d353a33fe650178d74325862177525be49be8dd8ab9f7e7494243b8811c36b	2026-07-27 18:49:59.737+00	2026-06-27 18:49:59.73792+00
11	1	9b63a17f38ce2e016c73c389b0d1770570003f1181f435ae68b8e3b7e53ed7b3	2026-07-27 22:15:55.928+00	2026-06-27 22:15:55.929752+00
12	1	81a191cd03305c4c64a8cd95f6f63e135b1534da2453dc5ff04c9e82fe434797	2026-07-27 22:16:06.183+00	2026-06-27 22:16:06.184156+00
13	2	f3088c1a52ce686c02ce6cf88045bc3cc1e5aaa19d27014532e548a2cd25c312	2026-07-29 10:21:36.28+00	2026-06-29 10:21:36.285202+00
14	1	262ef08839a0f2b1226bd6aad95e7465b10ff14a0f4fabd6ed61fbef11b3c10f	2026-07-29 10:21:49.102+00	2026-06-29 10:21:49.103428+00
15	2	81379666badc1d4131358cab08414d09546f1a149a551813e8811b8740802bcb	2026-07-29 10:22:05.821+00	2026-06-29 10:22:05.822242+00
16	1	549f421ad32e4dc87a496b53809317e4bc25b2e7175afe30ec14b4a98fd793b3	2026-07-29 11:49:43.358+00	2026-06-29 11:49:43.359632+00
17	1	c442bc1fe9ae15c5dc4ee32bb7c7cc524d7c422935c3737873ccf1713d9915fa	2026-07-29 11:50:04.755+00	2026-06-29 11:50:04.75626+00
18	1	47f325e38a2254fd781c88daab1afcebd75c251adfc2569848ad4116f8a3674e	2026-07-29 11:55:06.337+00	2026-06-29 11:55:06.338196+00
19	1	a587bf1e36f712776d6f8bc698fd79ef699d1396247ed37635f8ea5f2b5dba30	2026-07-29 12:09:14.64+00	2026-06-29 12:09:14.641493+00
20	1	c4455e1427f87285c822e1c1dbdf83cee1aa0842233834ededc486fda922c96b	2026-07-29 21:46:28.998+00	2026-06-29 21:46:28.999291+00
21	1	c9da133e14fdf864bb80b49a09ff19e2de22147b2b06a109f5591f0267d318d8	2026-07-29 21:48:33.546+00	2026-06-29 21:48:33.549431+00
22	2	41544dfbff77e1a92c0e098dd247d4c32438d866e168458c5a1c3c56bf890da3	2026-07-30 14:20:36.758+00	2026-06-30 14:20:36.760313+00
23	2	cc884f3c378a9a413b55a6d56350229083fee96ca991a106a0d75dde699fff5e	2026-07-30 14:22:19.53+00	2026-06-30 14:22:19.530947+00
24	2	e446cc612feef5fd65f7cb775f8d1525948dabbc48af12dc4347ed1add2e4709	2026-07-30 14:24:53.458+00	2026-06-30 14:24:53.458903+00
25	1	d6e4dcda1ae73bfb190697f5d9baabff632dd403f37c0029f5a13f8defe5e6c7	2026-07-30 14:57:40.252+00	2026-06-30 14:57:40.254395+00
26	1	da01c609886928bc7fe1326f74bf3aac58aa9cec4df66e5e4a368756d6d2ec36	2026-07-30 14:58:38.521+00	2026-06-30 14:58:38.522339+00
27	1	b5ed40f49df45009509eab8a6d458ef691e5d661d1bff55adf383294e7438c70	2026-07-30 15:44:54.58+00	2026-06-30 15:44:54.581581+00
28	1	f495183b846da5acc3a84d0d47c270e764d237acadca109ea3d7c2b36ded3cc3	2026-07-31 10:46:05.04+00	2026-07-01 10:46:05.04149+00
29	1	96be6e7ade57d293598a602883bc40618519faef4803cf42609fd98e4cb9e77d	2026-07-31 10:46:17.992+00	2026-07-01 10:46:17.993349+00
30	1	052227324c2fae2b1a4cdb7fed2bdbbf947e8e577d7d43a2517001cd89d38401	2026-07-31 10:48:07.661+00	2026-07-01 10:48:07.662885+00
31	1	33a9b225240acdc958ee2cb5b0d71464281db3cfae44a6b6c2be9c0f5e4a8e66	2026-07-31 10:54:53.239+00	2026-07-01 10:54:53.239927+00
32	1	55a9699ce05fbe3705280e213988851b5eece0550b4eba022ec33a66143762ba	2026-07-31 10:57:02.088+00	2026-07-01 10:57:02.088936+00
33	2	5817c47ec10b659848f3e14e3fbf5a70b823233e7f095a585e113e1cd85118f2	2026-07-31 12:37:55.65+00	2026-07-01 12:37:55.651904+00
34	2	ea87620c0e2c0cabc8f2f18ad9804018ede6269712e133389c3d0630a92d18c2	2026-07-31 12:38:31.598+00	2026-07-01 12:38:31.599346+00
35	2	c2cb65887ea63b64c14e92177b73d8a7725d86e5b72a5d6937f7b991c3cd8247	2026-07-31 12:40:20.979+00	2026-07-01 12:40:20.980176+00
36	2	ef4cdfa076d95b02eee2ffc2bbc74add0f9c90a3071993720bcff599ec9ca13e	2026-07-31 12:41:40.904+00	2026-07-01 12:41:40.904845+00
37	2	7a2df806f0a01b291e2232b0d6151a3540267024a3c9f5e4ffd3188406a1425b	2026-07-31 12:49:08.174+00	2026-07-01 12:49:08.1754+00
38	1	fbc303e8de131b348a949cf6b16c998c360af24358874d407a258efec7ee9d82	2026-07-31 12:49:08.56+00	2026-07-01 12:49:08.560614+00
39	1	5173c7d141447dc820d05778daa5ce8020491875695bd19e98d3b602ed55a1ee	2026-07-31 12:49:18.038+00	2026-07-01 12:49:18.039719+00
40	2	ff16ca58555401315c6e54081c9d20ecca2744479f63e72d5f3a6b7c12ee12fd	2026-07-31 12:49:18.085+00	2026-07-01 12:49:18.085916+00
41	1	d1a59ac06d85e83ccf0d27460ea89e0570e13bc80956d151e5fce37f89060a96	2026-07-31 12:50:43.4+00	2026-07-01 12:50:43.400746+00
42	1	4957521bbb458a4abe74d0dbac743874bdbe5fccb563c7e4fc6bd48c6957067c	2026-07-31 22:22:23.43+00	2026-07-01 22:22:23.431003+00
43	1	f2eb1e8692ebccb3249959f823f29198b1576cc9f3a024a02583f08567361b50	2026-07-31 22:23:32.881+00	2026-07-01 22:23:32.881511+00
44	1	8dbb58b1598f25773242c36e58b3b24bab6bdb2bc20ffab87afa3eab431074e2	2026-08-01 15:19:52.736+00	2026-07-02 15:19:52.738276+00
45	3	b10f8dbf6b5853f705dad69cc91641ca7f287aa09e63b2cb3667a285f3d3d1ec	2026-08-01 18:38:48.058+00	2026-07-02 18:38:48.059098+00
46	3	2ed257f8780b632d0add3a92a47525cf1efddaeeb8a8034fa69ad87234ec8a36	2026-08-01 18:43:38.039+00	2026-07-02 18:43:38.041043+00
47	1	0ac862f786e0b14d9a61890671160cc90ebe55727ee06f8fa0bd1ac4651aa203	2026-08-01 18:44:52.914+00	2026-07-02 18:44:52.914697+00
48	3	ea4dd37b666b85b41566b5b8571bad724e76d1af97cc179cd6c400374258c975	2026-08-01 18:46:21.368+00	2026-07-02 18:46:21.370353+00
49	4	d6bca46d1c45a7775f6e5c40f4bb2a51dc9be6c90fc5cd335f69796f748ac20f	2026-08-01 18:51:08.488+00	2026-07-02 18:51:08.489369+00
50	1	5ac4d4bea48099ea2cf3d8ce33ca83d1e06e7d879399c9d5093e237547c5a17a	2026-08-01 19:43:00.524+00	2026-07-02 19:43:00.525193+00
52	1	71756b53625345ffba43eaed5749ad0f605ec784ef2bccee31dc1f31baccc4fa	2026-08-01 19:49:32.535+00	2026-07-02 19:49:32.536104+00
53	1	2913de4c6e7a8f037caea03e2b764cce0815e739d47693e980ae97de1566a670	2026-08-01 19:56:31.795+00	2026-07-02 19:56:31.796576+00
55	1	8c6ffbb456026a1f353e8729e56a7796096c264f579e5eeab61db1cf24b493ee	2026-08-01 20:03:01.057+00	2026-07-02 20:03:01.058112+00
56	2	491e0372dd13e8807ad6c8839d1823ea4e98cab9269a0cf228976f133c3322e5	2026-08-01 20:04:38.13+00	2026-07-02 20:04:38.131001+00
57	1	af79752d55f9054f1d3cb969c7b2f0abe5383cbf460753527da05a4d511cbaed	2026-08-01 20:06:42.18+00	2026-07-02 20:06:42.181595+00
58	1	04f5100925f28c3d12954dbe88fd8eed15df12a656c102776d60d5f42f4e5b34	2026-08-01 20:06:56.674+00	2026-07-02 20:06:56.674971+00
59	85	b60767bef5c8898033f7915ef11f4c96068f8677d2e3581b5f676efdeb9cf880	2026-08-01 20:06:56.879+00	2026-07-02 20:06:56.879969+00
60	85	3f485c8eb6c390e37b372e627c61f75f818e96769168ce092d6811ea9e3fe30a	2026-08-01 20:08:45.119+00	2026-07-02 20:08:45.120125+00
61	85	62476f4f627e7741da3ee599af6ecc63b347e7b3350e234874d04ecb9ef6fce3	2026-08-01 20:10:58.393+00	2026-07-02 20:10:58.394953+00
62	1	547b7e9613b9d3bc424ed48cbb8eeb031acda940bb8d6f3cd41f59e91bc0fc2e	2026-08-01 20:14:35.529+00	2026-07-02 20:14:35.530725+00
63	1	09ab3ba4e7fc9275c163b98b1091347fc8906cbdb4d2f958edfc1863036a7329	2026-08-01 20:16:35.608+00	2026-07-02 20:16:35.610794+00
64	1	dc58a8000613bfe8f935c551a7c26c6ce3b7f22b34c0624cde21047e1693f49e	2026-08-01 20:16:42.807+00	2026-07-02 20:16:42.808161+00
76	1	4837be7ff61ee86d45a53f53517507444ac0836a25d040a9d127b6bb782fe330	2026-08-01 22:06:28.765+00	2026-07-02 22:06:28.765818+00
84	1	f60f9c5594ba4688953e151d2faf5b4efbfbae2904ac09371ba962bac2da592c	2026-08-01 23:08:10.613+00	2026-07-02 23:08:10.614167+00
85	1	53fc59bcb1225014e63d2ec14108c4c3752037dd98a0c7a68e8a3511f8cfc8ed	2026-08-01 23:08:35.891+00	2026-07-02 23:08:35.891758+00
86	2	e0881fd9292fdebe7e4c980fecb22a10baeeacd8a0648f18133783d74f448ccb	2026-08-01 23:10:18.348+00	2026-07-02 23:10:18.348702+00
87	4	a12ae58f1b264f0b695dc8a9c2808cd4b196d43f8e55aebe34695427024ab40c	2026-08-01 23:10:18.4+00	2026-07-02 23:10:18.400453+00
88	3	a74b748711585e18e8070322c0a0bf017ce699f67cd7708c7e1cdf7d5455dbcb	2026-08-01 23:10:18.41+00	2026-07-02 23:10:18.410703+00
89	1	ee2399ad14370232f694d221525e947f6ab878644726a3567b7d2be4d8c205e9	2026-08-02 15:44:35.788+00	2026-07-03 15:44:35.789657+00
90	1	9b4704526ca50ceea9aae319fd67bfee6d20edd134bcee7748a5c72776d6c716	2026-08-02 16:58:14.671+00	2026-07-03 16:58:14.672526+00
91	1	46a862a19d2391384bbaf3ce34cb5d95499068f250b06381e939fa9d65c37a45	2026-08-02 17:00:39.048+00	2026-07-03 17:00:39.049843+00
92	1	45d60e72c45ac26e6b184928c86e26105c817c70da089a34c4a743cb41ce5b09	2026-08-02 22:02:55.239+00	2026-07-03 22:02:55.241377+00
93	1	0a029dec0b5fa86e50dc7ebbbd04efc94699dccd27e704ef08358646103a7329	2026-08-02 22:03:07.85+00	2026-07-03 22:03:07.851458+00
94	1	35998a725a60a38e1177d1e596fe68d5df591b3702649e834480cb389a18fb31	2026-08-02 22:06:35.125+00	2026-07-03 22:06:35.126999+00
95	1	28fcc1bc4dbd0fe22965b1f7ddb6aeb300e17dfe5df00148f02af7815bc6dd9f	2026-08-03 19:39:56.436+00	2026-07-04 19:39:56.437949+00
96	1	00f34344fdc1d4967d7edbcb16036d637843d21ccd9929363da8bcadf2160fd0	2026-08-03 19:40:07.029+00	2026-07-04 19:40:07.03024+00
97	1	4ae40b373c72951912ee0da19b44f23505cbb0102a498ee785212cda7e7519e2	2026-08-03 19:42:50.35+00	2026-07-04 19:42:50.352302+00
98	1	74fe81c563ffd7ba073888a1e6c6749ec0fe8387e5272eabc63c25bebedebb8f	2026-08-03 21:43:58.201+00	2026-07-04 21:43:58.203312+00
99	1	98332a72e7ecf9a1ad5008d65e0637ef6701dceca1b81ed2f6755d7ce20e9084	2026-08-13 12:36:34.69+00	2026-07-14 12:36:34.691424+00
100	1	6afc4418f0ac01224cbc9e0c1b42e3423249f28bbaab3c56205026dc974b877b	2026-08-13 12:36:46.557+00	2026-07-14 12:36:46.557561+00
102	1	75bc915c6c57b5bb6e0c37f21ba762200380a98abc0fedb7ee500f6128794b14	2026-08-19 13:19:35.245+00	2026-07-20 13:19:35.245514+00
105	1	afed9f96c73dd0829a2adf9a74713fa1fae88eb0bf076d10d9a59817a444c971	2026-08-20 00:05:29.217+00	2026-07-21 00:05:29.217507+00
106	1	4b0f06b34d47c6704f217cbc1ce28872156174a97bca1339ff091df3ad472614	2026-08-20 00:16:39.289+00	2026-07-21 00:16:39.290614+00
107	1	2d907bdaf57597e92b7d50f1ce9a0173af0382f6fd3dc3d504688013ea3e633c	2026-08-20 00:17:47.425+00	2026-07-21 00:17:47.426145+00
108	1	15e8910fe05a1d046b774e81079e4a973872f4327e01c7bbf2a5ab36c5feb6bb	2026-08-22 20:12:55.368+00	2026-07-23 20:12:55.369742+00
109	1	798d62df36a2e4ae244b95d33ea028681947b1e5d9f70a85b952816332c00839	2026-08-22 20:19:13.911+00	2026-07-23 20:19:13.912935+00
110	1	c83ab4eee556999f72f2a4005663aa72325321bdc1847bd7c878ab69690ff333	2026-08-22 20:19:46.003+00	2026-07-23 20:19:46.004835+00
111	1	1c2277452f7b4bc452479fcdf8360fa1bcd6b6c39899e933d9e0f9e2b982138e	2026-08-22 20:20:06.647+00	2026-07-23 20:20:06.648201+00
112	1	661249e589379e97e475edf7de3a121c5fc4727585ac57c650ed28ba4dbca711	2026-08-22 20:40:45.059+00	2026-07-23 20:40:45.060695+00
113	1	166f712b325d54b10018b595d1430a5fce5e79f36810bb6bb949eea3045b38d8	2026-08-22 20:41:37.659+00	2026-07-23 20:41:37.660584+00
114	4	4be830ee2d2c5c367dc8265efa7f4536a96586b65ad561dac7e61972bfecb095	2026-08-25 14:22:44.326+00	2026-07-26 14:22:44.327636+00
115	4	ac6d1c49e5cbb44d1304314d7bf06668363cb5ce85c27d32ff22e16f9fc84710	2026-08-25 14:45:47.075+00	2026-07-26 14:45:47.076996+00
116	4	387839c8624297b18e0dab25ff97ca8d068cccdbb7511b0725ea6a375e131b01	2026-08-25 14:45:57.192+00	2026-07-26 14:45:57.193671+00
117	1	c2f983e220f70b3210ac21ab39c9a3f70ef27dc8cd8dc13c0d0ceebfb8e0d459	2026-08-28 11:47:00.834+00	2026-07-29 11:47:00.835742+00
118	114	e5d6725bd9d9ca856bde1f187023da9a20cc7c58cf109c37d2254b8f5ba18c03	2026-08-28 11:55:30.037+00	2026-07-29 11:55:30.037748+00
119	118	44cb72dc64b8200f7f70fcd069357254f2249c6f1b62bf1eca06072f9d213308	2026-08-28 11:56:28.129+00	2026-07-29 11:56:28.12957+00
120	1	4bf272ec3e5b035796a4afcbbc77bfa1fd98130643ef555207a0331e40340718	2026-08-28 12:42:18.617+00	2026-07-29 12:42:18.618475+00
121	1	9f5ed0f91db54b20ca406be087d6d0e11bb88f770a963efb44260d2817f96cc8	2026-08-28 12:58:14.795+00	2026-07-29 12:58:14.796772+00
122	1	741fe696373caa2f83df1db2a9170184dd12d07c259e9d9844d1a0e0461b5e6b	2026-08-28 14:25:00.963+00	2026-07-29 14:25:00.964406+00
123	120	aa09376c9094bceff37f9dddf4af96e801360547569a48b02e3acbde16e10e5b	2026-08-28 14:25:01.166+00	2026-07-29 14:25:01.166417+00
124	5	7487e1bf7842666c8d3d4e03517875ab0457eda0d3cbc00e16692f739a6b6905	2026-07-29 17:07:05.81241+00	2026-07-29 16:07:05.81241+00
125	4	f9c387e78ce4f52511a2b495686f4a7d89044c746a90716ef98f3da361dfed22	2026-08-29 16:52:55.732+00	2026-07-30 16:52:55.733281+00
126	1	68f83b0cbedded6a1ae0be5b724b8da17429d1441fbe8c8e5a1f7e37143dc5a9	2026-09-04 20:47:23.479+00	2026-08-05 20:47:23.482539+00
127	162	7456c03c6ffa4132928c6c2d236da43867afe947c707e89ef9e1eca3b687f600	2026-09-25 09:05:37.655+00	2026-08-26 09:05:37.655507+00
128	1	d38853e61f26315bfa00e29b083cf37ab0cce3c513fe957cc4caf44416f00089	2026-09-25 13:47:30.622+00	2026-08-26 13:47:30.62315+00
129	162	f41fe77ad1b6e3ca30d9c3aa97f34b3b7480efcd0a519b5d3e2690691c49a49b	2026-09-30 12:03:28.008+00	2026-08-31 12:03:28.009066+00
130	166	11f5edec0d144ebb8186e1f69bedd0ea776ca9e7f63d697cd62c9b3d42652f7d	2026-09-30 12:04:18.183+00	2026-08-31 12:04:18.183325+00
131	167	8a53a26010c47d15cfa316dbd33668217c6cd0fefa41545f33d0fe4c48682c3b	2026-09-30 12:05:10.91+00	2026-08-31 12:05:10.91094+00
132	1	76b9e6fcca9d9592855389928142cbe325db2c4815a316b4754411935b60de9d	2026-09-30 12:10:19.947+00	2026-08-31 12:10:19.94824+00
133	168	032fe5d9fd5a5c53a97e3622747b0e12533b9d76db2cda53340716398d427525	2026-09-30 12:16:59.821+00	2026-08-31 12:16:59.822251+00
134	171	9f0bab9ecd8ebb21df2a7241c8422c7de846cf8c0c476938c75a94a8e8df7baf	2026-09-30 12:30:36.975+00	2026-08-31 12:30:36.975884+00
135	166	55178ce8cb95cf44db2579917b9ec4c50f3e0c73efecd8df7e643b8a9c9b9951	2026-09-30 12:32:54.126+00	2026-08-31 12:32:54.126565+00
136	167	ad3a7bfe0800519e698361f51c5be5c79ba4b15ec24c36e1edfae97429ee3abd	2026-09-30 12:33:06.009+00	2026-08-31 12:33:06.009677+00
137	168	935f1545510f2ffe5f18d0fbc251a36b56952df985029c6baa19fe846817085f	2026-10-01 16:03:41.675+00	2026-09-01 16:03:41.675412+00
138	1	f78d63bd8c6fd0e486fea0076639f9180d53001f867b78536f442607a6dfe82d	2026-10-02 21:30:30.711+00	2026-09-02 21:30:30.712244+00
139	1	ca9599253e3fcb823e81385ffacc7fb226b8148ed1906a91df29deae0db018e8	2026-10-11 11:49:50.486+00	2026-09-11 11:49:50.505141+00
140	1	5b4dbd191cd5ef969b957649142454e3a37388adfd637caf12d34f3c020a87d7	2026-10-13 08:39:50.329+00	2026-09-13 08:39:50.330282+00
141	1	198cacdb3e26139e35ea40d7cba987d136d4ef8b90647927e813335657527531	2026-10-20 06:17:01.971+00	2026-09-20 06:17:01.975635+00
142	1	c49104a1bda0bdd4aecc4df33efeed3b30fe08de12bf29081465909aaef54b1b	2027-01-09 14:54:29.902+00	2026-12-10 14:54:29.903632+00
\.


--
-- Data for Name: shipping_methods; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.shipping_methods (id, zone_id, name, description, carrier, price, estimated_days_min, estimated_days_max, is_free_above, is_active, created_at, updated_at) FROM stdin;
1	1	Economy Shipping	Budget-friendly untracked delivery	PostNL	1.99	14	30	\N	t	2026-08-05 21:29:01.221482+00	2026-08-05 21:29:01.221482+00
2	1	Standard Shipping	Regular tracked delivery worldwide	DHL	4.99	7	14	75	t	2026-08-05 21:29:01.221482+00	2026-08-05 21:29:01.221482+00
3	2	Overnight Delivery	Next business day guaranteed delivery	UPS	19.99	1	1	\N	t	2026-08-05 21:29:01.221482+00	2026-08-05 21:29:01.221482+00
4	2	Express Shipping	Fast priority delivery in 2-4 days	FedEx	9.99	2	4	\N	t	2026-08-05 21:29:01.221482+00	2026-08-05 21:29:01.221482+00
5	1	Economy Shipping	Budget-friendly untracked delivery	PostNL	1.99	14	30	\N	t	2026-08-05 21:29:30.011937+00	2026-08-05 21:29:30.011937+00
6	1	Standard Shipping	Regular tracked delivery worldwide	DHL	4.99	7	14	75	t	2026-08-05 21:29:30.011937+00	2026-08-05 21:29:30.011937+00
7	2	Overnight Delivery	Next business day guaranteed delivery	UPS	19.99	1	1	\N	t	2026-08-05 21:29:30.011937+00	2026-08-05 21:29:30.011937+00
8	2	Express Shipping	Fast priority delivery in 2-4 days	FedEx	9.99	2	4	\N	t	2026-08-05 21:29:30.011937+00	2026-08-05 21:29:30.011937+00
9	3	Economy Shipping	Budget-friendly untracked delivery	PostNL	1.99	14	30	\N	t	2026-08-05 21:29:30.011937+00	2026-08-05 21:29:30.011937+00
10	3	Standard Shipping	Regular tracked delivery worldwide	DHL	4.99	7	14	75	t	2026-08-05 21:29:30.011937+00	2026-08-05 21:29:30.011937+00
11	4	Overnight Delivery	Next business day guaranteed delivery	UPS	19.99	1	1	\N	t	2026-08-05 21:29:30.011937+00	2026-08-05 21:29:30.011937+00
12	4	Express Shipping	Fast priority delivery in 2-4 days	FedEx	9.99	2	4	\N	t	2026-08-05 21:29:30.011937+00	2026-08-05 21:29:30.011937+00
13	1	Economy Shipping	Budget-friendly untracked delivery	PostNL	1.99	14	30	\N	t	2026-08-05 21:29:49.001561+00	2026-08-05 21:29:49.001561+00
14	1	Standard Shipping	Regular tracked delivery worldwide	DHL	4.99	7	14	75	t	2026-08-05 21:29:49.001561+00	2026-08-05 21:29:49.001561+00
15	2	Overnight Delivery	Next business day guaranteed delivery	UPS	19.99	1	1	\N	t	2026-08-05 21:29:49.001561+00	2026-08-05 21:29:49.001561+00
16	2	Express Shipping	Fast priority delivery in 2-4 days	FedEx	9.99	2	4	\N	t	2026-08-05 21:29:49.001561+00	2026-08-05 21:29:49.001561+00
17	3	Economy Shipping	Budget-friendly untracked delivery	PostNL	1.99	14	30	\N	t	2026-08-05 21:29:49.001561+00	2026-08-05 21:29:49.001561+00
18	3	Standard Shipping	Regular tracked delivery worldwide	DHL	4.99	7	14	75	t	2026-08-05 21:29:49.001561+00	2026-08-05 21:29:49.001561+00
19	4	Overnight Delivery	Next business day guaranteed delivery	UPS	19.99	1	1	\N	t	2026-08-05 21:29:49.001561+00	2026-08-05 21:29:49.001561+00
20	4	Express Shipping	Fast priority delivery in 2-4 days	FedEx	9.99	2	4	\N	t	2026-08-05 21:29:49.001561+00	2026-08-05 21:29:49.001561+00
21	5	Economy Shipping	Budget-friendly untracked delivery	PostNL	1.99	14	30	\N	t	2026-08-05 21:29:49.001561+00	2026-08-05 21:29:49.001561+00
22	5	Standard Shipping	Regular tracked delivery worldwide	DHL	4.99	7	14	75	t	2026-08-05 21:29:49.001561+00	2026-08-05 21:29:49.001561+00
23	6	Overnight Delivery	Next business day guaranteed delivery	UPS	19.99	1	1	\N	t	2026-08-05 21:29:49.001561+00	2026-08-05 21:29:49.001561+00
24	6	Express Shipping	Fast priority delivery in 2-4 days	FedEx	9.99	2	4	\N	t	2026-08-05 21:29:49.001561+00	2026-08-05 21:29:49.001561+00
25	1	Economy Shipping	Budget-friendly untracked delivery	PostNL	1.99	14	30	\N	t	2026-08-05 21:30:15.933769+00	2026-08-05 21:30:15.933769+00
26	1	Standard Shipping	Regular tracked delivery worldwide	DHL	4.99	7	14	75	t	2026-08-05 21:30:15.933769+00	2026-08-05 21:30:15.933769+00
27	2	Overnight Delivery	Next business day guaranteed delivery	UPS	19.99	1	1	\N	t	2026-08-05 21:30:15.933769+00	2026-08-05 21:30:15.933769+00
28	2	Express Shipping	Fast priority delivery in 2-4 days	FedEx	9.99	2	4	\N	t	2026-08-05 21:30:15.933769+00	2026-08-05 21:30:15.933769+00
29	3	Economy Shipping	Budget-friendly untracked delivery	PostNL	1.99	14	30	\N	t	2026-08-05 21:30:15.933769+00	2026-08-05 21:30:15.933769+00
30	3	Standard Shipping	Regular tracked delivery worldwide	DHL	4.99	7	14	75	t	2026-08-05 21:30:15.933769+00	2026-08-05 21:30:15.933769+00
31	4	Overnight Delivery	Next business day guaranteed delivery	UPS	19.99	1	1	\N	t	2026-08-05 21:30:15.933769+00	2026-08-05 21:30:15.933769+00
32	4	Express Shipping	Fast priority delivery in 2-4 days	FedEx	9.99	2	4	\N	t	2026-08-05 21:30:15.933769+00	2026-08-05 21:30:15.933769+00
33	5	Economy Shipping	Budget-friendly untracked delivery	PostNL	1.99	14	30	\N	t	2026-08-05 21:30:15.933769+00	2026-08-05 21:30:15.933769+00
34	5	Standard Shipping	Regular tracked delivery worldwide	DHL	4.99	7	14	75	t	2026-08-05 21:30:15.933769+00	2026-08-05 21:30:15.933769+00
35	6	Overnight Delivery	Next business day guaranteed delivery	UPS	19.99	1	1	\N	t	2026-08-05 21:30:15.933769+00	2026-08-05 21:30:15.933769+00
36	6	Express Shipping	Fast priority delivery in 2-4 days	FedEx	9.99	2	4	\N	t	2026-08-05 21:30:15.933769+00	2026-08-05 21:30:15.933769+00
37	7	Economy Shipping	Budget-friendly untracked delivery	PostNL	1.99	14	30	\N	t	2026-08-05 21:30:15.933769+00	2026-08-05 21:30:15.933769+00
38	7	Standard Shipping	Regular tracked delivery worldwide	DHL	4.99	7	14	75	t	2026-08-05 21:30:15.933769+00	2026-08-05 21:30:15.933769+00
39	8	Overnight Delivery	Next business day guaranteed delivery	UPS	19.99	1	1	\N	t	2026-08-05 21:30:15.933769+00	2026-08-05 21:30:15.933769+00
40	8	Express Shipping	Fast priority delivery in 2-4 days	FedEx	9.99	2	4	\N	t	2026-08-05 21:30:15.933769+00	2026-08-05 21:30:15.933769+00
41	1	Economy Shipping	Budget-friendly untracked delivery	PostNL	1.99	14	30	\N	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
42	1	Standard Shipping	Regular tracked delivery worldwide	DHL	4.99	7	14	75	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
43	2	Overnight Delivery	Next business day guaranteed delivery	UPS	19.99	1	1	\N	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
44	2	Express Shipping	Fast priority delivery in 2-4 days	FedEx	9.99	2	4	\N	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
45	3	Economy Shipping	Budget-friendly untracked delivery	PostNL	1.99	14	30	\N	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
46	3	Standard Shipping	Regular tracked delivery worldwide	DHL	4.99	7	14	75	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
47	4	Overnight Delivery	Next business day guaranteed delivery	UPS	19.99	1	1	\N	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
48	4	Express Shipping	Fast priority delivery in 2-4 days	FedEx	9.99	2	4	\N	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
49	5	Economy Shipping	Budget-friendly untracked delivery	PostNL	1.99	14	30	\N	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
50	5	Standard Shipping	Regular tracked delivery worldwide	DHL	4.99	7	14	75	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
51	6	Overnight Delivery	Next business day guaranteed delivery	UPS	19.99	1	1	\N	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
52	6	Express Shipping	Fast priority delivery in 2-4 days	FedEx	9.99	2	4	\N	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
53	7	Economy Shipping	Budget-friendly untracked delivery	PostNL	1.99	14	30	\N	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
54	7	Standard Shipping	Regular tracked delivery worldwide	DHL	4.99	7	14	75	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
55	8	Overnight Delivery	Next business day guaranteed delivery	UPS	19.99	1	1	\N	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
56	8	Express Shipping	Fast priority delivery in 2-4 days	FedEx	9.99	2	4	\N	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
57	9	Economy Shipping	Budget-friendly untracked delivery	PostNL	1.99	14	30	\N	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
58	9	Standard Shipping	Regular tracked delivery worldwide	DHL	4.99	7	14	75	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
59	10	Overnight Delivery	Next business day guaranteed delivery	UPS	19.99	1	1	\N	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
60	10	Express Shipping	Fast priority delivery in 2-4 days	FedEx	9.99	2	4	\N	t	2026-08-05 21:30:47.832366+00	2026-08-05 21:30:47.832366+00
\.


--
-- Data for Name: shipping_zones; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.shipping_zones (id, name, description, countries, is_active, created_at, updated_at) FROM stdin;
1	Worldwide	Ships to all countries globally	["US", "GB", "CA", "AU", "DE", "FR", "AE", "PK", "IN", "SA"]	t	2026-08-05 21:29:01.216905+00	2026-08-05 21:29:01.216905+00
2	Express Regions	Fast shipping to select regions only	["US", "GB", "CA", "AU", "DE"]	t	2026-08-05 21:29:01.216905+00	2026-08-05 21:29:01.216905+00
3	Worldwide	Ships to all countries globally	["US", "GB", "CA", "AU", "DE", "FR", "AE", "PK", "IN", "SA"]	t	2026-08-05 21:29:30.007681+00	2026-08-05 21:29:30.007681+00
4	Express Regions	Fast shipping to select regions only	["US", "GB", "CA", "AU", "DE"]	t	2026-08-05 21:29:30.007681+00	2026-08-05 21:29:30.007681+00
5	Worldwide	Ships to all countries globally	["US", "GB", "CA", "AU", "DE", "FR", "AE", "PK", "IN", "SA"]	t	2026-08-05 21:29:48.998224+00	2026-08-05 21:29:48.998224+00
6	Express Regions	Fast shipping to select regions only	["US", "GB", "CA", "AU", "DE"]	t	2026-08-05 21:29:48.998224+00	2026-08-05 21:29:48.998224+00
7	Worldwide	Ships to all countries globally	["US", "GB", "CA", "AU", "DE", "FR", "AE", "PK", "IN", "SA"]	t	2026-08-05 21:30:15.930816+00	2026-08-05 21:30:15.930816+00
8	Express Regions	Fast shipping to select regions only	["US", "GB", "CA", "AU", "DE"]	t	2026-08-05 21:30:15.930816+00	2026-08-05 21:30:15.930816+00
9	Worldwide	Ships to all countries globally	["US", "GB", "CA", "AU", "DE", "FR", "AE", "PK", "IN", "SA"]	t	2026-08-05 21:30:47.830086+00	2026-08-05 21:30:47.830086+00
10	Express Regions	Fast shipping to select regions only	["US", "GB", "CA", "AU", "DE"]	t	2026-08-05 21:30:47.830086+00	2026-08-05 21:30:47.830086+00
\.


--
-- Data for Name: site_settings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.site_settings (id, site_name, tagline, logo_type, logo_text, logo_image_url, footer_logo_image_url, favicon_url, social_facebook, social_instagram, social_twitter, social_youtube, social_tiktok, social_linkedin, social_whatsapp, support_email, google_analytics_id, google_tag_manager_id, theme, tax_enabled, stripe_enabled, paypal_enabled, paypal_client_id, paypal_client_secret, paypal_mode, bank_transfer_enabled, bank_transfer_instructions, geo_ip_detection_enabled, twilio_account_sid, twilio_auth_token, twilio_sms_from, twilio_whatsapp_from, twilio_sms_enabled, twilio_whatsapp_enabled, b2b_module_enabled, b2b_min_moq, b2b_commission_rate, updated_at, affiliate_withdrawal_fee_percent, affiliate_minimum_payout, verification_enabled, verification_method) FROM stdin;
main	NekSell	Your Global Marketplace	text	NekSell	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	support@neksell.com	\N	\N	flame	t	t	f	\N	\N	sandbox	t	\N	f	\N	\N	\N	\N	f	f	t	1	5	2026-08-05 21:30:47.797258+00	2	100	f	email
default		Multi-vendor marketplace	image	NekSell	/api/uploads/1782564437748-o7iq4p0hur.jpg	/api/uploads/1788179496726-7ce3c9ce9c.jpg	\N	\N	\N	\N	\N	\N	\N	\N	support@neksell.com	\N	\N	neksell	t	f	f	\N	\N	sandbox	t	\N	f	admin@marketgo.com	AdminPass123!	\N	\N	f	f	t	50	5	2026-09-26 19:33:51.435+00	2	100	f	email
\.


--
-- Data for Name: support_tickets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.support_tickets (id, user_id, subject, message, status, priority, category, admin_reply, replied_at, created_at, updated_at, recipient_type, seller_id, seller_reply, seller_replied_at, sender_role, broadcast_to) FROM stdin;
1	2	Test ticket	Testing support system	open	medium	general	\N	\N	2026-07-01 12:38:45.116329+00	2026-07-01 12:38:45.116329+00	admin	\N	\N	\N	seller	\N
3	2	Thread test	Hello, I need help with my listings.	in_progress	medium	products	Hi! I can help with your listings.	2026-07-01 12:49:18.114+00	2026-07-01 12:49:08.345795+00	2026-07-01 12:49:18.179+00	admin	\N	\N	\N	seller	\N
2	2	we are getting following error	please check this issue	closed	medium	general	\N	\N	2026-07-01 12:43:02.062442+00	2026-07-01 12:50:55.586+00	admin	\N	\N	\N	seller	\N
4	162	how to active my account	this is test message	in_progress	medium	general	sure, we activated your account now	2026-08-26 14:03:10.24+00	2026-08-26 13:41:21.97809+00	2026-08-26 14:03:10.24+00	admin	\N	\N	\N	seller	\N
\.


--
-- Data for Name: tax_rates; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.tax_rates (id, name, rate, region, is_active, applies_to_shipping, created_at) FROM stdin;
\.


--
-- Data for Name: ticket_messages; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.ticket_messages (id, ticket_id, user_id, sender_role, sender_name, message, created_at) FROM stdin;
1	3	2	seller	Seller User	Hello, I need help with my listings.	2026-07-01 12:49:08.350712+00
2	3	1	admin	Admin User	Hi! I can help with your listings. What specifically do you need?	2026-07-01 12:49:08.635288+00
3	3	2	seller	Seller User	I want to bulk upload 50 products. Is that possible?	2026-07-01 12:49:08.716912+00
4	3	1	admin	Admin User	Hi! I can help with your listings.	2026-07-01 12:49:18.110975+00
5	3	2	seller	Seller User	Thanks! I want to bulk upload 50 products. Is that possible?	2026-07-01 12:49:18.176299+00
6	4	162	seller	Pakiboy	this is test message	2026-08-26 13:41:21.98141+00
7	4	1	admin	Admin User	sure, we activated your account now	2026-08-26 14:03:10.239631+00
\.


--
-- Data for Name: units; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.units (id, name, abbreviation, type, sort_order, created_at) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, email, password_hash, name, phone, avatar, cover_image, role, status, email_verified, phone_verified, country_code, preferred_currency, created_at, updated_at, google_id, password_reset_token, password_reset_expiry) FROM stdin;
114	buyer_test_1785326129@test.com	0fadf52a4580cfebb99e61162139af3d3a6403c1d36b83e4962b721d1c8cbd0b	Test Buyer	\N	\N	\N	buyer	active	t	t	\N	\N	2026-07-29 11:55:29.576393+00	2026-07-29 11:55:29.576393+00	\N	\N	\N
119	testnoVerif@test.com	07480fb9e85b9396af06f006cf1c95024af2531c65fb505cfbd0add1e2f31573	Test NoVerif	\N	\N	\N	buyer	active	t	t	\N	\N	2026-07-29 12:58:15.182052+00	2026-07-29 12:58:15.182052+00	\N	\N	\N
3	buyer@marketgo.com	cbb2068f41ab9f2bf1d2c5d0ddb02c6b0b7aafa28eed52bc1c48d7873c3934dd	Buyer User	\N	\N	\N	buyer	active	t	t	\N	\N	2026-06-27 12:40:06.446716+00	2026-06-27 12:40:06.446716+00	\N	\N	\N
123	seller1@neksell.com	ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f	Ahmed Raza	\N	\N	\N	seller	active	t	f	\N	\N	2026-08-05 21:29:01.186762+00	2026-08-05 21:29:01.186762+00	\N	\N	\N
4	affiliate@marketgo.com	f3d284e8a658aae9f3240b2121378b3376b891455d9637157306dff26ae373cb	Affiliate User	\N	\N	\N	affiliate	active	t	t	\N	\N	2026-06-27 12:40:06.446716+00	2026-06-27 12:40:06.446716+00	\N	\N	\N
124	seller2@neksell.com	ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f	Sara Khan	\N	\N	\N	seller	active	t	f	\N	\N	2026-08-05 21:29:01.186762+00	2026-08-05 21:29:01.186762+00	\N	\N	\N
125	buyer1@neksell.com	ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f	John Smith	\N	\N	\N	buyer	active	t	f	\N	\N	2026-08-05 21:29:01.186762+00	2026-08-05 21:29:01.186762+00	\N	\N	\N
126	buyer2@neksell.com	ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f	Emily Johnson	\N	\N	\N	buyer	active	t	f	\N	\N	2026-08-05 21:29:01.186762+00	2026-08-05 21:29:01.186762+00	\N	\N	\N
127	buyer3@neksell.com	ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f	Michael Brown	\N	\N	\N	buyer	active	t	f	\N	\N	2026-08-05 21:29:01.186762+00	2026-08-05 21:29:01.186762+00	\N	\N	\N
128	buyer4@neksell.com	ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f	Fatima Ali	\N	\N	\N	buyer	active	t	f	\N	\N	2026-08-05 21:29:01.186762+00	2026-08-05 21:29:01.186762+00	\N	\N	\N
129	buyer5@neksell.com	ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f	David Williams	\N	\N	\N	buyer	active	t	f	\N	\N	2026-08-05 21:29:01.186762+00	2026-08-05 21:29:01.186762+00	\N	\N	\N
25	affiliate_lifestyle_emma@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Emma Johnson	\N	\N	\N	affiliate	active	f	t	SG	\N	2026-06-27 12:41:16.692232+00	2026-06-27 12:41:16.692232+00	\N	\N	\N
26	affiliate_techwithluca@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Luca Bianchi	\N	\N	\N	affiliate	active	f	t	CA	\N	2026-06-27 12:41:16.698031+00	2026-06-27 12:41:16.698031+00	\N	\N	\N
27	affiliate_priya_deals@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Priya Sharma	\N	\N	\N	affiliate	active	f	t	AU	\N	2026-06-27 12:41:16.704713+00	2026-06-27 12:41:16.704713+00	\N	\N	\N
28	affiliate_jamesobrien_reviews@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	James O'Brien	\N	\N	\N	affiliate	active	f	t	DE	\N	2026-06-27 12:41:16.711838+00	2026-06-27 12:41:16.711838+00	\N	\N	\N
29	affiliate_yukistyle_jp@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Yuki Tanaka	\N	\N	\N	affiliate	active	f	t	AE	\N	2026-06-27 12:41:16.717438+00	2026-06-27 12:41:16.717438+00	\N	\N	\N
30	affiliate_fatima_unboxed@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Fatima Al-Hassan	\N	\N	\N	affiliate	active	f	t	FR	\N	2026-06-27 12:41:16.723472+00	2026-06-27 12:41:16.723472+00	\N	\N	\N
31	affiliate_carlosfinds@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Carlos Rivera	\N	\N	\N	affiliate	active	f	t	AE	\N	2026-06-27 12:41:16.728457+00	2026-06-27 12:41:16.728457+00	\N	\N	\N
32	affiliate_sophieshops@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Sophie Müller	\N	\N	\N	affiliate	active	f	t	US	\N	2026-06-27 12:41:16.735371+00	2026-06-27 12:41:16.735371+00	\N	\N	\N
33	affiliate_davidtech_kr@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	David Kim	\N	\N	\N	affiliate	active	f	t	GB	\N	2026-06-27 12:41:16.740884+00	2026-06-27 12:41:16.740884+00	\N	\N	\N
34	affiliate_aishafashion@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Aisha Patel	\N	\N	\N	affiliate	active	f	t	CA	\N	2026-06-27 12:41:16.747991+00	2026-06-27 12:41:16.747991+00	\N	\N	\N
35	affiliate_tomnguyen_vn@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Tom Nguyen	\N	\N	\N	affiliate	active	f	t	DE	\N	2026-06-27 12:41:16.754356+00	2026-06-27 12:41:16.754356+00	\N	\N	\N
36	affiliate_bella_deals@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Isabella Costa	\N	\N	\N	affiliate	active	f	t	AU	\N	2026-06-27 12:41:16.761718+00	2026-06-27 12:41:16.761718+00	\N	\N	\N
37	affiliate_omarfinds@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Omar Farouq	\N	\N	\N	affiliate	active	f	t	AE	\N	2026-06-27 12:41:16.766828+00	2026-06-27 12:41:16.766828+00	\N	\N	\N
5	seller_techvaultpro@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	TechVault Pro	\N	\N	\N	seller	active	t	t	CA	\N	2026-06-27 12:41:16.551191+00	2026-06-27 12:41:16.551191+00	\N	\N	\N
120	autoverify_buyer@test.com	07480fb9e85b9396af06f006cf1c95024af2531c65fb505cfbd0add1e2f31573	Auto Buyer	\N	\N	\N	buyer	active	t	t	\N	\N	2026-07-29 14:25:01.015704+00	2026-07-29 14:25:01.015704+00	\N	\N	\N
85	apitest-1783022794@example.com	ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f	API Test Seller	\N	\N	\N	seller	active	t	t	\N	\N	2026-07-02 20:06:34.814776+00	2026-07-02 20:06:34.814776+00	\N	\N	\N
86	e2e-seller-kBCQ4_@example.com	ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f	E2E Seller	\N	\N	\N	buyer	active	t	t	\N	\N	2026-07-02 20:13:44.303669+00	2026-07-02 20:13:44.303669+00	\N	\N	\N
105	b2b.seller.d2jagmYlLz@testmail.local	5ef9718f9ecab81676a9374ad99d82419354738473eea6a32c67f5650bdb76a9	B2B Seller LHaLb5	\N	\N	\N	seller	active	f	t	\N	\N	2026-07-02 22:55:52.857305+00	2026-07-02 22:55:52.857305+00	\N	\N	\N
1	admin@marketgo.com	a44ca5d29f6dab4320ab986479fa985b2d584b11a7da934f7e80bb1449913a07	Admin User	\N	\N	\N	admin	active	t	t	\N	\N	2026-06-27 12:40:06.446716+00	2026-06-27 12:40:06.446716+00	\N	\N	\N
44	affiliate_meilin_lifestyle@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Mei Lin Chen	\N	\N	\N	affiliate	active	f	t	US	\N	2026-06-27 12:41:16.811675+00	2026-06-27 12:41:16.811675+00	\N	\N	\N
38	affiliate_nina_nordic@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Nina Larsson	\N	\N	\N	affiliate	active	f	t	AU	\N	2026-06-27 12:41:16.775059+00	2026-06-27 12:41:16.775059+00	\N	\N	\N
39	affiliate_rajdeals@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Raj Malhotra	\N	\N	\N	affiliate	active	f	t	AU	\N	2026-06-27 12:41:16.781235+00	2026-06-27 12:41:16.781235+00	\N	\N	\N
40	affiliate_chloe_paris_life@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Chloe Dubois	\N	\N	\N	affiliate	active	f	t	FR	\N	2026-06-27 12:41:16.786647+00	2026-06-27 12:41:16.786647+00	\N	\N	\N
41	affiliate_kwamereviews@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Kwame Asante	\N	\N	\N	affiliate	active	f	t	AU	\N	2026-06-27 12:41:16.792502+00	2026-06-27 12:41:16.792502+00	\N	\N	\N
42	affiliate_anapopescu_ro@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Ana Popescu	\N	\N	\N	affiliate	active	f	t	SG	\N	2026-06-27 12:41:16.797926+00	2026-06-27 12:41:16.797926+00	\N	\N	\N
43	affiliate_felixwagner_de@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Felix Wagner	\N	\N	\N	affiliate	active	f	t	SG	\N	2026-06-27 12:41:16.805401+00	2026-06-27 12:41:16.805401+00	\N	\N	\N
109	ahmadfarooq29555@gmail.com	7d87ddacf76851954511e7b2e7a2b707e3018f127d171a9ffdc34181228c9323	Ahmad Farooq	\N	\N	\N	buyer	active	f	t	\N	\N	2026-07-20 13:16:00.344531+00	2026-07-20 13:16:00.344531+00	\N	\N	\N
116	aff_1785326164@test.com	0fadf52a4580cfebb99e61162139af3d3a6403c1d36b83e4962b721d1c8cbd0b	Test Affiliate	\N	\N	\N	affiliate	active	f	t	\N	\N	2026-07-29 11:56:04.83635+00	2026-07-29 11:56:04.83635+00	\N	\N	\N
107	ahmadfarooq29898@gmail.com	1785cfc3bc6ac7738e8b38cdccd1af12563c2b9070e07af336a1bf8c0f772b6a	Ahmad Farooq	\N	\N	\N	buyer	active	f	t	\N	\N	2026-07-20 13:14:41.204986+00	2026-07-20 13:14:41.204986+00	\N	\N	\N
108	ahmadfarooq2989@gmail.com	eb8a8389c174efa37b76213a6938809645e01b4d5d0d0bbac2b26badef652faf	Ahmad Farooq	\N	\N	\N	buyer	active	f	t	\N	\N	2026-07-20 13:15:08.203974+00	2026-07-20 13:15:08.203974+00	\N	\N	\N
122	admin@neksell.com	ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f	Super Admin	\N	\N	\N	admin	active	t	f	\N	\N	2026-08-05 21:29:01.186762+00	2026-08-05 21:29:01.186762+00	\N	\N	\N
45	buyer_alicethompson@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Alice Thompson	\N	\N	\N	buyer	active	f	t	AE	\N	2026-06-27 12:41:16.817382+00	2026-06-27 12:41:16.817382+00	\N	\N	\N
46	buyer_bobmartinez@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Bob Martinez	\N	\N	\N	buyer	active	f	t	US	\N	2026-06-27 12:41:16.820435+00	2026-06-27 12:41:16.820435+00	\N	\N	\N
47	buyer_carolwhite@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Carol White	\N	\N	\N	buyer	active	f	t	GB	\N	2026-06-27 12:41:16.824465+00	2026-06-27 12:41:16.824465+00	\N	\N	\N
48	buyer_daniellee@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Daniel Lee	\N	\N	\N	buyer	active	f	t	SG	\N	2026-06-27 12:41:16.826996+00	2026-06-27 12:41:16.826996+00	\N	\N	\N
49	buyer_elenapetrov@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Elena Petrov	\N	\N	\N	buyer	active	f	t	AE	\N	2026-06-27 12:41:16.82984+00	2026-06-27 12:41:16.82984+00	\N	\N	\N
50	buyer_frankokafor@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Frank Okafor	\N	\N	\N	buyer	active	f	t	DE	\N	2026-06-27 12:41:16.833921+00	2026-06-27 12:41:16.833921+00	\N	\N	\N
51	buyer_graceliu@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Grace Liu	\N	\N	\N	buyer	active	f	t	GB	\N	2026-06-27 12:41:16.837404+00	2026-06-27 12:41:16.837404+00	\N	\N	\N
52	buyer_henrybrown@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Henry Brown	\N	\N	\N	buyer	active	f	t	US	\N	2026-06-27 12:41:16.840077+00	2026-06-27 12:41:16.840077+00	\N	\N	\N
53	buyer_irenenakamura@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Irene Nakamura	\N	\N	\N	buyer	active	f	t	CA	\N	2026-06-27 12:41:16.843195+00	2026-06-27 12:41:16.843195+00	\N	\N	\N
54	buyer_jackwilson@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Jack Wilson	\N	\N	\N	buyer	active	f	t	FR	\N	2026-06-27 12:41:16.846601+00	2026-06-27 12:41:16.846601+00	\N	\N	\N
55	buyer_karengomez@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Karen Gomez	\N	\N	\N	buyer	active	f	t	US	\N	2026-06-27 12:41:16.850036+00	2026-06-27 12:41:16.850036+00	\N	\N	\N
56	buyer_leoandersen@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Leo Andersen	\N	\N	\N	buyer	active	f	t	GB	\N	2026-06-27 12:41:16.853112+00	2026-06-27 12:41:16.853112+00	\N	\N	\N
57	buyer_miakowalski@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Mia Kowalski	\N	\N	\N	buyer	active	f	t	AE	\N	2026-06-27 12:41:16.85685+00	2026-06-27 12:41:16.85685+00	\N	\N	\N
58	buyer_noahreyes@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Noah Reyes	\N	\N	\N	buyer	active	f	t	DE	\N	2026-06-27 12:41:16.859878+00	2026-06-27 12:41:16.859878+00	\N	\N	\N
78	verifytest1783020355125@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Verify Test Seller 1783020355125	+15551234567	\N	\N	seller	active	t	t	\N	\N	2026-07-02 19:27:06.707226+00	2026-07-02 19:27:06.707226+00	\N	\N	\N
59	buyer_oliviadube@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Olivia Dube	\N	\N	\N	buyer	active	f	t	GB	\N	2026-06-27 12:41:16.862547+00	2026-06-27 12:41:16.862547+00	\N	\N	\N
60	buyer_patrickflynn@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Patrick Flynn	\N	\N	\N	buyer	active	f	t	AE	\N	2026-06-27 12:41:16.865079+00	2026-06-27 12:41:16.865079+00	\N	\N	\N
61	buyer_quinnzhao@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Quinn Zhao	\N	\N	\N	buyer	active	f	t	CA	\N	2026-06-27 12:41:16.868391+00	2026-06-27 12:41:16.868391+00	\N	\N	\N
62	buyer_rachelivanova@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Rachel Ivanova	\N	\N	\N	buyer	active	f	t	AE	\N	2026-06-27 12:41:16.871444+00	2026-06-27 12:41:16.871444+00	\N	\N	\N
63	buyer_samuelowusu@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Samuel Owusu	\N	\N	\N	buyer	active	f	t	US	\N	2026-06-27 12:41:16.874229+00	2026-06-27 12:41:16.874229+00	\N	\N	\N
64	buyer_tinaferrara@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Tina Ferrara	\N	\N	\N	buyer	active	f	t	US	\N	2026-06-27 12:41:16.877932+00	2026-06-27 12:41:16.877932+00	\N	\N	\N
65	buyer_umakrishnan@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Uma Krishnan	\N	\N	\N	buyer	active	f	t	SG	\N	2026-06-27 12:41:16.88128+00	2026-06-27 12:41:16.88128+00	\N	\N	\N
66	buyer_victorsantos@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Victor Santos	\N	\N	\N	buyer	active	f	t	SG	\N	2026-06-27 12:41:16.884553+00	2026-06-27 12:41:16.884553+00	\N	\N	\N
67	buyer_wendypark@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Wendy Park	\N	\N	\N	buyer	active	f	t	CA	\N	2026-06-27 12:41:16.887005+00	2026-06-27 12:41:16.887005+00	\N	\N	\N
68	buyer_xavierdiallo@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Xavier Diallo	\N	\N	\N	buyer	active	f	t	FR	\N	2026-06-27 12:41:16.889584+00	2026-06-27 12:41:16.889584+00	\N	\N	\N
69	buyer_yaramoreira@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Yara Moreira	\N	\N	\N	buyer	active	f	t	AE	\N	2026-06-27 12:41:16.894285+00	2026-06-27 12:41:16.894285+00	\N	\N	\N
70	buyer_zackhoffman@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Zack Hoffman	\N	\N	\N	buyer	active	f	t	FR	\N	2026-06-27 12:41:16.898074+00	2026-06-27 12:41:16.898074+00	\N	\N	\N
71	buyer_amychen@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Amy Chen	\N	\N	\N	buyer	active	f	t	AU	\N	2026-06-27 12:41:16.905941+00	2026-06-27 12:41:16.905941+00	\N	\N	\N
72	buyer_brianosei@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Brian Osei	\N	\N	\N	buyer	active	f	t	GB	\N	2026-06-27 12:41:16.909208+00	2026-06-27 12:41:16.909208+00	\N	\N	\N
73	buyer_christinevidal@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Christine Vidal	\N	\N	\N	buyer	active	f	t	AU	\N	2026-06-27 12:41:16.911789+00	2026-06-27 12:41:16.911789+00	\N	\N	\N
74	buyer_derekyamamoto@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Derek Yamamoto	\N	\N	\N	buyer	active	f	t	AU	\N	2026-06-27 12:41:16.914844+00	2026-06-27 12:41:16.914844+00	\N	\N	\N
118	aff_1785326187@test.com	0fadf52a4580cfebb99e61162139af3d3a6403c1d36b83e4962b721d1c8cbd0b	Test Affiliate	\N	\N	\N	affiliate	active	t	t	\N	\N	2026-07-29 11:56:28.022967+00	2026-07-29 11:56:28.022967+00	\N	\N	\N
6	seller_fashionforwardhub@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	FashionForward Hub	\N	\N	\N	seller	active	t	t	FR	\N	2026-06-27 12:41:16.56058+00	2026-06-27 12:41:16.56058+00	\N	\N	\N
7	seller_homesmartessentials@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	HomeSmart Essentials	\N	\N	\N	seller	active	t	t	SG	\N	2026-06-27 12:41:16.567426+00	2026-06-27 12:41:16.567426+00	\N	\N	\N
8	seller_sportspeakgear@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	SportsPeak Gear	\N	\N	\N	seller	active	t	t	GB	\N	2026-06-27 12:41:16.58263+00	2026-06-27 12:41:16.58263+00	\N	\N	\N
9	seller_glowupbeautystore@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	GlowUp Beauty Store	\N	\N	\N	seller	active	t	t	CA	\N	2026-06-27 12:41:16.589048+00	2026-06-27 12:41:16.589048+00	\N	\N	\N
10	seller_freshgroveorganics@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	FreshGrove Organics	\N	\N	\N	seller	active	t	t	AU	\N	2026-06-27 12:41:16.596109+00	2026-06-27 12:41:16.596109+00	\N	\N	\N
11	seller_learnwisebooks@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	LearnWise Books	\N	\N	\N	seller	active	t	t	FR	\N	2026-06-27 12:41:16.603471+00	2026-06-27 12:41:16.603471+00	\N	\N	\N
110	safdar.abbas@gmail.com	ef797c8118f02dfb649607dd5d3f8c7623048c9c063d532cc95c5ed7a898a64f	Safdar 	\N	\N	\N	buyer	active	f	t	\N	\N	2026-07-20 13:16:32.324502+00	2026-07-20 13:16:32.324502+00	\N	\N	\N
112	ahmadfarooq.enf2989@gmail.com	80721ade306c466b4117228166edaa9218350e0c1d0032666388f33bcdb695ba	ahmad	\N	\N	\N	buyer	active	t	t	\N	\N	2026-07-20 13:42:13.331785+00	2026-07-20 13:42:13.331785+00	\N	\N	\N
113	trendtrove2989@gmail.com	1785cfc3bc6ac7738e8b38cdccd1af12563c2b9070e07af336a1bf8c0f772b6a	ahmad	\N	\N	\N	buyer	active	t	t	\N	\N	2026-07-20 13:42:46.919014+00	2026-07-20 13:42:46.919014+00	\N	\N	\N
111	testmobile@example.com	724936cd9b665b34b178904d938970b9fffede7f6fcbae3e0f61b87170c06feb	Test User	\N	\N	\N	buyer	active	f	t	\N	\N	2026-07-20 13:19:17.282497+00	2026-07-20 13:19:17.282497+00	\N	\N	\N
12	seller_kidzonetoys@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	KidZone Toys	\N	\N	\N	seller	active	t	t	FR	\N	2026-06-27 12:41:16.609466+00	2026-06-27 12:41:16.609466+00	\N	\N	\N
13	seller_mobileworlddirect@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	MobileWorld Direct	\N	\N	\N	seller	active	t	t	US	\N	2026-06-27 12:41:16.615103+00	2026-06-27 12:41:16.615103+00	\N	\N	\N
14	seller_digitaldeskhub@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	DigitalDesk Hub	\N	\N	\N	seller	active	t	t	SG	\N	2026-06-27 12:41:16.621258+00	2026-06-27 12:41:16.621258+00	\N	\N	\N
15	seller_snapshotpro@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	SnapShot Pro	\N	\N	\N	seller	active	t	t	FR	\N	2026-06-27 12:41:16.627339+00	2026-06-27 12:41:16.627339+00	\N	\N	\N
16	seller_urbanthreadsco@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	UrbanThreads Co.	\N	\N	\N	seller	active	t	t	CA	\N	2026-06-27 12:41:16.634477+00	2026-06-27 12:41:16.634477+00	\N	\N	\N
17	seller_elleparisfashion@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	ElleParis Fashion	\N	\N	\N	seller	active	t	t	DE	\N	2026-06-27 12:41:16.64008+00	2026-06-27 12:41:16.64008+00	\N	\N	\N
18	seller_cozynestfurniture@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	CozyNest Furniture	\N	\N	\N	seller	active	t	t	US	\N	2026-06-27 12:41:16.648926+00	2026-06-27 12:41:16.648926+00	\N	\N	\N
19	seller_powerupaccessories@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	PowerUp Accessories	\N	\N	\N	seller	active	t	t	FR	\N	2026-06-27 12:41:16.655563+00	2026-06-27 12:41:16.655563+00	\N	\N	\N
20	seller_activelifesports@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	ActiveLife Sports	\N	\N	\N	seller	active	t	t	US	\N	2026-06-27 12:41:16.66103+00	2026-06-27 12:41:16.66103+00	\N	\N	\N
21	seller_pureskinlab@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	PureSkin Lab	\N	\N	\N	seller	active	t	t	GB	\N	2026-06-27 12:41:16.667116+00	2026-06-27 12:41:16.667116+00	\N	\N	\N
22	seller_brickworldlegostore@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	BrickWorld LEGO Store	\N	\N	\N	seller	active	t	t	DE	\N	2026-06-27 12:41:16.673653+00	2026-06-27 12:41:16.673653+00	\N	\N	\N
23	seller_readrightbooks@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	ReadRight Books	\N	\N	\N	seller	active	t	t	CA	\N	2026-06-27 12:41:16.680083+00	2026-06-27 12:41:16.680083+00	\N	\N	\N
24	seller_brewmasterscoffee@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	BrewMasters Coffee	\N	\N	\N	seller	active	t	t	FR	\N	2026-06-27 12:41:16.685984+00	2026-06-27 12:41:16.685984+00	\N	\N	\N
75	seller_luxewatch@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Luxe Watch Gallery	\N	\N	\N	seller	active	t	t	US	\N	2026-06-27 12:54:16.291757+00	2026-06-27 12:54:16.291757+00	\N	\N	\N
76	seller_greenplanet@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Green Planet Eco	\N	\N	\N	seller	active	t	t	GB	\N	2026-06-27 12:54:27.18275+00	2026-06-27 12:54:27.18275+00	\N	\N	\N
77	seller_petparadise@neksell.demo	588c55f3ce2b8569b153c5abbf13f9f74308b88a20017cc699b835cc93195d16	Pet Paradise Store	\N	\N	\N	seller	active	t	t	AU	\N	2026-06-27 12:54:37.416556+00	2026-06-27 12:54:37.416556+00	\N	\N	\N
121	autoverify_seller@test.com	07480fb9e85b9396af06f006cf1c95024af2531c65fb505cfbd0add1e2f31573	Auto Seller	\N	\N	\N	seller	active	t	t	\N	\N	2026-07-29 14:25:01.052413+00	2026-07-29 14:25:01.052413+00	\N	\N	\N
2	seller@marketgo.com	6bdf756d33ffcb4d534dd0ec81e28d51aa771093494e16d910fbcc24c2142532	Seller User	\N	\N	\N	seller	active	t	t	\N	\N	2026-06-27 12:40:06.446716+00	2026-06-27 12:40:06.446716+00	\N	\N	\N
162	pakiboy@gmail.com	6b2c64f179b129828a8cebb5a2f8431c99f470971e632082e8da5c9332ac3c4b	Pakiboy	03336004072	\N	\N	seller	active	t	t	\N	\N	2026-08-26 09:03:15.542233+00	2026-08-26 09:03:15.542233+00	\N	\N	\N
172	rachmat.abader@gmail.com	1d06a61ec63f8cfb44f0d7c8de5fe9fdefc7e49084eb274d12ccbd16238cce2a	Rachma Abadet	0403235091	\N	\N	seller	active	t	f	\N	\N	2026-09-01 15:11:11.415862+00	2026-09-01 15:11:11.415862+00	\N	93e89926cfa3236de403f96bdbc50a3d677b2b53e46c97128d0046b914be6eaf	2026-09-01 16:18:05.511+00
163	imrantradinginc@gmail.com	c839c5d461fc7e6b84b9f7158a4f76120b617cc11364bad0400a44b64e57538c	ABDUL-LATEEF ABADER	\N	\N	\N	affiliate	active	t	t	\N	\N	2026-08-30 22:12:12.925758+00	2026-08-30 22:12:12.925758+00	\N	\N	\N
164	lateef.abader@gmail.com	c839c5d461fc7e6b84b9f7158a4f76120b617cc11364bad0400a44b64e57538c	ABDUL-LATEEF ABADER	\N	\N	\N	seller	active	t	t	\N	\N	2026-08-30 22:13:16.932412+00	2026-08-30 22:13:16.932412+00	\N	\N	\N
169	ghazimalik381@gmail.com	9e24c71346136eb1e6fb8943fbc1baf9344bddf0d99cd9c51776e5e12faf96fe	Ghazi Malik	\N	\N	\N	buyer	active	f	f	\N	\N	2026-08-31 12:15:49.46097+00	2026-08-31 12:15:49.46097+00	\N	\N	\N
165	yiitechnology@gmail.com	c775e7b757ede630cd0aa1113bd102661ab38829ca52a6422ab782862f268646	Safdar Abbas 	\N	\N	\N	seller	active	t	t	\N	\N	2026-08-30 23:45:18.208809+00	2026-08-30 23:45:18.208809+00	\N	6376359307a7fa100a7c24f760e77b1e73892760f3bc343334dc62530ec216d1	2026-08-31 00:52:08.755+00
166	ghazimalik0006@gmail.com	806434dd64a01cbaf38d1c5b451fe319f14b5e0033b8371dd2da40ce34245cf2	Ghazi Malik	+923316590074	\N	\N	affiliate	active	t	t	\N	\N	2026-08-31 12:04:07.809828+00	2026-08-31 12:04:07.809828+00	\N	\N	\N
167	mehboobakhtar0319@gmail.com	658f4a063dedbf7bff5de138e80d75fb75164fefb3f5e08c44fe8e461c2360c3	Mehboob	03194884143	\N	\N	seller	active	t	t	\N	\N	2026-08-31 12:05:00.244921+00	2026-08-31 12:05:00.244921+00	\N	\N	\N
117	seller_1785326187@test.com	0fadf52a4580cfebb99e61162139af3d3a6403c1d36b83e4962b721d1c8cbd0b	Test Seller	\N	\N	\N	seller	active	t	t	\N	\N	2026-07-29 11:56:27.873516+00	2026-07-29 11:56:27.873516+00	\N	\N	\N
115	seller_1785326160@test.com	0fadf52a4580cfebb99e61162139af3d3a6403c1d36b83e4962b721d1c8cbd0b	Test Seller	\N	\N	\N	seller	active	f	t	\N	\N	2026-07-29 11:56:00.433333+00	2026-07-29 11:56:00.433333+00	\N	\N	\N
168	grouperlogic.com@gmail.com	15e2b0d3c33891ebb0f1ef609ec419420c20e320ce94c65fbc8c3312448eb225	Malik Abdullah	\N	\N	\N	buyer	active	t	f	\N	\N	2026-08-31 12:15:37.614906+00	2026-08-31 12:15:37.614906+00	\N	9325e4dc197125e17928f12f53ce7ea3a7aeee00258f5e8f85b016130ca3c517	2026-09-26 13:42:15.019+00
170	ghazimalik62@gmail.com	932318ed4d71897821a59ca7ef836d3e9160dec52f9b1e368ce45c1c0230a145	Ghazi Malik	03437914432	\N	\N	buyer	active	t	f	\N	\N	2026-08-31 12:19:51.747318+00	2026-08-31 12:19:51.747318+00	\N	17d7123cca910efa178e49a6ae930ef15e9c654d18c609a7a83a5a33273a596a	2026-08-31 13:21:47.571+00
171	ghaziabbas2314@gmail.com	4eeb7dae9f598b78a0fcf792e229e819f56ffa7fa0291855e2e02da10ce74644	ghazi abbas	03316590074	\N	\N	buyer	active	t	f	\N	\N	2026-08-31 12:29:56.735643+00	2026-08-31 12:29:56.735643+00	\N	\N	\N
\.


--
-- Data for Name: variation_types; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.variation_types (id, name, "values", sort_order, created_at) FROM stdin;
\.


--
-- Data for Name: verification_codes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.verification_codes (id, user_id, type, code, expires_at, used, created_at) FROM stdin;
2	78	phone	765644	2026-07-02 19:42:07.005+00	f	2026-07-02 19:27:07.006803+00
1	78	email	208003	2026-07-02 19:42:06.998+00	t	2026-07-02 19:27:06.99889+00
14	85	email	812239	2026-07-02 20:21:34.861+00	t	2026-07-02 20:06:34.861551+00
15	86	email	705297	2026-07-02 20:28:44.373+00	t	2026-07-02 20:13:44.374401+00
34	105	email	195719	2026-07-02 23:10:53.039+00	f	2026-07-02 22:55:53.039906+00
36	1	phone	345235	2026-07-03 22:18:08.154+00	t	2026-07-03 22:03:08.154764+00
37	1	phone	758369	2026-07-03 22:21:35.281+00	t	2026-07-03 22:06:35.281831+00
38	1	phone	704592	2026-07-03 22:21:35.388+00	f	2026-07-03 22:06:35.389193+00
39	107	email	138830	2026-07-20 13:29:41.483+00	f	2026-07-20 13:14:41.483526+00
40	108	email	304446	2026-07-20 13:30:08.211+00	f	2026-07-20 13:15:08.211716+00
41	109	email	696670	2026-07-20 13:31:00.394+00	f	2026-07-20 13:16:00.394833+00
42	110	email	678805	2026-07-20 13:31:32.33+00	f	2026-07-20 13:16:32.331143+00
43	111	email	292357	2026-07-20 13:34:17.327+00	f	2026-07-20 13:19:17.32824+00
44	112	email	467768	2026-07-20 13:57:13.377+00	t	2026-07-20 13:42:13.377615+00
45	113	email	949072	2026-07-20 13:57:46.927+00	t	2026-07-20 13:42:46.927634+00
46	114	email	685409	2026-07-29 12:10:29.815+00	t	2026-07-29 11:55:29.81583+00
47	115	email	540771	2026-07-29 12:11:00.453+00	f	2026-07-29 11:56:00.453804+00
48	116	email	791777	2026-07-29 12:11:04.85+00	f	2026-07-29 11:56:04.851062+00
49	117	email	994938	2026-07-29 12:11:27.888+00	t	2026-07-29 11:56:27.888877+00
50	118	email	271570	2026-07-29 12:11:28.034+00	t	2026-07-29 11:56:28.034831+00
51	168	email	758611	2026-08-31 12:30:37.619+00	t	2026-08-31 12:15:37.619631+00
52	169	email	342682	2026-08-31 12:30:49.464+00	t	2026-08-31 12:15:49.464918+00
53	169	email	774517	2026-08-31 12:31:33.513+00	t	2026-08-31 12:16:33.513771+00
54	169	email	993933	2026-08-31 12:32:01.791+00	t	2026-08-31 12:17:01.791513+00
55	169	email	931030	2026-08-31 12:32:02.734+00	t	2026-08-31 12:17:02.734734+00
56	169	email	694931	2026-08-31 12:32:02.92+00	t	2026-08-31 12:17:02.920816+00
57	169	email	239312	2026-08-31 12:32:03.111+00	t	2026-08-31 12:17:03.111307+00
58	169	email	627892	2026-08-31 12:32:03.333+00	f	2026-08-31 12:17:03.333567+00
59	170	email	726391	2026-08-31 12:34:51.75+00	t	2026-08-31 12:19:51.750263+00
60	171	email	942615	2026-08-31 12:44:56.738+00	t	2026-08-31 12:29:56.738923+00
61	172	email	388344	2026-09-01 15:26:11.432+00	t	2026-09-01 15:11:11.432919+00
\.


--
-- Data for Name: wallet_transactions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.wallet_transactions (id, wallet_id, type, amount, currency, description, status, reference_id, created_at) FROM stdin;
1	2	affiliate_commission	71.9992	USD	Affiliate commission settled for order #4	completed	4	2026-07-02 18:44:56.936242+00
2	2	withdrawal	-10	USD	Withdrawal to Chase Bank — Test Affiliate (****7890)	pending	1	2026-07-26 14:46:15.713668+00
3	151	membership_fee	-19.99	USD	Membership: Basic	completed	membership_7	2026-08-26 09:06:37.537645+00
\.


--
-- Data for Name: wallets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.wallets (id, user_id, available_balance, pending_balance, total_withdrawn, total_earned, currency, updated_at) FROM stdin;
1	2	0	0	0	0	USD	2026-06-29 10:22:06.096638+00
3	78	0	0	0	0	USD	2026-07-02 19:27:06.915099+00
10	85	0	0	0	0	USD	2026-07-02 20:06:34.85135+00
11	86	0	0	0	0	USD	2026-07-02 20:13:44.362724+00
30	105	0	0	0	0	USD	2026-07-02 22:55:52.945297+00
32	107	0	0	0	0	USD	2026-07-20 13:14:41.453993+00
33	108	0	0	0	0	USD	2026-07-20 13:15:08.207416+00
34	109	0	0	0	0	USD	2026-07-20 13:16:00.382072+00
35	110	0	0	0	0	USD	2026-07-20 13:16:32.327929+00
36	111	0	0	0	0	USD	2026-07-20 13:19:17.315677+00
37	112	0	0	0	0	USD	2026-07-20 13:42:13.361729+00
38	113	0	0	0	0	USD	2026-07-20 13:42:46.923427+00
2	4	61.9992	10	0	71.9992	USD	2026-07-26 14:46:15.708+00
39	114	0	0	0	0	USD	2026-07-29 11:55:29.704429+00
40	115	0	0	0	0	USD	2026-07-29 11:56:00.438026+00
41	116	0	0	0	0	USD	2026-07-29 11:56:04.839997+00
42	117	0	0	0	0	USD	2026-07-29 11:56:27.880621+00
43	118	0	0	0	0	USD	2026-07-29 11:56:28.026576+00
44	119	0	0	0	0	USD	2026-07-29 12:58:15.187103+00
45	120	0	0	0	0	USD	2026-07-29 14:25:01.0199+00
46	121	0	0	0	0	USD	2026-07-29 14:25:01.143931+00
47	1	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
49	3	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
51	5	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
52	6	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
53	7	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
54	8	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
55	9	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
56	10	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
57	11	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
58	12	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
59	13	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
60	14	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
61	15	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
62	16	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
63	17	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
64	18	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
65	19	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
66	20	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
67	21	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
68	22	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
69	23	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
70	24	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
71	25	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
72	26	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
73	27	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
74	28	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
75	29	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
76	30	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
77	31	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
78	32	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
79	33	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
80	34	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
81	35	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
82	36	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
83	37	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
84	38	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
85	39	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
86	40	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
87	41	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
88	42	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
89	43	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
90	44	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
91	45	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
92	46	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
93	47	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
94	48	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
95	49	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
96	50	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
97	51	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
98	52	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
99	53	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
100	54	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
101	55	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
102	56	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
103	57	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
104	58	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
105	59	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
106	60	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
107	61	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
108	62	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
109	63	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
110	64	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
111	65	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
112	66	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
113	67	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
114	68	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
115	69	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
116	70	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
117	71	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
118	72	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
119	73	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
120	74	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
121	75	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
122	76	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
123	77	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
143	122	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
144	123	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
145	124	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
146	125	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
147	126	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
148	127	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
149	128	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
150	129	0	0	0	0	USD	2026-08-05 21:30:47.80954+00
151	162	-19.99	0	0	0	USD	2026-08-26 09:06:37.539+00
152	164	0	0	0	0	USD	2026-08-30 22:13:16.933645+00
153	165	0	0	0	0	USD	2026-08-30 23:45:18.210741+00
154	166	0	0	0	0	USD	2026-08-31 12:04:07.812866+00
155	167	0	0	0	0	USD	2026-08-31 12:05:00.246188+00
156	168	0	0	0	0	USD	2026-08-31 12:15:37.616894+00
157	169	0	0	0	0	USD	2026-08-31 12:15:49.462865+00
158	170	0	0	0	0	USD	2026-08-31 12:19:51.74855+00
159	171	0	0	0	0	USD	2026-08-31 12:29:56.737208+00
160	172	0	0	0	0	USD	2026-09-01 15:11:11.422986+00
\.


--
-- Data for Name: wishlists; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.wishlists (id, user_id, product_id, created_at) FROM stdin;
1	167	160	2026-08-31 12:21:07.656296+00
\.


--
-- Name: ad_campaigns_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.ad_campaigns_id_seq', 1, false);


--
-- Name: ad_events_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.ad_events_id_seq', 1, false);


--
-- Name: ad_packages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.ad_packages_id_seq', 4, true);


--
-- Name: ad_subscriptions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.ad_subscriptions_id_seq', 1, false);


--
-- Name: affiliate_bank_accounts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.affiliate_bank_accounts_id_seq', 1, true);


--
-- Name: affiliate_banners_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.affiliate_banners_id_seq', 1, true);


--
-- Name: affiliate_earnings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.affiliate_earnings_id_seq', 18, true);


--
-- Name: affiliate_links_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.affiliate_links_id_seq', 8, true);


--
-- Name: affiliates_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.affiliates_id_seq', 24, true);


--
-- Name: announcements_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.announcements_id_seq', 1, false);


--
-- Name: b2b_vendors_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.b2b_vendors_id_seq', 30, true);


--
-- Name: banners_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.banners_id_seq', 8, true);


--
-- Name: blog_posts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.blog_posts_id_seq', 28, true);


--
-- Name: brands_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.brands_id_seq', 1, false);


--
-- Name: carts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.carts_id_seq', 8, true);


--
-- Name: categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.categories_id_seq', 38, true);


--
-- Name: cms_pages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.cms_pages_id_seq', 5, true);


--
-- Name: countries_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.countries_id_seq', 67, true);


--
-- Name: coupons_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.coupons_id_seq', 3, true);


--
-- Name: membership_plans_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.membership_plans_id_seq', 20, true);


--
-- Name: newsletter_subscribers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.newsletter_subscribers_id_seq', 28, true);


--
-- Name: orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.orders_id_seq', 12, true);


--
-- Name: product_variants_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.product_variants_id_seq', 59, true);


--
-- Name: products_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.products_id_seq', 159, true);


--
-- Name: reviews_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.reviews_id_seq', 75, true);


--
-- Name: seller_memberships_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.seller_memberships_id_seq', 5, true);


--
-- Name: seller_reports_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.seller_reports_id_seq', 1, false);


--
-- Name: seller_reviews_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.seller_reviews_id_seq', 1, false);


--
-- Name: sellers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sellers_id_seq', 47, true);


--
-- Name: sessions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sessions_id_seq', 142, true);


--
-- Name: shipping_methods_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.shipping_methods_id_seq', 60, true);


--
-- Name: shipping_zones_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.shipping_zones_id_seq', 10, true);


--
-- Name: support_tickets_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.support_tickets_id_seq', 3, true);


--
-- Name: tax_rates_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.tax_rates_id_seq', 1, false);


--
-- Name: ticket_messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.ticket_messages_id_seq', 5, true);


--
-- Name: units_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.units_id_seq', 1, false);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 162, true);


--
-- Name: variation_types_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.variation_types_id_seq', 1, false);


--
-- Name: verification_codes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.verification_codes_id_seq', 50, true);


--
-- Name: wallet_transactions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.wallet_transactions_id_seq', 2, true);


--
-- Name: wallets_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.wallets_id_seq', 150, true);


--
-- Name: wishlists_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.wishlists_id_seq', 1, false);


--
-- Name: ad_campaigns ad_campaigns_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ad_campaigns
    ADD CONSTRAINT ad_campaigns_pkey PRIMARY KEY (id);


--
-- Name: ad_events ad_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ad_events
    ADD CONSTRAINT ad_events_pkey PRIMARY KEY (id);


--
-- Name: ad_packages ad_packages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ad_packages
    ADD CONSTRAINT ad_packages_pkey PRIMARY KEY (id);


--
-- Name: ad_subscriptions ad_subscriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ad_subscriptions
    ADD CONSTRAINT ad_subscriptions_pkey PRIMARY KEY (id);


--
-- Name: affiliate_bank_accounts affiliate_bank_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliate_bank_accounts
    ADD CONSTRAINT affiliate_bank_accounts_pkey PRIMARY KEY (id);


--
-- Name: affiliate_banners affiliate_banners_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliate_banners
    ADD CONSTRAINT affiliate_banners_pkey PRIMARY KEY (id);


--
-- Name: affiliate_earnings affiliate_earnings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliate_earnings
    ADD CONSTRAINT affiliate_earnings_pkey PRIMARY KEY (id);


--
-- Name: affiliate_links affiliate_links_code_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliate_links
    ADD CONSTRAINT affiliate_links_code_unique UNIQUE (code);


--
-- Name: affiliate_links affiliate_links_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliate_links
    ADD CONSTRAINT affiliate_links_pkey PRIMARY KEY (id);


--
-- Name: affiliates affiliates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliates
    ADD CONSTRAINT affiliates_pkey PRIMARY KEY (id);


--
-- Name: affiliates affiliates_referral_code_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliates
    ADD CONSTRAINT affiliates_referral_code_unique UNIQUE (referral_code);


--
-- Name: affiliates affiliates_user_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliates
    ADD CONSTRAINT affiliates_user_id_unique UNIQUE (user_id);


--
-- Name: announcements announcements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.announcements
    ADD CONSTRAINT announcements_pkey PRIMARY KEY (id);


--
-- Name: b2b_vendors b2b_vendors_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.b2b_vendors
    ADD CONSTRAINT b2b_vendors_pkey PRIMARY KEY (id);


--
-- Name: b2b_vendors b2b_vendors_seller_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.b2b_vendors
    ADD CONSTRAINT b2b_vendors_seller_id_unique UNIQUE (seller_id);


--
-- Name: banners banners_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.banners
    ADD CONSTRAINT banners_pkey PRIMARY KEY (id);


--
-- Name: blog_posts blog_posts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.blog_posts
    ADD CONSTRAINT blog_posts_pkey PRIMARY KEY (id);


--
-- Name: blog_posts blog_posts_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.blog_posts
    ADD CONSTRAINT blog_posts_slug_unique UNIQUE (slug);


--
-- Name: brands brands_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.brands
    ADD CONSTRAINT brands_pkey PRIMARY KEY (id);


--
-- Name: brands brands_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.brands
    ADD CONSTRAINT brands_slug_unique UNIQUE (slug);


--
-- Name: carts carts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.carts
    ADD CONSTRAINT carts_pkey PRIMARY KEY (id);


--
-- Name: carts carts_user_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.carts
    ADD CONSTRAINT carts_user_id_unique UNIQUE (user_id);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: categories categories_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_slug_unique UNIQUE (slug);


--
-- Name: cms_pages cms_pages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cms_pages
    ADD CONSTRAINT cms_pages_pkey PRIMARY KEY (id);


--
-- Name: cms_pages cms_pages_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cms_pages
    ADD CONSTRAINT cms_pages_slug_unique UNIQUE (slug);


--
-- Name: countries countries_code_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.countries
    ADD CONSTRAINT countries_code_unique UNIQUE (code);


--
-- Name: countries countries_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.countries
    ADD CONSTRAINT countries_pkey PRIMARY KEY (id);


--
-- Name: coupons coupons_code_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupons
    ADD CONSTRAINT coupons_code_unique UNIQUE (code);


--
-- Name: coupons coupons_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupons
    ADD CONSTRAINT coupons_pkey PRIMARY KEY (id);


--
-- Name: exchange_rates exchange_rates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exchange_rates
    ADD CONSTRAINT exchange_rates_pkey PRIMARY KEY (currency_code);


--
-- Name: membership_plans membership_plans_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.membership_plans
    ADD CONSTRAINT membership_plans_pkey PRIMARY KEY (id);


--
-- Name: membership_plans membership_plans_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.membership_plans
    ADD CONSTRAINT membership_plans_slug_unique UNIQUE (slug);


--
-- Name: newsletter_subscribers newsletter_subscribers_email_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.newsletter_subscribers
    ADD CONSTRAINT newsletter_subscribers_email_unique UNIQUE (email);


--
-- Name: newsletter_subscribers newsletter_subscribers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.newsletter_subscribers
    ADD CONSTRAINT newsletter_subscribers_pkey PRIMARY KEY (id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: product_variants product_variants_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_variants
    ADD CONSTRAINT product_variants_pkey PRIMARY KEY (id);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: reviews reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_pkey PRIMARY KEY (id);


--
-- Name: seller_memberships seller_memberships_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seller_memberships
    ADD CONSTRAINT seller_memberships_pkey PRIMARY KEY (id);


--
-- Name: seller_reports seller_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seller_reports
    ADD CONSTRAINT seller_reports_pkey PRIMARY KEY (id);


--
-- Name: seller_reviews seller_reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seller_reviews
    ADD CONSTRAINT seller_reviews_pkey PRIMARY KEY (id);


--
-- Name: seller_reviews seller_reviews_seller_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seller_reviews
    ADD CONSTRAINT seller_reviews_seller_id_user_id_key UNIQUE (seller_id, user_id);


--
-- Name: sellers sellers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sellers
    ADD CONSTRAINT sellers_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- Name: shipping_methods shipping_methods_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipping_methods
    ADD CONSTRAINT shipping_methods_pkey PRIMARY KEY (id);


--
-- Name: shipping_zones shipping_zones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipping_zones
    ADD CONSTRAINT shipping_zones_pkey PRIMARY KEY (id);


--
-- Name: site_settings site_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_settings
    ADD CONSTRAINT site_settings_pkey PRIMARY KEY (id);


--
-- Name: support_tickets support_tickets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.support_tickets
    ADD CONSTRAINT support_tickets_pkey PRIMARY KEY (id);


--
-- Name: tax_rates tax_rates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tax_rates
    ADD CONSTRAINT tax_rates_pkey PRIMARY KEY (id);


--
-- Name: ticket_messages ticket_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_messages
    ADD CONSTRAINT ticket_messages_pkey PRIMARY KEY (id);


--
-- Name: units units_name_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.units
    ADD CONSTRAINT units_name_unique UNIQUE (name);


--
-- Name: units units_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.units
    ADD CONSTRAINT units_pkey PRIMARY KEY (id);


--
-- Name: users users_email_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_unique UNIQUE (email);


--
-- Name: users users_google_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_google_id_key UNIQUE (google_id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: variation_types variation_types_name_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.variation_types
    ADD CONSTRAINT variation_types_name_unique UNIQUE (name);


--
-- Name: variation_types variation_types_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.variation_types
    ADD CONSTRAINT variation_types_pkey PRIMARY KEY (id);


--
-- Name: verification_codes verification_codes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.verification_codes
    ADD CONSTRAINT verification_codes_pkey PRIMARY KEY (id);


--
-- Name: wallet_transactions wallet_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_pkey PRIMARY KEY (id);


--
-- Name: wallets wallets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT wallets_pkey PRIMARY KEY (id);


--
-- Name: wallets wallets_user_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT wallets_user_id_unique UNIQUE (user_id);


--
-- Name: wishlists wishlists_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlists
    ADD CONSTRAINT wishlists_pkey PRIMARY KEY (id);


--
-- Name: ad_campaigns ad_campaigns_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ad_campaigns
    ADD CONSTRAINT ad_campaigns_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: ad_subscriptions ad_subscriptions_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ad_subscriptions
    ADD CONSTRAINT ad_subscriptions_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: affiliate_bank_accounts affiliate_bank_accounts_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliate_bank_accounts
    ADD CONSTRAINT affiliate_bank_accounts_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: affiliate_banners affiliate_banners_affiliate_id_affiliates_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliate_banners
    ADD CONSTRAINT affiliate_banners_affiliate_id_affiliates_id_fk FOREIGN KEY (affiliate_id) REFERENCES public.affiliates(id);


--
-- Name: affiliate_banners affiliate_banners_link_id_affiliate_links_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliate_banners
    ADD CONSTRAINT affiliate_banners_link_id_affiliate_links_id_fk FOREIGN KEY (link_id) REFERENCES public.affiliate_links(id);


--
-- Name: affiliate_banners affiliate_banners_product_id_products_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliate_banners
    ADD CONSTRAINT affiliate_banners_product_id_products_id_fk FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: affiliate_earnings affiliate_earnings_affiliate_id_affiliates_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliate_earnings
    ADD CONSTRAINT affiliate_earnings_affiliate_id_affiliates_id_fk FOREIGN KEY (affiliate_id) REFERENCES public.affiliates(id);


--
-- Name: affiliate_links affiliate_links_affiliate_id_affiliates_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliate_links
    ADD CONSTRAINT affiliate_links_affiliate_id_affiliates_id_fk FOREIGN KEY (affiliate_id) REFERENCES public.affiliates(id);


--
-- Name: affiliate_links affiliate_links_product_id_products_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliate_links
    ADD CONSTRAINT affiliate_links_product_id_products_id_fk FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: affiliate_links affiliate_links_seller_id_sellers_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliate_links
    ADD CONSTRAINT affiliate_links_seller_id_sellers_id_fk FOREIGN KEY (seller_id) REFERENCES public.sellers(id);


--
-- Name: affiliates affiliates_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiliates
    ADD CONSTRAINT affiliates_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: b2b_vendors b2b_vendors_seller_id_sellers_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.b2b_vendors
    ADD CONSTRAINT b2b_vendors_seller_id_sellers_id_fk FOREIGN KEY (seller_id) REFERENCES public.sellers(id);


--
-- Name: blog_posts blog_posts_author_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.blog_posts
    ADD CONSTRAINT blog_posts_author_id_users_id_fk FOREIGN KEY (author_id) REFERENCES public.users(id);


--
-- Name: carts carts_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.carts
    ADD CONSTRAINT carts_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: coupons coupons_seller_id_sellers_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupons
    ADD CONSTRAINT coupons_seller_id_sellers_id_fk FOREIGN KEY (seller_id) REFERENCES public.sellers(id);


--
-- Name: orders orders_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: product_variants product_variants_product_id_products_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_variants
    ADD CONSTRAINT product_variants_product_id_products_id_fk FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: products products_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id);


--
-- Name: products products_seller_id_sellers_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_seller_id_sellers_id_fk FOREIGN KEY (seller_id) REFERENCES public.sellers(id);


--
-- Name: reviews reviews_product_id_products_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_product_id_products_id_fk FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: reviews reviews_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: seller_memberships seller_memberships_plan_id_membership_plans_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seller_memberships
    ADD CONSTRAINT seller_memberships_plan_id_membership_plans_id_fk FOREIGN KEY (plan_id) REFERENCES public.membership_plans(id);


--
-- Name: seller_memberships seller_memberships_seller_id_sellers_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seller_memberships
    ADD CONSTRAINT seller_memberships_seller_id_sellers_id_fk FOREIGN KEY (seller_id) REFERENCES public.sellers(id);


--
-- Name: seller_memberships seller_memberships_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seller_memberships
    ADD CONSTRAINT seller_memberships_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: seller_reports seller_reports_reported_by_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seller_reports
    ADD CONSTRAINT seller_reports_reported_by_user_id_users_id_fk FOREIGN KEY (reported_by_user_id) REFERENCES public.users(id);


--
-- Name: seller_reports seller_reports_seller_id_sellers_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seller_reports
    ADD CONSTRAINT seller_reports_seller_id_sellers_id_fk FOREIGN KEY (seller_id) REFERENCES public.sellers(id);


--
-- Name: seller_reviews seller_reviews_seller_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seller_reviews
    ADD CONSTRAINT seller_reviews_seller_id_fkey FOREIGN KEY (seller_id) REFERENCES public.sellers(id) ON DELETE CASCADE;


--
-- Name: seller_reviews seller_reviews_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seller_reviews
    ADD CONSTRAINT seller_reviews_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: sellers sellers_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sellers
    ADD CONSTRAINT sellers_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: sessions sessions_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: shipping_methods shipping_methods_zone_id_shipping_zones_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipping_methods
    ADD CONSTRAINT shipping_methods_zone_id_shipping_zones_id_fk FOREIGN KEY (zone_id) REFERENCES public.shipping_zones(id);


--
-- Name: support_tickets support_tickets_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.support_tickets
    ADD CONSTRAINT support_tickets_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: ticket_messages ticket_messages_ticket_id_support_tickets_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_messages
    ADD CONSTRAINT ticket_messages_ticket_id_support_tickets_id_fk FOREIGN KEY (ticket_id) REFERENCES public.support_tickets(id);


--
-- Name: ticket_messages ticket_messages_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_messages
    ADD CONSTRAINT ticket_messages_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: verification_codes verification_codes_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.verification_codes
    ADD CONSTRAINT verification_codes_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: wallet_transactions wallet_transactions_wallet_id_wallets_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_wallet_id_wallets_id_fk FOREIGN KEY (wallet_id) REFERENCES public.wallets(id);


--
-- Name: wallets wallets_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT wallets_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: wishlists wishlists_product_id_products_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlists
    ADD CONSTRAINT wishlists_product_id_products_id_fk FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: wishlists wishlists_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlists
    ADD CONSTRAINT wishlists_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- PostgreSQL database dump complete
--

\unrestrict LrzDKGzNXormc3z5fKIsdEcejm3FQCfG0S7hwY5lFJz8Z7LtuubggOySfi79XVt

