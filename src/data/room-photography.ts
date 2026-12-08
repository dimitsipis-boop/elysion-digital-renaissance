import { rooms } from './rooms';

export type RoomPhotoSet = readonly [
  string,
  string,
  string,
  ...string[]
];

export interface RoomPhotography {
  readonly verified: boolean;
  readonly photos: RoomPhotoSet;
}

export const representativeRoomPhotos: RoomPhotoSet = [
  '/images/room.webp',
  '/images/room-detail.webp',
  '/media/rooms/bedroom-red-headboard.webp'
];

interface VerifiedRoomPhotography {
  readonly photos: RoomPhotoSet;
  readonly approvedBy: string;
  readonly approvedOn: string;
  readonly source: string;
}

/**
 * Intentionally empty.
 *
 * Add a room only after the actual category,
 * photograph provenance and publication rights
 * have been confirmed by the hotel.
 */
export const verifiedRoomPhotography:
  Readonly<
    Partial<Record<string, VerifiedRoomPhotography>>
  > = {};

export function getRoomPhotography(
  roomId: string
): RoomPhotography {
  if (!rooms.some((room) => room.id === roomId)) {
    throw new Error(
      `Unknown room photography request: ${roomId}`
    );
  }

  const verified = verifiedRoomPhotography[roomId];

  if (verified) {
    return {
      verified: true,
      photos: verified.photos
    };
  }

  return {
    verified: false,
    photos: representativeRoomPhotos
  };
}

export function getRoomPhotographyIndex() {
  return Object.fromEntries(
    rooms.map((room) => [
      room.id,
      getRoomPhotography(room.id)
    ])
  );
}

export function getPhotographyCoverage() {
  const total = rooms.length;

  const verified = rooms.filter(
    (room) => getRoomPhotography(room.id).verified
  ).length;

  return {
    total,
    verified,
    representative: total - verified
  };
}
