'use client';

import { useMemo } from 'react';
import type { NavItem } from '@/types';

/**
 * Simple hook to return navigation items.
 * Clerk RBAC has been removed — all nav items are visible.
 * Future: Add role-based filtering from Appwrite user profile.
 */
export function useFilteredNavItems(items: NavItem[]) {
  return useMemo(() => items, [items]);
}
