import { describe, it, expect, vi, beforeEach } from 'vitest';
import { executeAction } from '../services/action/executeAction.service.js';

global.fetch = vi.fn();

vi.mock('../../config/db.js', () => ({
  prisma: {
    action: {
      findUnique: vi.fn(),
    },
  },
}));

const { prisma } = await import('../../config/db.js');

describe('executeAction', () => {
  const mockAction = {
    id: '507f1f77bcf86cd799439011',
    websiteURL: 'https://twitter.com',
    actionName: 'like',
    actionURL: 'https://twitter.com/like',
    code: 'button[data-testid="like"]',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should execute action for multiple users', async () => {
    (prisma.action.findUnique as any).mockResolvedValue(mockAction);
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => ({ executed: true }),
    });

    const results = await executeAction('507f1f77bcf86cd799439011', ['user1', 'user2']);

    expect(results).toHaveLength(2);
    expect(results[0].success).toBe(true);
    expect(results[1].success).toBe(true);
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  it('should throw error if action not found', async () => {
    (prisma.action.findUnique as any).mockResolvedValue(null);

    await expect(executeAction('invalid-id', ['user1'])).rejects.toThrow(
      'Action with id invalid-id not found'
    );
  });

  it('should call darkwater API with correct payload', async () => {
    (prisma.action.findUnique as any).mockResolvedValue(mockAction);
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });

    await executeAction('507f1f77bcf86cd799439011', ['user1']);

    const callArgs = (global.fetch as any).mock.calls[0];
    expect(callArgs[0]).toContain('/execute-playwright');
    
    const body = JSON.parse(callArgs[1].body);
    expect(body.playwright_actions).toEqual(['button[data-testid="like"]']);
    expect(body.browser.provider).toBe('gologin');
    expect(body.browser.profilId).toBe('user1');
    expect(body.captcha_triggers).toEqual(['confirm_code', 'captcha']);
  });

  it('should handle execution failures', async () => {
    (prisma.action.findUnique as any).mockResolvedValue(mockAction);
    (global.fetch as any).mockRejectedValue(new Error('Network error'));

    const results = await executeAction('507f1f77bcf86cd799439011', ['user1']);

    expect(results[0].success).toBe(false);
    expect(results[0].error).toBe('Network error');
  });
});
