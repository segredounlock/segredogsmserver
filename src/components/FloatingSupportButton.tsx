import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export const FloatingSupportButton = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const unreadCount = 2; // demo

  // Hide on admin, support, and login pages
  if (location.pathname.startsWith('/admin') || location.pathname === '/support' || location.pathname === '/login' || location.pathname === '/signup') {
    return null;
  }

  return (
    <motion.button
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 1 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={() => navigate('/support')}
      className="fixed bottom-[5.5rem] right-4 md:bottom-6 md:right-6 z-50 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-glow flex items-center justify-center"
    >
      <MessageCircle className="w-6 h-6" />
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-[10px] font-bold text-white flex items-center justify-center">
          {unreadCount}
        </span>
      )}
    </motion.button>
  );
};
