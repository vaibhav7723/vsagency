import content from "./content.json";
export const slug = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const industries = [
  "Medical Stores",
  "Healthcare",
  "Hotels",
  "Restaurants",
  "Travel Agencies",
  "Real Estate",
  "Education",
  "Fitness",
  "Fashion",
  "Retail",
];
export const demos = [
  "CarePlus Medical Store",
  "Alpine Escape Travel Agency",
  "Urban Bites Restaurant",
  "Royal Haven Hotel",
  "IronCore Fitness",
  "Modern Nest Real Estate",
];
export const ids = [0, 4, 3, 2, 7, 5];
export const names = [
  "Starter",
  "Business",
  "Business Plus",
  "E-commerce",
  "Premium 3D",
];
export const paths = [
  "",
  "services",
  "industries",
  "portfolio",
  "about",
  "pricing",
  "cost-calculator",
  "contact",
  "blog",
  "privacy-policy",
  "terms-and-conditions",
  "refund-policy",
  ...content.services.map((x) => "services/" + slug(x)),
  ...industries.map((x) => "industries/" + slug(x)),
  ...demos.flatMap((x) => ["portfolio/", "demo/"].map((p) => p + slug(x))),
];
export const money = (x: number) => "₹" + Number(x).toLocaleString("en-IN");
