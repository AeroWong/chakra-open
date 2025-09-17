'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { useNavigation } from '@/hooks/useNavigation';

interface AnimatedNavigationTabsProps {
  className?: string;
  onItemClick?: () => void;
}

export function AnimatedNavigationTabs({ 
  className = '', 
  onItemClick 
}: AnimatedNavigationTabsProps) {
  const { isActive, navigationItems, getActiveIndex } = useNavigation();
  const [currentLink, setCurrentLink] = useState<{
    index: number;
    left: number;
    width: number;
  }>({ index: 0, left: 0, width: 0 });

  const updateActiveIndicator = (index: number) => {
    const element = document.getElementById(`nav-btn-${index}`);
    if (element) {
      const rect = element.getBoundingClientRect();
      const container = element.parentElement?.getBoundingClientRect();
      
      setCurrentLink({
        index,
        left: rect.left - (container?.left || 0),
        width: rect.width
      });
    }
  };

  useEffect(() => {
    const activeIndex = getActiveIndex();
    if (activeIndex >= 0) {
      updateActiveIndicator(activeIndex);
    }
  }, [getActiveIndex]);

  return (
    <div className={`w-fit relative border border-neutral-300 rounded-full flex gap-5 items-center justify-center p-2 backdrop-blur-2xl text-base ${className}`}>
      {navigationItems.map((item, index) => (
        <Link
          key={item.key}
          href={item.href}
          onClick={() => {
            updateActiveIndicator(index);
            onItemClick?.();
          }}
        >
          <button
            id={`nav-btn-${index}`}
            className={twMerge(
              'transition-colors duration-200 flex items-center justify-center rounded-full h-fit px-2 py-2 text-nowrap text-base',
              isActive(item.href) && 'text-white'
            )}
          >
            {item.label}
          </button>
        </Link>
      ))}
      
      {/* Animated indicator */}
      <div className="absolute inset-0 h-full p-2 -z-[1] overflow-hidden">
        <div className="relative h-full w-full overflow-hidden">
          <div
            style={{
              left: `${currentLink.left}px`,
              width: `${currentLink.width}px`,
            }}
            className="transition-all duration-300 absolute top-1/2 -translate-y-1/2 h-full rounded-full bg-neutral-950 -z-[1]"
          />
        </div>
      </div>
    </div>
  );
}
