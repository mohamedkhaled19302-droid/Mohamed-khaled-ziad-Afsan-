
import { Surah, Ayah } from '../types';

const BASE_URL = 'https://api.alquran.cloud/v1';

export const fetchSurahs = async (): Promise<Surah[]> => {
  const response = await fetch(`${BASE_URL}/surah`);
  const data = await response.json();
  return data.data;
};

export const fetchAyahs = async (surahNumber: number, start: number, end: number): Promise<Ayah[]> => {
  const response = await fetch(`${BASE_URL}/surah/${surahNumber}`);
  const data = await response.json();
  const allAyahs: Ayah[] = data.data.ayahs;
  // Filter by range (ayah numbers in surah)
  return allAyahs.filter(a => a.numberInSurah >= start && a.numberInSurah <= end);
};

export const getAudioUrl = (reciterPath: string, surah: number, ayah: number): string => {
  const s = surah.toString().padStart(3, '0');
  const a = ayah.toString().padStart(3, '0');
  return `https://www.everyayah.com/data/${reciterPath}/${s}${a}.mp3`;
};
