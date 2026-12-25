export const APP_NAME = "PixelMart";
export const APP_TAGLINE = "Digital assets, ready to ship.";
export const APP_DESCRIPTION = "A curated marketplace for creators and builders to buy and sell high-quality digital products.";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Explore Products" },
  { href: "/become-a-seller", label: "Become a Seller" },
];

export const FOOTER_LINKS = [
  { href: "/products", label: "Explore" },
  { href: "/become-a-seller", label: "Sell on PixelMart" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms" },
];

export const CATEGORIES_FALLBACK = [
  "UI Kits",
  "Templates",
  "Illustrations",
  "Icons",
  "Fonts",
  "Code Snippets",
  "E-books",
  "Presentations",
];

export const FILE_TYPES = ["ZIP", "PDF", "PSD", "FIG", "AI", "SVG", "PNG", "MP4"];

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "popular", label: "Most Popular" },
];

export const ROLE_DASHBOARD = {
  buyer: "/dashboard/buyer",
  seller: "/dashboard/seller",
  admin: "/dashboard/admin",
};

export function dashboardForRole(role) {
  return ROLE_DASHBOARD[role] || "/dashboard/buyer";
}
