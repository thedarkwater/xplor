import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  createAction,
  getActionById,
  getAllActions,
  getActionsByWebsite,
  getActionByWebsiteAndName,
  updateAction,
  deleteAction,
  deleteActionsByWebsite,
  countActionsByWebsite,
  searchActions,
} from '../services/action/action.service.js';

const mockAction = {
  id: '123',
  websiteURL: 'https://twitter.com',
  actionName: 'like',
  actionURL: 'https://twitter.com/like',
  code: 'button.like',
  createdAt: new Date(),
  updatedAt: new Date(),
};

vi.mock('../../config/db.js', () => ({
  prisma: {
    action: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
      count: vi.fn(),
    },
  },
}));

const { prisma } = await import('../../config/db.js');

describe('Action Service CRUD', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createAction', () => {
    it('should create a new action', async () => {
      (prisma.action.create as any).mockResolvedValue(mockAction);

      const input = {
        websiteURL: 'https://twitter.com',
        actionName: 'like',
        actionURL: 'https://twitter.com/like',
        code: 'button.like',
      };

      const result = await createAction(input);

      expect(result).toEqual(mockAction);
      expect(prisma.action.create).toHaveBeenCalledWith({
        data: input,
      });
    });
  });

  describe('getActionById', () => {
    it('should get action by id', async () => {
      (prisma.action.findUnique as any).mockResolvedValue(mockAction);

      const result = await getActionById('123');

      expect(result).toEqual(mockAction);
      expect(prisma.action.findUnique).toHaveBeenCalledWith({
        where: { id: '123' },
      });
    });
  });

  describe('getAllActions', () => {
    it('should get all actions', async () => {
      (prisma.action.findMany as any).mockResolvedValue([mockAction]);

      const result = await getAllActions();

      expect(result).toEqual([mockAction]);
      expect(prisma.action.findMany).toHaveBeenCalledWith({
        orderBy: { createdAt: 'desc' },
      });
    });
  });

  describe('getActionsByWebsite', () => {
    it('should get actions by website URL', async () => {
      (prisma.action.findMany as any).mockResolvedValue([mockAction]);

      const result = await getActionsByWebsite('https://twitter.com');

      expect(result).toEqual([mockAction]);
      expect(prisma.action.findMany).toHaveBeenCalledWith({
        where: { websiteURL: 'https://twitter.com' },
        orderBy: { createdAt: 'desc' },
      });
    });
  });

  describe('getActionByWebsiteAndName', () => {
    it('should get action by website and name', async () => {
      (prisma.action.findFirst as any).mockResolvedValue(mockAction);

      const result = await getActionByWebsiteAndName('https://twitter.com', 'like');

      expect(result).toEqual(mockAction);
      expect(prisma.action.findFirst).toHaveBeenCalledWith({
        where: {
          websiteURL: 'https://twitter.com',
          actionName: 'like',
        },
        orderBy: { createdAt: 'desc' },
      });
    });
  });

  describe('updateAction', () => {
    it('should update an action', async () => {
      const updatedAction = { ...mockAction, actionName: 'share' };
      (prisma.action.update as any).mockResolvedValue(updatedAction);

      const result = await updateAction('123', { actionName: 'share' });

      expect(result).toEqual(updatedAction);
      expect(prisma.action.update).toHaveBeenCalledWith({
        where: { id: '123' },
        data: { actionName: 'share' },
      });
    });
  });

  describe('deleteAction', () => {
    it('should delete an action', async () => {
      (prisma.action.delete as any).mockResolvedValue(mockAction);

      const result = await deleteAction('123');

      expect(result).toEqual(mockAction);
      expect(prisma.action.delete).toHaveBeenCalledWith({
        where: { id: '123' },
      });
    });
  });

  describe('deleteActionsByWebsite', () => {
    it('should delete all actions for a website', async () => {
      (prisma.action.deleteMany as any).mockResolvedValue({ count: 5 });

      const result = await deleteActionsByWebsite('https://twitter.com');

      expect(result).toEqual({ count: 5 });
      expect(prisma.action.deleteMany).toHaveBeenCalledWith({
        where: { websiteURL: 'https://twitter.com' },
      });
    });
  });

  describe('countActionsByWebsite', () => {
    it('should count actions by website', async () => {
      (prisma.action.count as any).mockResolvedValue(10);

      const result = await countActionsByWebsite('https://twitter.com');

      expect(result).toBe(10);
      expect(prisma.action.count).toHaveBeenCalledWith({
        where: { websiteURL: 'https://twitter.com' },
      });
    });
  });

  describe('searchActions', () => {
    it('should search actions by term', async () => {
      (prisma.action.findMany as any).mockResolvedValue([mockAction]);

      const result = await searchActions('twitter');

      expect(result).toEqual([mockAction]);
      expect(prisma.action.findMany).toHaveBeenCalledWith({
        where: {
          OR: [
            { websiteURL: { contains: 'twitter' } },
            { actionName: { contains: 'twitter' } },
            { actionURL: { contains: 'twitter' } },
          ],
        },
        orderBy: { createdAt: 'desc' },
      });
    });
  });
});
