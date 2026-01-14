import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getExecutionById,
  getAllExecutions,
  getExecutionsByActionId,
  getExecutionsByUserId,
  getSuccessfulExecutions,
  getFailedExecutions,
  getExecutionStats,
  deleteExecution,
} from '../services/action/actionExecution.service.js';

const mockExecution = {
  id: 'exec-123',
  actionId: 'action-123',
  userId: 'user-1',
  success: true,
  data: { executed: true },
  error: null,
  executedAt: new Date(),
  action: {
    id: 'action-123',
    websiteURL: 'https://twitter.com',
    actionName: 'like',
    actionURL: 'https://twitter.com/like',
    code: 'button[data-testid="like"]',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
};

vi.mock('../../config/db.js', () => ({
  prisma: {
    actionExecution: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

const { prisma } = await import('../../config/db.js');

describe('ActionExecution Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getExecutionById', () => {
    it('should get execution by id with action details', async () => {
      (prisma.actionExecution.findUnique as any).mockResolvedValue(mockExecution);

      const result = await getExecutionById('exec-123');

      expect(result).toEqual(mockExecution);
      expect(prisma.actionExecution.findUnique).toHaveBeenCalledWith({
        where: { id: 'exec-123' },
        include: { action: true },
      });
    });
  });

  describe('getAllExecutions', () => {
    it('should get all executions ordered by date', async () => {
      (prisma.actionExecution.findMany as any).mockResolvedValue([mockExecution]);

      const result = await getAllExecutions();

      expect(result).toEqual([mockExecution]);
      expect(prisma.actionExecution.findMany).toHaveBeenCalledWith({
        orderBy: { executedAt: 'desc' },
        include: { action: true },
      });
    });
  });

  describe('getExecutionsByActionId', () => {
    it('should filter executions by action ID', async () => {
      (prisma.actionExecution.findMany as any).mockResolvedValue([mockExecution]);

      const result = await getExecutionsByActionId('action-123');

      expect(result).toEqual([mockExecution]);
      expect(prisma.actionExecution.findMany).toHaveBeenCalledWith({
        where: { actionId: 'action-123' },
        orderBy: { executedAt: 'desc' },
        include: { action: true },
      });
    });
  });

  describe('getExecutionsByUserId', () => {
    it('should filter executions by user ID', async () => {
      (prisma.actionExecution.findMany as any).mockResolvedValue([mockExecution]);

      const result = await getExecutionsByUserId('user-1');

      expect(result).toEqual([mockExecution]);
      expect(prisma.actionExecution.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        orderBy: { executedAt: 'desc' },
        include: { action: true },
      });
    });
  });

  describe('getSuccessfulExecutions', () => {
    it('should get only successful executions', async () => {
      (prisma.actionExecution.findMany as any).mockResolvedValue([mockExecution]);

      const result = await getSuccessfulExecutions();

      expect(result).toEqual([mockExecution]);
      expect(prisma.actionExecution.findMany).toHaveBeenCalledWith({
        where: { success: true },
        orderBy: { executedAt: 'desc' },
        include: { action: true },
      });
    });
  });

  describe('getFailedExecutions', () => {
    it('should get only failed executions', async () => {
      (prisma.actionExecution.findMany as any).mockResolvedValue([]);

      const result = await getFailedExecutions();

      expect(result).toEqual([]);
      expect(prisma.actionExecution.findMany).toHaveBeenCalledWith({
        where: { success: false },
        orderBy: { executedAt: 'desc' },
        include: { action: true },
      });
    });
  });

  describe('getExecutionStats', () => {
    it('should calculate stats for all executions', async () => {
      (prisma.actionExecution.count as any)
        .mockResolvedValueOnce(10)
        .mockResolvedValueOnce(8)
        .mockResolvedValueOnce(2);

      const result = await getExecutionStats();

      expect(result).toEqual({
        total: 10,
        successful: 8,
        failed: 2,
        successRate: 80,
      });
    });

    it('should calculate stats for specific action', async () => {
      (prisma.actionExecution.count as any)
        .mockResolvedValueOnce(5)
        .mockResolvedValueOnce(5)
        .mockResolvedValueOnce(0);

      const result = await getExecutionStats('action-123');

      expect(result).toEqual({
        total: 5,
        successful: 5,
        failed: 0,
        successRate: 100,
      });
    });
  });

  describe('deleteExecution', () => {
    it('should delete an execution', async () => {
      (prisma.actionExecution.delete as any).mockResolvedValue(mockExecution);

      const result = await deleteExecution('exec-123');

      expect(result).toEqual(mockExecution);
      expect(prisma.actionExecution.delete).toHaveBeenCalledWith({
        where: { id: 'exec-123' },
      });
    });
  });
});
