import { extra } from "./extension.js";
export const products = [
  [12, "Sole Lounge", "Chairs", 32500, "Mustard upholstery · tapered legs"],
  [7, "Dune Trio", "Lighting", 16400, "Brushed brass · warm pendants"],
  [8, "Noor Sofa", "Sofas", 89000, "Deep teal velvet · three seats"],
  [3, "Tala Stool", "Stools", 8500, "Natural timber · square seat"],
  [13, "Ravi Chair", "Chairs", 19000, "Olive upholstery · angled base"],
  [9, "Ember Sofa", "Sofas", 76000, "Burnt orange · soft woven finish"],
  [4, "Halo Pendant", "Lighting", 9400, "Matte white · wide shade"],
  [10, "Mira Chair", "Chairs", 28500, "Ivory button tufting · curved back"],
  [1, "Cloud Sofa", "Sofas", 64500, "Soft grey fabric · dark legs"],
  [2, "Line Lamp", "Lighting", 11500, "Graphite finish · angled shade"],
  [11, "Sora Sectional", "Sofas", 125000, "Pale linen · corner seating"],
  [6, "Loft Armchair", "Chairs", 39000, "Charcoal cushions · open frame"],
  [27, "Siena Sofa", "Sofas", 118000, "Honey leather · oak plinth"],
  [38, "Yara Chair", "Chairs", 25500, "Warm oak · black frame"],
  [37, "Arc Task Lamp", "Lighting", 12900, "Charcoal steel · adjustable shade"],
  [54, "Eames Side Chair", "Chairs", 18200, "Black shell · timber legs"],
  [32, "Indigo Table", "Dining", 86500, "Deep oak · long rectangular top"],
  [34, "Alba Table", "Dining", 64500, "Light oak · slim legs"],
  [35, "Luna Table", "Dining", 44900, "Round white top · compact base"],
  [42, "Sage Dining Set", "Dining", 145000, "Oak table · six green chairs"],
  [22, "Nila Bed", "Beds", 109000, "Light oak · low profile"],
  [24, "Meadow Bed", "Beds", 83000, "Timber bed · natural finish"],
  [29, "Slate Bed", "Beds", 129900, "Upholstered frame · tall headboard"],
  [30, "Pearl Bed", "Beds", 135000, "Tufted velvet · winged headboard"],
]
  .map(([image, name, category, price, detail]) => ({
    image,
    name,
    category,
    price,
    detail,
    stock: 12,
  }))
  .concat(extra);
export const stages = ["Placed", "Confirmed", "Shipped", "Delivered"];
export const shipping = (sum) => (sum >= 50000 || !sum ? 0 : 1500);
export const allowed = products.map((p) => p.image);
export const discount = (sum, code) =>
  code === "STUDIO10" ? Math.floor(sum / 10) : 0;
