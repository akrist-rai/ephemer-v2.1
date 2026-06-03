import type React from 'react';
import type { DomainPageProps } from '../components/domains/types';

export type DomainLayout = 'dsa' | 'ctf' | 'ml';

/**
 * Single source of truth mapping domain strings (as stored in Arc.domain) to
 * their layout type. Add one line here when introducing a new domain.
 */
export const DOMAIN_LAYOUTS: Record<string, DomainLayout> = {
  'ALGORITHMS':         'dsa',
  'DATA STRUCTURES':    'dsa',
  'COMP. PROG':         'dsa',
  'PROGRAMMING BASICS': 'dsa',
  'CYBERSECURITY':      'ctf',
  'MACHINE LEARNING':   'ml',
  'NETWORKS':           'ctf',
  'MATHEMATICS':        'ctf',
  'PROBABILITY':        'ctf',
};

export type LayoutComponents = {
  dsa: React.ComponentType<DomainPageProps>;
  ctf: React.ComponentType<DomainPageProps>;
  ml:  React.ComponentType<DomainPageProps>;
};

export function getDomainLayout(domain: string | null | undefined): DomainLayout {
  return (domain && DOMAIN_LAYOUTS[domain]) || 'ctf';
}
