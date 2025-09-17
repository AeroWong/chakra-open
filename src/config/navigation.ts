export interface NavigationItem {
  label: string;
  href: string;
  key: string;
}

export const navigationItems: NavigationItem[] = [
  { label: 'People', href: '/people', key: 'people' },
  { label: 'Books', href: '/books', key: 'books' }
] as const;

export type NavigationKey = typeof navigationItems[number]['key'];
