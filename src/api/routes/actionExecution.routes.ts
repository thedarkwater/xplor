import { Router } from 'express';
import * as executionController from '../controllers/actionExecution.controller.js';

const router = Router();

/**
 * @swagger
 * /api/executions:
 *   get:
 *     summary: Get all action executions
 *     tags: [Action Executions]
 *     responses:
 *       200:
 *         description: List of all executions
 */
router.get('/', executionController.getAllExecutionsHandler);

/**
 * @swagger
 * /api/executions/{id}:
 *   get:
 *     summary: Get execution by ID
 *     tags: [Action Executions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Execution found
 *       404:
 *         description: Execution not found
 */
router.get('/:id', executionController.getExecutionByIdHandler);

/**
 * @swagger
 * /api/executions/action/{actionId}:
 *   get:
 *     summary: Get all executions for a specific action
 *     tags: [Action Executions]
 *     parameters:
 *       - in: path
 *         name: actionId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of executions for the action
 */
router.get('/action/:actionId', executionController.getExecutionsByActionHandler);

/**
 * @swagger
 * /api/executions/user/{userId}:
 *   get:
 *     summary: Get all executions for a specific user
 *     tags: [Action Executions]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of executions for the user
 */
router.get('/user/:userId', executionController.getExecutionsByUserHandler);

/**
 * @swagger
 * /api/executions/filter/successful:
 *   get:
 *     summary: Get all successful executions
 *     tags: [Action Executions]
 *     responses:
 *       200:
 *         description: List of successful executions
 */
router.get('/filter/successful', executionController.getSuccessfulExecutionsHandler);

/**
 * @swagger
 * /api/executions/filter/failed:
 *   get:
 *     summary: Get all failed executions
 *     tags: [Action Executions]
 *     responses:
 *       200:
 *         description: List of failed executions
 */
router.get('/filter/failed', executionController.getFailedExecutionsHandler);

/**
 * @swagger
 * /api/executions/stats:
 *   get:
 *     summary: Get execution statistics
 *     tags: [Action Executions]
 *     parameters:
 *       - in: query
 *         name: actionId
 *         schema:
 *           type: string
 *         description: Filter stats by action ID (optional)
 *     responses:
 *       200:
 *         description: Execution statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: number
 *                 successful:
 *                   type: number
 *                 failed:
 *                   type: number
 *                 successRate:
 *                   type: number
 */
router.get('/stats', executionController.getExecutionStatsHandler);

/**
 * @swagger
 * /api/executions/{id}:
 *   delete:
 *     summary: Delete an execution log
 *     tags: [Action Executions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Execution deleted
 *       404:
 *         description: Execution not found
 */
router.delete('/:id', executionController.deleteExecutionHandler);

export default router;
