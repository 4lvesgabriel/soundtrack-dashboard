import type { Play } from './db';
export function summarize(plays: Play[]) {
  const artists = new Map<string, number>(), tracks = new Map<string, number>(), days = new Map<string, number>(), hours = new Map<number, number>();
  let listeningMs = 0;
  for (const p of plays) {
    artists.set(p.artist, (artists.get(p.artist) ?? 0) + p.msPlayed);
    const key = `${p.track} — ${p.artist}`;
    tracks.set(key, (tracks.get(key) ?? 0) + 1);
    const d = new Date(p.playedAt);
    const day = d.toISOString().slice(0, 10);
    days.set(day, (days.get(day) ?? 0) + p.msPlayed);
    hours.set(d.getHours(), (hours.get(d.getHours()) ?? 0) + 1);
    listeningMs += p.msPlayed;
  }
  const top = (map: Map<string, number>) => [...map].sort((a,b) => b[1]-a[1]).slice(0, 8);
  const daily = [...days].sort((a,b) => a[0].localeCompare(b[0])).slice(-30).map(([date, ms]) => ({ date: date.slice(5), hours: +(ms / 3600000).toFixed(2) }));
  const hourly = Array.from({length:24}, (_, hour) => ({ hour: `${String(hour).padStart(2,'0')}h`, plays: hours.get(hour) ?? 0 }));
  return { listeningMs, uniqueArtists: artists.size, uniqueTracks: tracks.size, topArtists: top(artists), topTracks: top(tracks), daily, hourly };
}
