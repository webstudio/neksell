import pg from "pg";

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const COUNTRIES = [
  { code: "AE", name: "United Arab Emirates", currency: "AED", currencySymbol: "د.إ", language: "Arabic", languageCode: "ar", taxRate: 5, shippingBaseRate: 6, commissionRate: 5, flagEmoji: "🇦🇪", isEnabled: true },
  { code: "AR", name: "Argentina", currency: "ARS", currencySymbol: "$", language: "Spanish", languageCode: "es", taxRate: 21, shippingBaseRate: 7, commissionRate: 5, flagEmoji: "🇦🇷", isEnabled: true },
  { code: "AU", name: "Australia", currency: "AUD", currencySymbol: "A$", language: "English", languageCode: "en", taxRate: 10, shippingBaseRate: 8, commissionRate: 5, flagEmoji: "🇦🇺", isEnabled: true },
  { code: "BD", name: "Bangladesh", currency: "BDT", currencySymbol: "৳", language: "Bengali", languageCode: "bn", taxRate: 15, shippingBaseRate: 3, commissionRate: 5, flagEmoji: "🇧🇩", isEnabled: true },
  { code: "BR", name: "Brazil", currency: "BRL", currencySymbol: "R$", language: "Portuguese", languageCode: "pt", taxRate: 17, shippingBaseRate: 6, commissionRate: 5, flagEmoji: "🇧🇷", isEnabled: true },
  { code: "CA", name: "Canada", currency: "CAD", currencySymbol: "C$", language: "English", languageCode: "en", taxRate: 5, shippingBaseRate: 7, commissionRate: 5, flagEmoji: "🇨🇦", isEnabled: true },
  { code: "CH", name: "Switzerland", currency: "CHF", currencySymbol: "Fr", language: "German", languageCode: "de", taxRate: 7.7, shippingBaseRate: 9, commissionRate: 5, flagEmoji: "🇨🇭", isEnabled: true },
  { code: "CN", name: "China", currency: "CNY", currencySymbol: "¥", language: "Chinese", languageCode: "zh", taxRate: 13, shippingBaseRate: 2, commissionRate: 5, flagEmoji: "🇨🇳", isEnabled: true },
  { code: "DE", name: "Germany", currency: "EUR", currencySymbol: "€", language: "German", languageCode: "de", taxRate: 19, shippingBaseRate: 6, commissionRate: 5, flagEmoji: "🇩🇪", isEnabled: true },
  { code: "EG", name: "Egypt", currency: "EGP", currencySymbol: "E£", language: "Arabic", languageCode: "ar", taxRate: 14, shippingBaseRate: 4, commissionRate: 5, flagEmoji: "🇪🇬", isEnabled: true },
  { code: "ES", name: "Spain", currency: "EUR", currencySymbol: "€", language: "Spanish", languageCode: "es", taxRate: 21, shippingBaseRate: 6, commissionRate: 5, flagEmoji: "🇪🇸", isEnabled: true },
  { code: "FR", name: "France", currency: "EUR", currencySymbol: "€", language: "French", languageCode: "fr", taxRate: 20, shippingBaseRate: 6, commissionRate: 5, flagEmoji: "🇫🇷", isEnabled: true },
  { code: "GB", name: "United Kingdom", currency: "GBP", currencySymbol: "£", language: "English", languageCode: "en", taxRate: 20, shippingBaseRate: 7, commissionRate: 5, flagEmoji: "🇬🇧", isEnabled: true },
  { code: "GH", name: "Ghana", currency: "GHS", currencySymbol: "₵", language: "English", languageCode: "en", taxRate: 12.5, shippingBaseRate: 4, commissionRate: 5, flagEmoji: "🇬🇭", isEnabled: true },
  { code: "ID", name: "Indonesia", currency: "IDR", currencySymbol: "Rp", language: "Indonesian", languageCode: "id", taxRate: 11, shippingBaseRate: 3, commissionRate: 5, flagEmoji: "🇮🇩", isEnabled: true },
  { code: "IN", name: "India", currency: "INR", currencySymbol: "₹", language: "Hindi", languageCode: "hi", taxRate: 18, shippingBaseRate: 3, commissionRate: 5, flagEmoji: "🇮🇳", isEnabled: true },
  { code: "IQ", name: "Iraq", currency: "IQD", currencySymbol: "ع.د", language: "Arabic", languageCode: "ar", taxRate: 0, shippingBaseRate: 5, commissionRate: 5, flagEmoji: "🇮🇶", isEnabled: true },
  { code: "IT", name: "Italy", currency: "EUR", currencySymbol: "€", language: "Italian", languageCode: "it", taxRate: 22, shippingBaseRate: 6, commissionRate: 5, flagEmoji: "🇮🇹", isEnabled: true },
  { code: "JO", name: "Jordan", currency: "JOD", currencySymbol: "د.أ", language: "Arabic", languageCode: "ar", taxRate: 16, shippingBaseRate: 5, commissionRate: 5, flagEmoji: "🇯🇴", isEnabled: true },
  { code: "JP", name: "Japan", currency: "JPY", currencySymbol: "¥", language: "Japanese", languageCode: "ja", taxRate: 10, shippingBaseRate: 8, commissionRate: 5, flagEmoji: "🇯🇵", isEnabled: true },
  { code: "KE", name: "Kenya", currency: "KES", currencySymbol: "KSh", language: "English", languageCode: "en", taxRate: 16, shippingBaseRate: 4, commissionRate: 5, flagEmoji: "🇰🇪", isEnabled: true },
  { code: "KR", name: "South Korea", currency: "KRW", currencySymbol: "₩", language: "Korean", languageCode: "ko", taxRate: 10, shippingBaseRate: 5, commissionRate: 5, flagEmoji: "🇰🇷", isEnabled: true },
  { code: "KW", name: "Kuwait", currency: "KWD", currencySymbol: "د.ك", language: "Arabic", languageCode: "ar", taxRate: 0, shippingBaseRate: 6, commissionRate: 5, flagEmoji: "🇰🇼", isEnabled: true },
  { code: "LB", name: "Lebanon", currency: "LBP", currencySymbol: "ل.ل", language: "Arabic", languageCode: "ar", taxRate: 11, shippingBaseRate: 5, commissionRate: 5, flagEmoji: "🇱🇧", isEnabled: true },
  { code: "LY", name: "Libya", currency: "LYD", currencySymbol: "ل.د", language: "Arabic", languageCode: "ar", taxRate: 0, shippingBaseRate: 5, commissionRate: 5, flagEmoji: "🇱🇾", isEnabled: true },
  { code: "MA", name: "Morocco", currency: "MAD", currencySymbol: "د.م.", language: "Arabic", languageCode: "ar", taxRate: 20, shippingBaseRate: 4, commissionRate: 5, flagEmoji: "🇲🇦", isEnabled: true },
  { code: "MX", name: "Mexico", currency: "MXN", currencySymbol: "Mex$", language: "Spanish", languageCode: "es", taxRate: 16, shippingBaseRate: 6, commissionRate: 5, flagEmoji: "🇲🇽", isEnabled: true },
  { code: "MY", name: "Malaysia", currency: "MYR", currencySymbol: "RM", language: "Malay", languageCode: "ms", taxRate: 6, shippingBaseRate: 4, commissionRate: 5, flagEmoji: "🇲🇾", isEnabled: true },
  { code: "NG", name: "Nigeria", currency: "NGN", currencySymbol: "₦", language: "English", languageCode: "en", taxRate: 7.5, shippingBaseRate: 4, commissionRate: 5, flagEmoji: "🇳🇬", isEnabled: true },
  { code: "NL", name: "Netherlands", currency: "EUR", currencySymbol: "€", language: "Dutch", languageCode: "nl", taxRate: 21, shippingBaseRate: 6, commissionRate: 5, flagEmoji: "🇳🇱", isEnabled: true },
  { code: "NZ", name: "New Zealand", currency: "NZD", currencySymbol: "NZ$", language: "English", languageCode: "en", taxRate: 15, shippingBaseRate: 8, commissionRate: 5, flagEmoji: "🇳🇿", isEnabled: true },
  { code: "OM", name: "Oman", currency: "OMR", currencySymbol: "ر.ع.", language: "Arabic", languageCode: "ar", taxRate: 5, shippingBaseRate: 6, commissionRate: 5, flagEmoji: "🇴🇲", isEnabled: true },
  { code: "PH", name: "Philippines", currency: "PHP", currencySymbol: "₱", language: "Filipino", languageCode: "fil", taxRate: 12, shippingBaseRate: 4, commissionRate: 5, flagEmoji: "🇵🇭", isEnabled: true },
  { code: "PK", name: "Pakistan", currency: "PKR", currencySymbol: "₨", language: "Urdu", languageCode: "ur", taxRate: 17, shippingBaseRate: 3, commissionRate: 5, flagEmoji: "🇵🇰", isEnabled: true },
  { code: "PL", name: "Poland", currency: "PLN", currencySymbol: "zł", language: "Polish", languageCode: "pl", taxRate: 23, shippingBaseRate: 5, commissionRate: 5, flagEmoji: "🇵🇱", isEnabled: true },
  { code: "PT", name: "Portugal", currency: "EUR", currencySymbol: "€", language: "Portuguese", languageCode: "pt", taxRate: 23, shippingBaseRate: 6, commissionRate: 5, flagEmoji: "🇵🇹", isEnabled: true },
  { code: "QA", name: "Qatar", currency: "QAR", currencySymbol: "ر.ق", language: "Arabic", languageCode: "ar", taxRate: 0, shippingBaseRate: 6, commissionRate: 5, flagEmoji: "🇶🇦", isEnabled: true },
  { code: "RO", name: "Romania", currency: "RON", currencySymbol: "lei", language: "Romanian", languageCode: "ro", taxRate: 19, shippingBaseRate: 5, commissionRate: 5, flagEmoji: "🇷🇴", isEnabled: true },
  { code: "RU", name: "Russia", currency: "RUB", currencySymbol: "₽", language: "Russian", languageCode: "ru", taxRate: 20, shippingBaseRate: 6, commissionRate: 5, flagEmoji: "🇷🇺", isEnabled: false },
  { code: "SA", name: "Saudi Arabia", currency: "SAR", currencySymbol: "ر.س", language: "Arabic", languageCode: "ar", taxRate: 15, shippingBaseRate: 5, commissionRate: 5, flagEmoji: "🇸🇦", isEnabled: true },
  { code: "SE", name: "Sweden", currency: "SEK", currencySymbol: "kr", language: "Swedish", languageCode: "sv", taxRate: 25, shippingBaseRate: 7, commissionRate: 5, flagEmoji: "🇸🇪", isEnabled: true },
  { code: "SG", name: "Singapore", currency: "SGD", currencySymbol: "S$", language: "English", languageCode: "en", taxRate: 9, shippingBaseRate: 5, commissionRate: 5, flagEmoji: "🇸🇬", isEnabled: true },
  { code: "SY", name: "Syria", currency: "SYP", currencySymbol: "£S", language: "Arabic", languageCode: "ar", taxRate: 0, shippingBaseRate: 5, commissionRate: 5, flagEmoji: "🇸🇾", isEnabled: false },
  { code: "TH", name: "Thailand", currency: "THB", currencySymbol: "฿", language: "Thai", languageCode: "th", taxRate: 7, shippingBaseRate: 4, commissionRate: 5, flagEmoji: "🇹🇭", isEnabled: true },
  { code: "TN", name: "Tunisia", currency: "TND", currencySymbol: "د.ت", language: "Arabic", languageCode: "ar", taxRate: 19, shippingBaseRate: 4, commissionRate: 5, flagEmoji: "🇹🇳", isEnabled: true },
  { code: "TR", name: "Turkey", currency: "TRY", currencySymbol: "₺", language: "Turkish", languageCode: "tr", taxRate: 18, shippingBaseRate: 5, commissionRate: 5, flagEmoji: "🇹🇷", isEnabled: true },
  { code: "TW", name: "Taiwan", currency: "TWD", currencySymbol: "NT$", language: "Chinese", languageCode: "zh", taxRate: 5, shippingBaseRate: 4, commissionRate: 5, flagEmoji: "🇹🇼", isEnabled: true },
  { code: "TZ", name: "Tanzania", currency: "TZS", currencySymbol: "TSh", language: "Swahili", languageCode: "sw", taxRate: 18, shippingBaseRate: 4, commissionRate: 5, flagEmoji: "🇹🇿", isEnabled: true },
  { code: "UA", name: "Ukraine", currency: "UAH", currencySymbol: "₴", language: "Ukrainian", languageCode: "uk", taxRate: 20, shippingBaseRate: 5, commissionRate: 5, flagEmoji: "🇺🇦", isEnabled: true },
  { code: "US", name: "United States", currency: "USD", currencySymbol: "$", language: "English", languageCode: "en", taxRate: 0, shippingBaseRate: 8, commissionRate: 5, flagEmoji: "🇺🇸", isEnabled: true },
  { code: "VN", name: "Vietnam", currency: "VND", currencySymbol: "₫", language: "Vietnamese", languageCode: "vi", taxRate: 10, shippingBaseRate: 3, commissionRate: 5, flagEmoji: "🇻🇳", isEnabled: true },
  { code: "YE", name: "Yemen", currency: "YER", currencySymbol: "﷼", language: "Arabic", languageCode: "ar", taxRate: 0, shippingBaseRate: 5, commissionRate: 5, flagEmoji: "🇾🇪", isEnabled: false },
  { code: "ZA", name: "South Africa", currency: "ZAR", currencySymbol: "R", language: "English", languageCode: "en", taxRate: 15, shippingBaseRate: 5, commissionRate: 5, flagEmoji: "🇿🇦", isEnabled: true },
];

async function main() {
  console.log(`Seeding ${COUNTRIES.length} countries…`);

  for (const c of COUNTRIES) {
    await pool.query(
      `INSERT INTO countries
        (code, name, currency, currency_symbol, language, language_code,
         tax_rate, shipping_base_rate, commission_rate, flag_emoji, is_enabled)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       ON CONFLICT (code) DO NOTHING`,
      [
        c.code, c.name, c.currency, c.currencySymbol,
        c.language, c.languageCode, c.taxRate,
        c.shippingBaseRate, c.commissionRate, c.flagEmoji, c.isEnabled,
      ]
    );
  }

  console.log("Done ✓");
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
