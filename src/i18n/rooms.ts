import { rooms } from '../data/rooms';
import type { Locale } from './config';

interface RoomTranslation {
  readonly name: string;
  readonly highlights: readonly string[];
}

const greekRooms: Record<string, RoomTranslation> = {
  'standard-deluxe': {
    name: 'Standard Deluxe με θέα στη θάλασσα',
    highlights: [
      'Θέα στη θάλασσα',
      '25 m²'
    ]
  },

  'accessible-deluxe': {
    name: 'Προσβάσιμο Deluxe ισογείου με θέα στη θάλασσα',
    highlights: [
      'Ισόγειο',
      'Προσβάσιμο κατάλυμα'
    ]
  },

  'compact-deluxe': {
    name: 'Compact Deluxe με θέα στη θάλασσα',
    highlights: [
      'Θέα στη θάλασσα',
      '30 m²'
    ]
  },

  'deluxe-upper-floor': {
    name: 'Deluxe ανώτερου ορόφου με θέα στη θάλασσα',
    highlights: [
      'Ανώτερος όροφος',
      'Θέα στη θάλασσα'
    ]
  },

  'superior-deluxe': {
    name: 'Superior Deluxe ισογείου με θέα στη θάλασσα',
    highlights: [
      'Ισόγειο',
      'Ενιαίος χώρος'
    ]
  },

  'junior-suite': {
    name: 'Junior Suite με θέα στη θάλασσα',
    highlights: [
      'Ξεχωριστός χώρος καθιστικού',
      'Μηχανή καφέ Nespresso'
    ]
  },

  'executive-suite': {
    name: 'Executive Suite με θέα στη θάλασσα και υδρομασάζ',
    highlights: [
      'Ανώτερος όροφος',
      'Υδρομασάζ'
    ]
  },

  'executive-spa': {
    name: 'Executive Spa Suite με θέα στη θάλασσα και σάουνα',
    highlights: [
      'Ιδιωτική σάουνα',
      'Ισόγειο'
    ]
  },

  'grand-suite': {
    name: 'Grand Suite ισογείου με θέα στη θάλασσα και μπανιέρα υδρομασάζ',
    highlights: [
      'Μπανιέρα υδρομασάζ',
      'Ξεχωριστός χώρος καθιστικού',
      'Δύο ιδιωτικά μπαλκόνια'
    ]
  }
};

const greekAmenities: Record<string, string> = {
  'COCO-MAT mattress': 'Στρώμα COCO-MAT',
  'Individual air conditioning': 'Αυτόνομος κλιματισμός',
  'Television': 'Τηλεόραση',
  'Mini-bar': 'Μίνι μπαρ',
  'Safety deposit box': 'Χρηματοκιβώτιο',
  'Coffee and tea facilities': 'Παροχές καφέ και τσαγιού'
};

export function localizeRooms(locale: Locale) {
  return rooms.map((room) => {
    if (locale === 'en') return room;

    const translated = greekRooms[room.id];

    if (!translated) {
      throw new Error(
        `Missing room translation: ${room.id}`
      );
    }

    return {
      ...room,
      name: translated.name,
      highlights: translated.highlights
    };
  });
}

export function localizeAmenity(
  amenity: string,
  locale: Locale
): string {
  if (locale === 'en') return amenity;

  const translated = greekAmenities[amenity];

  if (!translated) {
    throw new Error(
      `Missing amenity translation: ${amenity}`
    );
  }

  return translated;
}
