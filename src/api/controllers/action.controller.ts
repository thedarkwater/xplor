import { Request, Response } from 'express';
import * as actionService from '../../services/action/action.service.js';
import { getWebsiteActions } from '../../services/action/findActionsFromWebsite.service.js';
import { findActionURL } from '../../services/action/findActionURL.service.js';
import { generatePlaywrightCode } from '../../services/action/generatePlaywrightCode.service.js';
import { executeAction } from '../../services/action/executeAction.service.js';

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

export async function generateActionsFromWebsiteHandler(req: Request, res: Response) {
  try {
    const { websiteURL } = req.body;
    
    if (!websiteURL) {
      res.status(400).json({ error: 'websiteURL is required' });
      return;
    }

    const actions = await getWebsiteActions(websiteURL);
    res.json(actions);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function findActionURLHandler(req: Request, res: Response) {
  try {
    const { actionName, userIds, websiteURL, actionId } = req.body;
    
    if (!userIds || !Array.isArray(userIds)) {
      res.status(400).json({ error: 'userIds (array) is required' });
      return;
    }

    // If no actionId, require actionName and websiteURL to create new action
    if (!actionId && (!actionName || !websiteURL)) {
      res.status(400).json({ 
        error: 'If no actionId, actionName and websiteURL are required to create new action' 
      });
      return;
    }

    const results = await findActionURL(actionName, userIds, websiteURL, actionId);
    res.json(results);
  } catch (error) {
    const status = error instanceof Error && error.message.includes('not found') ? 404 : 500;
    res.status(status).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function generatePlaywrightCodeHandler(req: Request, res: Response) {
  try {
    const { actionId, userIds } = req.body;
    
    if (!actionId || !userIds) {
      res.status(400).json({ 
        error: 'actionId and userIds (array) are required' 
      });
      return;
    }

    if (!Array.isArray(userIds)) {
      res.status(400).json({ error: 'userIds must be an array' });
      return;
    }

    const results = await generatePlaywrightCode(actionId, userIds);
    res.json(results);
  } catch (error) {
    const status = error instanceof Error && error.message.includes('not found') ? 404 : 
                   error instanceof Error && error.message.includes('does not have') ? 400 : 500;
    res.status(status).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function executeActionHandler(req: Request, res: Response) {
  try {
    const { actionId, userIds } = req.body;
    
    if (!actionId || !userIds) {
      res.status(400).json({ 
        error: 'actionId and userIds (array) are required' 
      });
      return;
    }

    if (!Array.isArray(userIds)) {
      res.status(400).json({ error: 'userIds must be an array' });
      return;
    }

    const results = await executeAction(actionId, userIds);
    res.json(results);
  } catch (error) {
    res.status(404).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function addActionsFromWebsiteHandler(req: Request, res: Response) {
  try {
    const { actions, websiteURL } = req.body;
    
    if (!actions || !Array.isArray(actions)) {
      res.status(400).json({ error: 'actions (array of strings) is required' });
      return;
    }

    if (!websiteURL) {
      res.status(400).json({ error: 'websiteURL is required' });
      return;
    }

    const createdActions = await actionService.createActionsBatch(actions, websiteURL);
    res.json(createdActions);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}
