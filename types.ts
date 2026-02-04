
export interface Surah {
  number: number;
  name: string;
  englishName: string;
  numberOfAyahs: number;
}

export interface Ayah {
  number: number;
  text: string;
  numberInSurah: number;
}

export interface Reciter {
  id: string;
  name: string;
  path: string;
}

export interface PexelsVideo {
  id: number;
  width: number;
  height: number;
  url: string;
  image: string;
  video_files: {
    id: number;
    quality: string;
    file_type: string;
    width: number;
    height: number;
    link: string;
  }[];
}

export interface GenerationConfig {
  surah: Surah | null;
  startAyah: number;
  endAyah: number;
  reciter: Reciter | null;
  backgroundVideo: string | null;
}
