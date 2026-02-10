import { prisma } from '../../config/db.js';
import type { Prisma } from '@prisma/client';

export interface CreateActionInput {
  websiteURL: string;
  actionName: string;
  actionURL?: string | null;
  actionURLTypeVariable?: boolean | null;
  code: Prisma.InputJsonValue;
  actionLogs?: Prisma.InputJsonValue[];
}

export interface UpdateActionInput {
  websiteURL?: string;
  actionName?: string;
  actionURL?: string | null;
  actionURLTypeVariable?: boolean | null;
  code?: Prisma.InputJsonValue;
  actionLogs?: Prisma.InputJsonValue[];
}

export async function createAction(data: CreateActionInput) {
  return prisma.action.create({
    data,
  });
}

export async function getActionById(id: string) {
  return prisma.action.findUnique({
    where: { id },
  });
}

export async function getAllActions() {
  return prisma.action.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  });
}

export async function getActionsByWebsite(websiteURL: string) {
  return prisma.action.findMany({
    where: { websiteURL },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

export async function getActionByWebsiteAndName(websiteURL: string, actionName: string) {
  return prisma.action.findFirst({
    where: {
      websiteURL,
      actionName,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

export async function updateAction(id: string, data: UpdateActionInput) {
  return prisma.action.update({
    where: { id },
    data,
  });
}

export async function deleteAction(id: string) {
  return prisma.action.delete({
    where: { id },
  });
}

export async function deleteActionsByWebsite(websiteURL: string) {
  return prisma.action.deleteMany({
    where: { websiteURL },
  });
}

export async function countActionsByWebsite(websiteURL: string) {
  return prisma.action.count({
    where: { websiteURL },
  });
}

export async function searchActions(searchTerm: string) {
  return prisma.action.findMany({
    where: {
      OR: [
        { websiteURL: { contains: searchTerm } },
        { actionName: { contains: searchTerm } },
        { actionURL: { contains: searchTerm } },
      ],
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

export async function createActionsBatch(actionNames: string[], websiteURL: string) {
  const createdActions = await Promise.all(
    actionNames.map(actionName =>
      prisma.action.create({
        data: {
          websiteURL,
          actionName,
          actionURL: null,
          actionURLTypeVariable: null,
          code: {},
          actionLogs: []
        }
      })
    )
  );

  return createdActions;
}
