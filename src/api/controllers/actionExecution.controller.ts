import { Request, Response } from 'express';
import * as executionService from '../../services/action/actionExecution.service.js';

export async function getExecutionByIdHandler(req: Request, res: Response) {
  try {
    const execution = await executionService.getExecutionById(req.params.id as string);
    if (!execution) {
      res.status(404).json({ error: 'Execution not found' });
      return;
    }
    res.json(execution);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function getAllExecutionsHandler(_req: Request, res: Response) {
  try {
    const executions = await executionService.getAllExecutions();
    res.json(executions);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function getExecutionsByActionHandler(req: Request, res: Response) {
  try {
    const executions = await executionService.getExecutionsByActionId(req.params.actionId as string);
    res.json(executions);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function getExecutionsByUserHandler(req: Request, res: Response) {
  try {
    const executions = await executionService.getExecutionsByUserId(req.params.userId as string);
    res.json(executions);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function getSuccessfulExecutionsHandler(_req: Request, res: Response) {
  try {
    const executions = await executionService.getSuccessfulExecutions();
    res.json(executions);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function getFailedExecutionsHandler(_req: Request, res: Response) {
  try {
    const executions = await executionService.getFailedExecutions();
    res.json(executions);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function getExecutionStatsHandler(req: Request, res: Response) {
  try {
    const actionId = req.query.actionId as string | undefined;
    const stats = await executionService.getExecutionStats(actionId);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export async function deleteExecutionHandler(req: Request, res: Response) {
  try {
    const execution = await executionService.deleteExecution(req.params.id as string);
    res.json(execution);
  } catch (error) {
    res.status(404).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}
