import { reelsService } from '../src/services/reels.service';
import { apiClient } from '../src/services/api-client';
import { REEL_QUERY_KEYS } from '../src/hooks/useReels';

jest.mock('../src/services/api-client', () => ({
  apiClient: {
    get: jest.fn(),
    post: jest.fn(),
    delete: jest.fn(),
    patch: jest.fn(),
  },
}));

describe('Saved Content — Mobile Services & Hooks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('generates the correct React Query key for saved reels', () => {
    const keyDefault = REEL_QUERY_KEYS.saved();
    expect(keyDefault).toEqual(['reels', 'saved', undefined, undefined]);

    const keyWithParams = REEL_QUERY_KEYS.saved(1, 20);
    expect(keyWithParams).toEqual(['reels', 'saved', 1, 20]);
  });

  it('calls apiClient.get with correct endpoint and query params for saved reels', async () => {
    const mockResponse = {
      success: true,
      data: [
        {
          id: 'reel-123',
          title: 'Test Reel',
          caption: 'Great product reel',
          videoUrl: 'https://res.cloudinary.com/demo/video/upload/sample.mp4',
          thumbnailUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
          isSaved: true,
          creatorId: 'user-1',
          createdAt: '2026-11-24T00:00:00.000Z',
        },
      ],
      meta: {
        page: 1,
        limit: 20,
        total: 1,
        totalPages: 1,
        hasNextPage: false,
      },
    };

    (apiClient.get as jest.Mock).mockResolvedValueOnce(mockResponse);

    const result = await reelsService.getSavedReels(1, 20);

    expect(apiClient.get).toHaveBeenCalledWith('/reels/saved?page=1&limit=20');
    expect(result.data).toHaveLength(1);
    expect(result.data[0].id).toBe('reel-123');
    expect(result.data[0].isSaved).toBe(true);
    expect(result.meta.total).toBe(1);
  });

  it('calls unsave endpoint via apiClient.delete when unsaving a reel', async () => {
    (apiClient.delete as jest.Mock).mockResolvedValueOnce({});

    await reelsService.unsaveReel('reel-123');

    expect(apiClient.delete).toHaveBeenCalledWith('/reels/reel-123/save');
  });
});
