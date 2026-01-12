import { describe, it, expect, vi, beforeEach } from 'vitest';
import { findActionData } from '../services/action/findDataFromAction.service.js';

global.fetch = vi.fn();

vi.mock('../config/db.js', () => ({
  prisma: {
    action: {
      create: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
    },
  },
}));

describe('findActionData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should process multiple users successfully', async () => {
    const mockResponseData = {
      actionURL: 'https://example.com/like',
      code: 'button.like',
    };

    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => mockResponseData,
    });

    const results = await findActionData('like', ['user1', 'user2'], 'https://example.com');

    expect(results).toHaveLength(2);
    expect(results[0].success).toBe(true);
    expect(results[1].success).toBe(true);
  });

  it('should handle individual user failures', async () => {
    (global.fetch as any).mockRejectedValueOnce(new Error('Network error'));

    const results = await findActionData('like', ['user1'], 'https://example.com');

    expect(results).toHaveLength(1);
    expect(results[0].success).toBe(false);
    expect(results[0].error).toBe('Network error');
  });

  it('should include correct parameters in request', async () => {
    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({}),
    });

    await findActionData('follow', ['user1'], 'https://twitter.com');

    const callArgs = (global.fetch as any).mock.calls[0];
    const body = JSON.parse(callArgs[1].body);

    expect(body.prompt).toContain('follow');
    expect(body.prompt).toContain('https://twitter.com');
    expect(body.browser.profilId).toBe('user1');
  });
});
