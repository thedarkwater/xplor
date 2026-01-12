import { describe, it, expect, vi, beforeEach } from 'vitest';
import { generatePlaywrightCode } from '../services/action/generatePlaywrightCode.service.js';

global.fetch = vi.fn();

vi.mock('../../config/db.js', () => ({
  prisma: {
    action: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  },
}));

const { prisma } = await import('../../config/db.js');

describe('generatePlaywrightCode', () => {
  const mockAction = {
    id: '507f1f77bcf86cd799439011',
    websiteURL: 'https://twitter.com',
    actionName: 'like',
    actionURL: 'https://twitter.com/like',
    code: '',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should generate code and update database', async () => {
    (prisma.action.findUnique as any).mockResolvedValue(mockAction);
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => ({ code: 'button[data-testid="like"]' }),
    });
    (prisma.action.update as any).mockResolvedValue(mockAction);

    const results = await generatePlaywrightCode('507f1f77bcf86cd799439011', ['user1']);

    expect(results[0].success).toBe(true);
    expect(prisma.action.update).toHaveBeenCalledWith({
      where: { id: '507f1f77bcf86cd799439011' },
      data: { code: 'button[data-testid="like"]' },
    });
  });

  it('should throw error if action not found', async () => {
    (prisma.action.findUnique as any).mockResolvedValue(null);

    await expect(generatePlaywrightCode('invalid', ['user1'])).rejects.toThrow(
      'Action with id invalid not found'
    );
  });

  it('should throw error if action has no actionURL', async () => {
    (prisma.action.findUnique as any).mockResolvedValue({
      ...mockAction,
      actionURL: '',
    });

    await expect(generatePlaywrightCode('507f1f77bcf86cd799439011', ['user1'])).rejects.toThrow(
      'does not have an actionURL'
    );
  });

  it('should use save_playwright_trace: false', async () => {
    (prisma.action.findUnique as any).mockResolvedValue(mockAction);
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => ({ code: 'test' }),
    });
    (prisma.action.update as any).mockResolvedValue(mockAction);

    await generatePlaywrightCode('507f1f77bcf86cd799439011', ['user1']);

    const callArgs = (global.fetch as any).mock.calls[0];
    const body = JSON.parse(callArgs[1].body);
    
    expect(body.save_playwright_trace).toBe(false);
  });

  it('should handle errors', async () => {
    (prisma.action.findUnique as any).mockResolvedValue(mockAction);
    (global.fetch as any).mockRejectedValue(new Error('Network error'));

    const results = await generatePlaywrightCode('507f1f77bcf86cd799439011', ['user1']);

    expect(results[0].success).toBe(false);
    expect(results[0].error).toBe('Network error');
  });
});
