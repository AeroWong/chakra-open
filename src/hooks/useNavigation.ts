'use client';

import { usePathname } from 'next/navigation';
import { navigationItems, type NavigationItem } from '@/config/navigation';

export const useNavigation = () => {
  const pathname = usePathname();
  
  const isActive = (href: string): boolean => pathname === href;
  
  const getActiveItem = (): NavigationItem | undefined => 
    navigationItems.find(item => isActive(item.href));
  
  const getActiveIndex = (): number => 
    navigationItems.findIndex(item => isActive(item.href));
  
  return { 
    isActive, 
    getActiveItem, 
    getActiveIndex, 
    navigationItems,
    pathname 
  };
};
