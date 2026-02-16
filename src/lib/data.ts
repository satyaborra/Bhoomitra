export const schemes = [
  {
    id: 'pm-kisan',
    title: 'PM-Kisan Samman Nidhi',
    description:
      'A government scheme with the objective to supplement the financial needs of all landholding farmers.',
    eligibility: 'All landholding farmer families, subject to certain exclusion criteria.',
    guide: 'To apply for PM-Kisan, visit the official website or your nearest Common Service Centre. You will need your Aadhaar card and land records. The benefit is transferred directly to your bank account in three equal installments.',
  },
  {
    id: 'fasal-bima',
    title: 'Pradhan Mantri Fasal Bima Yojana',
    description: 'An insurance service for farmers for their yields.',
    eligibility: 'All farmers including sharecroppers and tenant farmers growing notified crops in the notified areas are eligible for coverage.',
    guide: 'Enrollment is done through banks, agricultural credit societies, or the national crop insurance portal. The premium is subsidized by the government. Claims are settled based on yield loss assessment.',
  },
  {
    id: 'kcc',
    title: 'Kisan Credit Card (KCC)',
    description: 'A credit scheme to provide affordable credit for farmers in India.',
    eligibility: 'All farmers, individuals/joint borrowers who are owner cultivators, tenant farmers, oral lessees & sharecroppers, etc.',
    guide: 'Apply for a KCC at any public sector bank. It provides a revolving credit limit that can be used for purchasing seeds, fertilizers, and other farming needs. Repayment is flexible based on the crop cycle.',
  },
];

export const marketData = {
  Maharashtra: {
    Wheat: { price: 2100, trend: 'up' },
    Cotton: { price: 7500, trend: 'down' },
    Rice: { price: 3200, trend: 'stable' },
  },
  Punjab: {
    Wheat: { price: 2150, trend: 'up' },
    Cotton: { price: 7300, trend: 'down' },
    Rice: { price: 3400, trend: 'up' },
  },
  Karnataka: {
    Wheat: { price: 2300, trend: 'up' },
    Cotton: { price: 7800, trend: 'stable' },
    Rice: { price: 3100, trend: 'down' },
  },
};

export type MarketData = typeof marketData;
export type Region = keyof MarketData;
export type Crop = keyof MarketData[Region];

export const historicalMarketData = [
  { name: 'Jan', Wheat: 1900, Rice: 3000 },
  { name: 'Feb', Wheat: 1950, Rice: 3050 },
  { name: 'Mar', Wheat: 2000, Rice: 3100 },
  { name: 'Apr', Wheat: 2050, Rice: 3150 },
  { name: 'May', Wheat: 2100, Rice: 3200 },
  { name: 'Jun', Wheat: 2150, Rice: 3250 },
];
