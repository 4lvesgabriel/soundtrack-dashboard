import Dexie, { type EntityTable } from 'dexie';

export interface Play {
  id?: number;
  playedAt: string;
  artist: string;
  track: string;
  album: string;
  msPlayed: number;
  spotifyUri?: string;
}

class SoundtrackDB extends Dexie {
  plays!: EntityTable<Play, 'id'>;
  constructor() {
    super('soundtrack-local');
    this.version(1).stores({ plays: '++id, playedAt, artist, track, [artist+track]' });
  }
}
export const db = new SoundtrackDB();
