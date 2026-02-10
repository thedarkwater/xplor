import { prisma } from '../../config/db.js';

export interface CreateXplorInput {
  userId: string;
  mainPlatforms?: string[];
  websiteTypes?: string[];
}

export interface UpdateXplorInput {
  mainPlatforms?: string[];
  websiteTypes?: string[];
}

export async function createXplor(data: CreateXplorInput) {
  return prisma.xplor.create({
    data,
  });
}

export async function getXplorById(id: string) {
  return prisma.xplor.findUnique({
    where: { id },
  });
}

export async function getXplorByUserId(userId: string) {
  return prisma.xplor.findUnique({
    where: { userId },
  });
}

export async function getAllXplors() {
  return prisma.xplor.findMany({
    orderBy: { createdAt: 'desc' },
  });
}

export async function updateXplor(id: string, data: UpdateXplorInput) {
  return prisma.xplor.update({
    where: { id },
    data,
  });
}

export async function deleteXplor(id: string) {
  return prisma.xplor.delete({
    where: { id },
  });
}

export async function getXplorsByPlatform(platform: string) {
  return prisma.xplor.findMany({
    where: {
      mainPlatforms: {
        has: platform,
      },
    },
  });
}

export async function getXplorsByWebsiteType(websiteType: string) {
  return prisma.xplor.findMany({
    where: {
      websiteTypes: {
        has: websiteType,
      },
    },
  });
}
