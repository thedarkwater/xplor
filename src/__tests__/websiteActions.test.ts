import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getWebsiteActions } from '../services/action/findActionsFromWebsite.service.js';

global.fetch = vi.fn();

describe('getWebsiteActions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch website actions successfully', async () => {
    const mockResponse = {
      actions: ['like', 'comment', 'share'],
    };

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const result = await getWebsiteActions('https://example.com');

    expect(result).toEqual(mockResponse);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })
    );
  });

  it('should throw error on failed request', async () => {
    (global.fetch as any).mockResolvedValueOnce({
      ok: false,
      statusText: 'Internal Server Error',
    });

    await expect(getWebsiteActions('https://example.com')).rejects.toThrow(
      'Generator API error: Internal Server Error'
    );
  });

  it('should include websiteURL in the prompt', async () => {
    const mockResponse = { actions: [] };
    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    await getWebsiteActions('https://twitter.com');

    const callArgs = (global.fetch as any).mock.calls[0];
    const body = JSON.parse(callArgs[1].body);
    
    expect(body.prompts[0].input.prompt).toContain('https://twitter.com');
  });
});
