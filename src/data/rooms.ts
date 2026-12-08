export interface Room {
  readonly id: string;
  readonly name: string;
  readonly category: 'room' | 'suite';
  readonly area: number;
  readonly guests: string;
  readonly seaView: boolean;
  readonly accessible: boolean;
  readonly highlights: readonly string[];
}

export const sharedAmenities = [
  'COCO-MAT mattress',
  'Individual air conditioning',
  'Television',
  'Mini-bar',
  'Safety deposit box',
  'Coffee and tea facilities'
] as const;

export const rooms: readonly Room[] = [
  {
    id: 'standard-deluxe',
    name: 'Standard Deluxe Sea View',
    category: 'room',
    area: 25,
    guests: '2',
    seaView: true,
    accessible: false,
    highlights: [
      'Sea view',
      '25 m²'
    ]
  },
  {
    id: 'accessible-deluxe',
    name: 'Accessible Deluxe Ground Floor Sea View',
    category: 'room',
    area: 35,
    guests: '4',
    seaView: true,
    accessible: true,
    highlights: [
      'Ground floor',
      'Accessible accommodation'
    ]
  },
  {
    id: 'compact-deluxe',
    name: 'Compact Deluxe Sea View',
    category: 'room',
    area: 30,
    guests: '2',
    seaView: true,
    accessible: false,
    highlights: [
      'Sea view',
      '30 m²'
    ]
  },
  {
    id: 'deluxe-upper-floor',
    name: 'Deluxe Upper Floor Sea View',
    category: 'room',
    area: 35,
    guests: '2+2',
    seaView: true,
    accessible: false,
    highlights: [
      'Upper floor',
      'Sea view'
    ]
  },
  {
    id: 'superior-deluxe',
    name: 'Superior Deluxe Ground Floor Sea View',
    category: 'room',
    area: 35,
    guests: '4',
    seaView: true,
    accessible: false,
    highlights: [
      'Ground floor',
      'Open-plan layout'
    ]
  },
  {
    id: 'junior-suite',
    name: 'Junior Suite Sea View',
    category: 'suite',
    area: 40,
    guests: '2+2',
    seaView: true,
    accessible: false,
    highlights: [
      'Separate living area',
      'Nespresso coffee machine'
    ]
  },
  {
    id: 'executive-suite',
    name: 'Executive Sea View Upper Floor Suite with Hydromassage',
    category: 'suite',
    area: 45,
    guests: '4',
    seaView: true,
    accessible: false,
    highlights: [
      'Upper floor',
      'Hydromassage'
    ]
  },
  {
    id: 'executive-spa',
    name: 'Executive Spa Sea View Ground Floor Suite with Sauna',
    category: 'suite',
    area: 45,
    guests: '3',
    seaView: true,
    accessible: false,
    highlights: [
      'Private sauna',
      'Ground floor'
    ]
  },
  {
    id: 'grand-suite',
    name: 'Grand Ground Floor Sea View Suite with Whirlpool',
    category: 'suite',
    area: 60,
    guests: '4–5',
    seaView: true,
    accessible: false,
    highlights: [
      'Whirlpool',
      'Separate living area',
      'Two private balconies'
    ]
  }
];
