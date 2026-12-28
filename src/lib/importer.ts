import type { Play } from './db';

// Supports Spotify Extended Streaming History and the newer Streaming History export.
export function parseSpotifyHistory(input: unknown): Play[] {
  if (!Array.isArray(input)) throw new Error('O arquivo precisa conter uma lista JSON de reproduções.');
  const rows: Play[] = [];
  for (const raw of input) {
    if (!raw || typeof raw !== 'object') continue;
    const r = raw as Record<string, unknown>;
    const playedAt = String(r.endTime ?? r.ts ?? r.played_at ?? '');
    const artist = String(r.artistName ?? r.master_metadata_album_artist_name ?? r.artist ?? '');
    const track = String(r.trackName ?? r.master_metadata_track_name ?? r.track ?? '');
    const album = String(r.albumName ?? r.master_metadata_album_album_name ?? r.album ?? '');
    const msPlayed = Number(r.msPlayed ?? r.ms_played ?? r.duration_ms ?? 0);
    if (!playedAt || !artist || !track || !Number.isFinite(Date.parse(playedAt))) continue;
    rows.push({ playedAt: new Date(playedAt).toISOString(), artist, track, album, msPlayed: Number.isFinite(msPlayed) ? msPlayed : 0, spotifyUri: typeof r.spotify_track_uri === 'string' ? r.spotify_track_uri : undefined });
  }
  return rows;
}
