import { prisma } from '../../config/db.js';

export async function getExecutionById(id: string) {
  return prisma.actionExecution.findUnique({
    where: { id },
    include: {
      action: true,
    },
  });
}

export async function getAllExecutions() {
  return prisma.actionExecution.findMany({
    orderBy: {
      executedAt: 'desc',
    },
    include: {
      action: true,
    },
  });
}

export async function getExecutionsByActionId(actionId: string) {
  return prisma.actionExecution.findMany({
    where: { actionId },
    orderBy: {
      executedAt: 'desc',
    },
    include: {
      action: true,
    },
  });
}

export async function getExecutionsByUserId(userId: string) {
  return prisma.actionExecution.findMany({
    where: { userId },
    orderBy: {
      executedAt: 'desc',
    },
    include: {
      action: true,
    },
  });
}

export async function getSuccessfulExecutions() {
  return prisma.actionExecution.findMany({
    where: { success: true },
    orderBy: {
      executedAt: 'desc',
    },
    include: {
      action: true,
    },
  });
}

export async function getFailedExecutions() {
  return prisma.actionExecution.findMany({
    where: { success: false },
    orderBy: {
      executedAt: 'desc',
    },
    include: {
      action: true,
    },
  });
}

export async function deleteExecution(id: string) {
  return prisma.actionExecution.delete({
    where: { id },
  });
}

export async function deleteExecutionsByActionId(actionId: string) {
  return prisma.actionExecution.deleteMany({
    where: { actionId },
  });
}

export async function countExecutionsByActionId(actionId: string) {
  return prisma.actionExecution.count({
    where: { actionId },
  });
}

export async function getExecutionStats(actionId?: string) {
  const where = actionId ? { actionId } : {};

  const [total, successful, failed] = await Promise.all([
    prisma.actionExecution.count({ where }),
    prisma.actionExecution.count({ where: { ...where, success: true } }),
    prisma.actionExecution.count({ where: { ...where, success: false } }),
  ]);

  return {
    total,
    successful,
    failed,
    successRate: total > 0 ? (successful / total) * 100 : 0,
  };
}
