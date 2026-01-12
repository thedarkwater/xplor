import { describe, it, expect, vi, beforeEach } from 'vitest';
import { findActionURL } from '../services/action/findActionURL.service.js';

global.fetch = vi.fn();

vi.mock('../../config/db.js', () => ({
  prisma: {
    action: {
      create: vi.fn(),
    },
  },
}));

const { prisma } = await import('../../config/db.js');

describe('findActionURL', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should find action URL and save to database', async () => {
    const mockResponse = {
      actionURL: 'https://twitter.com/like',
    };

    const mockAction = {
      id: '507f1f77bcf86cd799439011',
      websiteURL: 'https://twitter.com',
      actionName: 'like',
      actionURL: 'https://twitter.com/like',
      code: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => mockResponse,
    });

    (prisma.action.create as any).mockResolvedValue(mockAction);

    const results = await findActionURL('like', ['user1'], 'https://twitter.com');

    expect(results).toHaveLength(1);
    expect(results[0].success).toBe(true);
    expect(results[0].actionId).toBe('507f1f77bcf86cd799439011');
    expect(prisma.action.create).toHaveBeenCalledWith({
      data: {
        websiteURL: 'https://twitter.com',
        actionName: 'like',
        actionURL: 'https://twitter.com/like',
        code: '',
      },
    });
  });

  it('should use save_playwright_trace: false', async () => {
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => ({ actionURL: 'test' }),
    });

    (prisma.action.create as any).mockResolvedValue({ id: '123' });

    await findActionURL('like', ['user1'], 'https://twitter.com');

    const callArgs = (global.fetch as any).mock.calls[0];
    const body = JSON.parse(callArgs[1].body);
    
    expect(body.save_playwright_trace).toBe(false);
  });

  it('should not save if no actionURL returned', async () => {
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });

    const results = await findActionURL('like', ['user1'], 'https://twitter.com');

    expect(results[0].actionId).toBeUndefined();
    expect(prisma.action.create).not.toHaveBeenCalled();
  });

  it('should handle errors', async () => {
    (global.fetch as any).mockRejectedValue(new Error('Network error'));

    const results = await findActionURL('like', ['user1'], 'https://twitter.com');

    expect(results[0].success).toBe(false);
    expect(results[0].error).toBe('Network error');
  });
});
