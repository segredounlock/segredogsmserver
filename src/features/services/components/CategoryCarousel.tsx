import { useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getCategoryIcon } from '@/features/services/lib/category-icons';

interface CategoryItem {
  name: string;
  count: number;
}

// Deterministic color palette for categories
const categoryColors = [
  { bg: 'bg-red-500', text: 'text-white' },
  { bg: 'bg-cyan-500', text: 'text-white' },
  { bg: 'bg-orange-500', text: 'text-white' },
  { bg: 'bg-emerald-500', text: 'text-white' },
  { bg: 'bg-pink-500', text: 'text-white' },
  { bg: 'bg-amber-500', text: 'text-white' },
  { bg: 'bg-violet-500', text: 'text-white' },
  { bg: 'bg-sky-500', text: 'text-white' },
  { bg: 'bg-rose-500', text: 'text-white' },
  { bg: 'bg-teal-500', text: 'text-white' },
];

const getInitials = (name: string) => {
  // Remove emojis and special chars
  const clean = name.replace(/[✔️❤️‼️✅🔓💰📱⚡]/g, '').trim();
  const words = clean.split(/[\s\-\/]+/).filter(w => w.length > 0);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return clean.substring(0, 2).toUpperCase();
};

const getShortName = (name: string) => {
  // Remove emojis and trim
  return name.replace(/[✔️❤️‼️✅🔓💰📱⚡]/g, '').trim();
};

interface CategoryCarouselProps {
  categories: CategoryItem[];
  selected: string;
  onSelect: (name: string) => void;
}

export const CategoryCarousel = ({ categories, selected, onSelect }: CategoryCarouselProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const amount = 240;
    scrollRef.current.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
  };

  if (categories.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="h-5 w-1 rounded-full bg-emerald-500" />
        <h3 className="text-sm font-heading font-bold text-emerald-400 uppercase tracking-wider">
          Categorias
        </h3>
      </div>

      <div className="relative group">
        {/* Left arrow */}
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 h-8 w-8 rounded-full bg-background/80 backdrop-blur-sm border border-border/50 flex items-center justify-center text-muted-foreground hover:text-foreground transition-all opacity-0 group-hover:opacity-100 shadow-lg -ml-2"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {/* Scrollable container */}
        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto scrollbar-hide pb-2"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {/* "All" card */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect('')}
            className={`flex flex-col items-center gap-2.5 min-w-[120px] p-4 rounded-xl border transition-all ${
              selected === ''
                ? 'border-emerald-500/50 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                : 'border-border/30 bg-card hover:border-border/60'
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg">
              <span className="text-sm font-bold text-white">ALL</span>
            </div>
            <span className="text-xs font-medium text-center leading-tight line-clamp-2">
              Todos
            </span>
          </motion.button>

          {categories.map((cat, i) => {
            const color = categoryColors[i % categoryColors.length];
            const isSelected = selected === cat.name;
            const iconImg = getCategoryIcon(cat.name);
            return (
              <motion.button
                key={cat.name}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onSelect(cat.name)}
                className={`flex flex-col items-center gap-2.5 min-w-[120px] p-4 rounded-xl border transition-all ${
                  isSelected
                    ? 'border-primary/50 bg-primary/10 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
                    : 'border-border/30 bg-card hover:border-border/60'
                }`}
              >
                {iconImg ? (
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-card/50 overflow-hidden shadow-lg">
                    <img
                      src={iconImg}
                      alt={cat.name}
                      loading="lazy"
                      width={48}
                      height={48}
                      className="h-full w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color.bg} shadow-lg`}>
                    <span className={`text-sm font-bold ${color.text}`}>
                      {getInitials(cat.name)}
                    </span>
                  </div>
                )}
                <span className={`text-xs font-medium text-center leading-tight line-clamp-2 ${
                  isSelected ? 'text-primary' : ''
                }`}>
                  {getShortName(cat.name)}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Right arrow */}
        <button
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 h-8 w-8 rounded-full bg-background/80 backdrop-blur-sm border border-border/50 flex items-center justify-center text-muted-foreground hover:text-foreground transition-all opacity-0 group-hover:opacity-100 shadow-lg -mr-2"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
