
import React from 'react';
import { Chef, MenuItem, UserRole } from './types';

export const MOCK_CHEFS: Chef[] = [
  {
    id: 'c1',
    name: 'Chef Marco Rossi',
    specialty: 'Italian Artisan',
    rating: 4.9,
    reviewCount: 128,
    avatar: 'https://picsum.photos/seed/chef1/400/400',
    description: 'Specializing in handmade pasta and seasonal Mediterranean dishes using only heritage flour and farm-fresh eggs.',
    location: 'Downtown Organic District',
    isOpen: true,
    menu: [
      {
        id: 'm1',
        name: 'Wild Mushroom Pappardelle',
        description: 'Freshly made pasta with foraged forest mushrooms, truffle oil, and aged parmesan.',
        price: 24.50,
        category: 'Pasta',
        image: 'https://picsum.photos/seed/m1/600/400',
        isVegetarian: true,
        isFreshnessVerified: true
      },
      {
        id: 'm2',
        name: 'Branzino al Sale',
        description: 'Salt-baked sea bass served with grilled seasonal greens and lemon butter sauce.',
        price: 32.00,
        category: 'Main',
        image: 'https://picsum.photos/seed/m2/600/400',
        isVegetarian: false,
        isFreshnessVerified: true
      }
    ]
  },
  {
    id: 'c2',
    name: 'Chef Yuki Tanaka',
    specialty: 'Modern Japanese',
    rating: 4.8,
    reviewCount: 95,
    avatar: 'https://picsum.photos/seed/chef2/400/400',
    description: 'Fusing traditional Edo-style sushi techniques with sustainable local seafood sourcing.',
    location: 'Bayside Waterfront',
    isOpen: true,
    menu: [
      {
        id: 'm3',
        name: 'Omakase Selection (12pc)',
        description: 'Chef\'s daily selection of the freshest catch from local sustainable fisheries.',
        price: 85.00,
        category: 'Sushi',
        image: 'https://picsum.photos/seed/m3/600/400',
        isVegetarian: false,
        isFreshnessVerified: true
      }
    ]
  },
  {
    id: 'c3',
    name: 'Chef Isabella Garcia',
    specialty: 'Gourmet Tapas',
    rating: 4.7,
    reviewCount: 210,
    avatar: 'https://picsum.photos/seed/chef3/400/400',
    description: 'Vibrant Spanish flavors reimagined. Small plates with massive soul.',
    location: 'Old Town Square',
    isOpen: true,
    menu: [
      {
        id: 'm4',
        name: 'Patatas Bravas Deluxe',
        description: 'Triple-cooked golden potatoes with smoky aioli and spicy tomato preserve.',
        price: 12.00,
        category: 'Small Plates',
        image: 'https://picsum.photos/seed/m4/600/400',
        isVegetarian: true,
        isFreshnessVerified: true
      }
    ]
  }
];

export const MOCK_USER = {
  id: 'u1',
  name: 'Alex Johnson',
  email: 'alex@example.com',
  role: UserRole.CUSTOMER,
  avatar: 'https://picsum.photos/seed/user1/200/200'
};
