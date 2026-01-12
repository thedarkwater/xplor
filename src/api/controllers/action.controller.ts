import { Request, Response } from 'express';
import * as actionService from '../../services/action/action.service.js';

export async function createActionHandler(req: Request, res: Response) {
  try {
    const action = await actionService.createAction(req.body);
    res.status(201).json(action);
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function getActionByIdHandler(req: Request, res: Response) {
  try {
    const action = await actionService.getActionById(req.params.id as string);
    if (!action) {
      res.status(404).json({ error: 'Action not found' });
      return;
    }
    res.json(action);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function getAllActionsHandler(_req: Request, res: Response) {
  try {
    const actions = await actionService.getAllActions();
    res.json(actions);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function getActionsByWebsiteHandler(req: Request, res: Response) {
  try {
    const websiteURL = decodeURIComponent(req.params.websiteURL as string);
    const actions = await actionService.getActionsByWebsite(websiteURL);
    res.json(actions);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function updateActionHandler(req: Request, res: Response) {
  try {
    const action = await actionService.updateAction(req.params.id as string, req.body);
    res.json(action);
  } catch (error) {
    res.status(404).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function deleteActionHandler(req: Request, res: Response) {
  try {
    const action = await actionService.deleteAction(req.params.id as string);
    res.json(action);
  } catch (error) {
    res.status(404).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function searchActionsHandler(req: Request, res: Response) {
  try {
    const actions = await actionService.searchActions(req.params.term as string);
    res.json(actions);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}
