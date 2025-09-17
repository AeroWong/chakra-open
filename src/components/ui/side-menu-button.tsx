'use client';

import { motion } from 'framer-motion';

interface SideMenuButtonProps {
  isOpen: boolean;
  onClick: () => void;
}

export function SideMenuButton({ isOpen, onClick }: SideMenuButtonProps) {
  return (
    <button
      onClick={onClick}
      className="relative w-6 h-6 flex flex-col justify-center items-center space-y-1"
      aria-label="Toggle menu"
    >
      <motion.span
        animate={isOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
        className="w-6 h-0.5 bg-gray-600 block"
        transition={{ duration: 0.2 }}
      />
      <motion.span
        animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
        className="w-6 h-0.5 bg-gray-600 block"
        transition={{ duration: 0.2 }}
      />
      <motion.span
        animate={isOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
        className="w-6 h-0.5 bg-gray-600 block"
        transition={{ duration: 0.2 }}
      />
    </button>
  );
}