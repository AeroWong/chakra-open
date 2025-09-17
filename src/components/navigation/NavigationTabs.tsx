'use client';

import Link from 'next/link';
import { useNavigation } from '@/hooks/useNavigation';

interface NavigationTabsProps {
  variant: 'header-desktop' | 'header-mobile' | 'standalone';
  onItemClick?: () => void;
  className?: string;
}

export function NavigationTabs({ 
  variant, 
  onItemClick, 
  className = '' 
}: NavigationTabsProps) {
  const { isActive, navigationItems } = useNavigation();

  if (variant === 'header-desktop') {
    return (
      <div className={`flex items-center space-x-1 bg-white rounded-full px-1 py-1 ${className}`}>
        {navigationItems.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            onClick={onItemClick}
            className={`px-3 py-2 rounded-full font-medium text-base transition-colors ${
              isActive(item.href)
                ? 'bg-neutral-900 text-white'
                : 'text-neutral-900 hover:bg-neutral-100'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>
    );
  }

  if (variant === 'header-mobile') {
    return (
      <div className={`flex flex-col items-center ${className}`}>
        {navigationItems.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            onClick={onItemClick}
            className="block px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors text-center"
          >
            {item.label}
          </Link>
        ))}
      </div>
    );
  }

  // Standalone variant (replaces old NavBar)
  return (
    <div className={`w-fit relative border border-neutral-300 rounded-full flex gap-5 items-center justify-center p-2 backdrop-blur-2xl text-base ${className}`}>
      {navigationItems.map((item, index) => (
        <Link
          key={item.key}
          href={item.href}
          onClick={onItemClick}
          className={`px-4 py-2 rounded-full transition-colors ${
            isActive(item.href)
              ? 'bg-neutral-950 text-white'
              : 'text-neutral-900 hover:bg-neutral-100'
          }`}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}
