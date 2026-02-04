
import { PEXELS_API_KEY } from '../constants';
import { PexelsVideo } from '../types';

export const fetchNatureVideos = async (query: string = 'nature'): Promise<PexelsVideo[]> => {
  try {
    const response = await fetch(
      `https://api.pexels.com/v1/videos/search?query=${query}&orientation=portrait&per_page=15`,
      {
        headers: {
          Authorization: PEXELS_API_KEY,
        },
      }
    );
    const data = await response.json();
    return data.videos;
  } catch (error) {
    console.error('Error fetching Pexels videos:', error);
    return [];
  }
};
