import { useAppearanceStore } from '@/store/appearanceStore';
import { motion } from 'framer-motion';
import React, { ReactNode } from 'react';

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

export const pageVariants = {
  initial: {
    opacity: 0,
    y: 10,
  },
  enter: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.645, 0.045, 0.355, 1.000],
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: {
      duration: 0.2,
      ease: [0.645, 0.045, 0.355, 1.000],
    },
  },
};

const PageTransition: React.FC<PageTransitionProps> = ({ 
  children, 
  className = ''
}) => {
  const { animations } = useAppearanceStore();

  if (!animations) {
    return <div className={`w-full ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      initial="initial"
      animate="enter"
      exit="exit"
      variants={pageVariants}
      className={`w-full ${className}`}
    >
      {children}
    </motion.div>
  );
};

export default PageTransition;
