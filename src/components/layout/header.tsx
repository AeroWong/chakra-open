// src/components/layout/header.tsx
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { SideMenuButton } from '@/components/ui/side-menu-button';
import { Search } from '@/components/ui/search';
import { NavigationTabs } from '@/components/navigation/NavigationTabs';

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSearchResultClick = () => {
    setIsMobileMenuOpen(false);
  };

  const handleMobileNavClick = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="bg-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-2xl font-bold text-gray-900">Chakra Open</span>
          </Link>

          {/* Desktop Search Bar */}
          <div className="hidden lg:flex flex-1 ml-6 text-base">
            <Search 
              placeholder="Search for books or people"
              onResultClick={handleSearchResultClick}
            />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center ml-4">
            <NavigationTabs 
              variant="header-desktop"
              onItemClick={handleMobileNavClick}
            />
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden ml-auto">
            <SideMenuButton 
              isOpen={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            />
          </div>
        </div>

        {/* Mobile Search Bar */}
        {isMobileMenuOpen && (
          <div className="lg:hidden w-full pb-4 px-4">
            <div className="flex justify-center">
              <div className="max-w-sm">
                <Search 
                  placeholder="Search for books or people"
                  onResultClick={handleSearchResultClick}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="absolute left-0 top-full w-full bg-white shadow-lg z-50 animate-dropdown">
          <div className="p-6">
            <NavigationTabs 
              variant="header-mobile"
              onItemClick={handleMobileNavClick}
            />
          </div>
        </div>
      )}
    </header>
  );
}