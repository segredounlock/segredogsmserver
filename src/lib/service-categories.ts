/**
 * Utility: extract brand from service name
 */

const BRAND_PATTERNS: { brand: string; patterns: RegExp[] }[] = [
  { brand: 'Samsung', patterns: [/samsung/i] },
  { brand: 'Apple/iPhone', patterns: [/iphone/i, /ipad/i, /apple/i, /icloud/i, /ios/i, /iremoval/i, /fmi/i, /activation lock/i] },
  { brand: 'Xiaomi', patterns: [/xiaomi/i, /redmi/i, /poco/i, /mi\s/i] },
  { brand: 'Huawei', patterns: [/huawei/i, /honor/i] },
  { brand: 'Motorola', patterns: [/motorola/i, /moto\s/i] },
  { brand: 'LG', patterns: [/\blg\b/i] },
  { brand: 'Google', patterns: [/google/i, /pixel/i] },
  { brand: 'Nokia', patterns: [/nokia/i] },
  { brand: 'OnePlus', patterns: [/oneplus/i] },
  { brand: 'Sony', patterns: [/sony/i, /xperia/i] },
  { brand: 'Oppo', patterns: [/oppo/i, /realme/i] },
  { brand: 'Vivo', patterns: [/\bvivo\b/i] },
];

export function extractBrand(serviceName: string): string | null {
  for (const { brand, patterns } of BRAND_PATTERNS) {
    if (patterns.some(p => p.test(serviceName))) return brand;
  }
  return null;
}

export function extractBrandsFromServices(services: { name: string }[]): { brand: string; count: number }[] {
  const map = new Map<string, number>();
  for (const s of services) {
    const brand = extractBrand(s.name);
    if (brand) map.set(brand, (map.get(brand) || 0) + 1);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([brand, count]) => ({ brand, count }));
}
