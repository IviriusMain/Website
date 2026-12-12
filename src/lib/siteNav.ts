import type { icons } from './icons';

export interface NavItem {
  title: string;
  href: string;
  icon: keyof typeof icons;
}

export const homeItem: NavItem = { title: 'Home', href: '/', icon: 'home' };

export const navGroups: { title: string; items: NavItem[] }[] = [
  {
    title: 'Apps and Tools',
    items: [
      {
        title: 'Ivirius Text Editor',
        href: 'https://apps.microsoft.com/detail/9mv281zzf51p?hl=en-US&gl=US',
        icon: 'textEditor'
      },
      {
        title: 'Ivirius Text Editor Plus',
        href: 'https://apps.microsoft.com/detail/9n4t9h9182j5?hl=en-US&gl=US',
        icon: 'textEditorPlus'
      },
      { title: 'Rebound', href: '/rebound', icon: 'rebound' }
    ]
  },
  {
    title: 'Community',
    items: [
      { title: 'Docs', href: '/docs', icon: 'docs' },
      { title: 'News', href: '/news', icon: 'news' },
      { title: 'Discord Server', href: '/discord', icon: 'discord' },
      { title: 'Fluxer Server', href: '/fluxer', icon: 'fluxer' }
    ]
  }
];

export const contactItem: NavItem = { title: 'Contact', href: '/contact', icon: 'contact' };
