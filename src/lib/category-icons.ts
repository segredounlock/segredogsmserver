import iphoneUnlock from '@/assets/cat-iphone-unlock.png';
import bypassIos from '@/assets/cat-bypass-ios.png';
import icloud from '@/assets/cat-icloud.png';
import samsung from '@/assets/cat-samsung.png';
import frp from '@/assets/cat-frp.png';
import xiaomi from '@/assets/cat-xiaomi.png';
import huawei from '@/assets/cat-huawei.png';
import lgGoogle from '@/assets/cat-lg-google.png';
import motorola from '@/assets/cat-motorola.png';
import tools from '@/assets/cat-tools.png';
import rental from '@/assets/cat-rental.png';
import international from '@/assets/cat-international.png';
import imeiCheck from '@/assets/cat-imei-check.png';
import info from '@/assets/cat-info.png';

interface IconRule {
  keywords: string[];
  icon: string;
}

// Order matters — most specific first
const RULES: IconRule[] = [
  { keywords: ['frp'], icon: frp },
  { keywords: ['icloud'], icon: icloud },
  { keywords: ['bypass'], icon: bypassIos },
  { keywords: ['xiaomi', 'redmi', 'poco', 'mi account'], icon: xiaomi },
  { keywords: ['samsung'], icon: samsung },
  { keywords: ['huawei', 'honor'], icon: huawei },
  { keywords: ['motorola', 'moto'], icon: motorola },
  { keywords: ['lg', 'google', 'pixel'], icon: lgGoogle },
  { keywords: ['iphone', 'apple', 'ios'], icon: iphoneUnlock },
  { keywords: ['imei', 'consulta', 'check'], icon: imeiCheck },
  { keywords: ['info'], icon: info },
  { keywords: ['internacional', 'international', 't-mobile', 'tmobile', 'usa', 'at&t', 'verizon', 'sprint'], icon: international },
  { keywords: ['aluguel', 'rental', 'rent'], icon: rental },
  { keywords: ['ferramenta', 'tool', 'ativa', 'cheetah', 'unlocktool', 'octoplus'], icon: tools },
];

export const getCategoryIcon = (name: string): string | null => {
  const lower = name.toLowerCase();
  for (const rule of RULES) {
    if (rule.keywords.some(k => lower.includes(k))) return rule.icon;
  }
  return null;
};
