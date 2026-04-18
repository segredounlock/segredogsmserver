// Barrel exports for services feature
export { default as Services } from './pages/Services';
export { default as Favorites } from './pages/Favorites';
export { CategoryCarousel } from './components/CategoryCarousel';
export { AuthSkeleton } from './components/skeletons/AuthSkeleton';
export { ServicesSkeleton } from './components/skeletons/ServicesSkeleton';
export { useFavorites } from './hooks/useFavorites';
export type { FavoriteService } from './hooks/useFavorites';
export * from './lib/category-icons';
export * from './lib/service-categories';
export * from './lib/service-classifier';
