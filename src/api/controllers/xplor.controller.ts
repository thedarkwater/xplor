import { Request, Response } from 'express';
import * as xplorService from '../../services/xplor/xplor.service.js';

export async function createXplorHandler(req: Request, res: Response) {
  try {
    const xplor = await xplorService.createXplor(req.body);
    res.status(201).json(xplor);
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function getXplorByIdHandler(req: Request, res: Response) {
  try {
    const xplor = await xplorService.getXplorById(req.params.id as string);
    if (!xplor) {
      res.status(404).json({ error: 'Xplor not found' });
      return;
    }
    res.json(xplor);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function getXplorByUserIdHandler(req: Request, res: Response) {
  try {
    const xplor = await xplorService.getXplorByUserId(req.params.userId as string);
    if (!xplor) {
      res.status(404).json({ error: 'Xplor not found' });
      return;
    }
    res.json(xplor);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function getAllXplorsHandler(_req: Request, res: Response) {
  try {
    const xplors = await xplorService.getAllXplors();
    res.json(xplors);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function updateXplorHandler(req: Request, res: Response) {
  try {
    const xplor = await xplorService.updateXplor(req.params.id as string, req.body);
    res.json(xplor);
  } catch (error) {
    res.status(404).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function deleteXplorHandler(req: Request, res: Response) {
  try {
    const xplor = await xplorService.deleteXplor(req.params.id as string);
    res.json(xplor);
  } catch (error) {
    res.status(404).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function getXplorsByPlatformHandler(req: Request, res: Response) {
  try {
    const platform = decodeURIComponent(req.params.platform as string);
    const xplors = await xplorService.getXplorsByPlatform(platform);
    res.json(xplors);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function getXplorsByWebsiteTypeHandler(req: Request, res: Response) {
  try {
    const websiteType = req.params.websiteType as string;
    const xplors = await xplorService.getXplorsByWebsiteType(websiteType);
    res.json(xplors);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}
