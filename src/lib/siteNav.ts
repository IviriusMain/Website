import type { icons } from './icons';

export interface NavItem {
  title: string;
  href: string;
  icon: keyof typeof icons;
  image?: string;
}

export interface NavGroup {
  title: string;
  icon: keyof typeof icons;
  items: NavItem[];
}

export const homeItem: NavItem = { title: 'Home', href: '/', icon: 'home' };

export const navGroups: NavGroup[] = [
  {
    title: 'Apps and Tools',
    icon: 'apps',
    items: [
      {
        title: 'Ivirius Text Editor',
        href: 'https://apps.microsoft.com/detail/9mv281zzf51p?hl=en-US&gl=US',
        icon: 'textEditor',
        image: '/apps/ivr-editor.png'
      },
      {
        title: 'Ivirius Text Editor Plus',
        href: 'https://apps.microsoft.com/detail/9n4t9h9182j5?hl=en-US&gl=US',
        icon: 'textEditorPlus',
        image: '/apps/ivr-plus.png'
      },
      { title: 'Rebound', href: '/rebound', icon: 'rebound', image: '/rebound/Rebound.svg' }
    ]
  },
  {
    title: 'Community',
    icon: 'community',
    items: [
      { title: 'Docs', href: '/docs', icon: 'docs' },
      { title: 'News', href: '/news', icon: 'news' },
      { title: 'Discord Server', href: '/discord', icon: 'discord' },
      { title: 'Fluxer Server', href: '/fluxer', icon: 'fluxer' }
    ]
  }
];

export const contactItem: NavItem = { title: 'Contact', href: '/contact', icon: 'contact' };
