import { NavItem } from '@/types';

/**
 * GoodNews navigation configuration.
 * Used for both the sidebar navigation and Cmd+K command palette.
 */
export const navItems: NavItem[] = [
  {
    title: 'Video Clips',
    url: '/dashboard/video-clips',
    icon: 'videoClips',
    isActive: true,
    shortcut: ['v', 'c'],
    items: [
      {
        title: 'DHM',
        url: '/dashboard/video-clips?source=dhm',
        icon: 'play'
      },
      {
        title: 'FLOW',
        url: '/dashboard/video-clips?source=flow',
        icon: 'play'
      },
      {
        title: 'Custom URL',
        url: '/dashboard/video-clips?source=custom',
        icon: 'play'
      }
    ]
  },
  {
    title: 'Quotes',
    url: '/dashboard/quotes',
    icon: 'quotes',
    isActive: false,
    shortcut: ['q', 'q'],
    items: []
  },
  {
    title: 'Graphics',
    url: '/dashboard/graphics',
    icon: 'graphics',
    isActive: false,
    shortcut: ['g', 'g'],
    items: []
  },
  {
    title: 'Thumbnails',
    url: '/dashboard/thumbnails',
    icon: 'thumbnails',
    isActive: false,
    shortcut: ['t', 't'],
    items: []
  },
  {
    title: 'History',
    url: '/dashboard/history',
    icon: 'history',
    isActive: false,
    shortcut: ['h', 'h'],
    items: []
  },
  {
    title: 'Settings',
    url: '/dashboard/settings',
    icon: 'settings',
    isActive: false,
    shortcut: ['s', 's'],
    items: []
  }
];
