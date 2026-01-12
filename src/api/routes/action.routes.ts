import { Router } from 'express';
import * as actionController from '../controllers/action.controller.js';

const router = Router();

/**
 * @swagger
 * /api/actions:
 *   post:
 *     summary: Create a new action
 *     tags: [Actions]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateActionInput'
 *     responses:
 *       201:
 *         description: Action created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Action'
 *       400:
 *         description: Invalid input
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/', actionController.createActionHandler);

/**
 * @swagger
 * /api/actions:
 *   get:
 *     summary: Get all actions
 *     tags: [Actions]
 *     responses:
 *       200:
 *         description: List of all actions
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Action'
 */
router.get('/', actionController.getAllActionsHandler);

/**
 * @swagger
 * /api/actions/{id}:
 *   get:
 *     summary: Get action by ID
 *     tags: [Actions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Action ID
 *     responses:
 *       200:
 *         description: Action found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Action'
 *       404:
 *         description: Action not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:id', actionController.getActionByIdHandler);

/**
 * @swagger
 * /api/actions/{id}:
 *   put:
 *     summary: Update an action
 *     tags: [Actions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Action ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateActionInput'
 *     responses:
 *       200:
 *         description: Action updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Action'
 *       404:
 *         description: Action not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put('/:id', actionController.updateActionHandler);

/**
 * @swagger
 * /api/actions/{id}:
 *   delete:
 *     summary: Delete an action
 *     tags: [Actions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Action ID
 *     responses:
 *       200:
 *         description: Action deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Action'
 *       404:
 *         description: Action not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete('/:id', actionController.deleteActionHandler);

/**
 * @swagger
 * /api/actions/website/{websiteURL}:
 *   get:
 *     summary: Get actions by website URL
 *     tags: [Actions]
 *     parameters:
 *       - in: path
 *         name: websiteURL
 *         required: true
 *         schema:
 *           type: string
 *         description: Website URL (URL encoded)
 *     responses:
 *       200:
 *         description: List of actions for the website
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Action'
 */
router.get('/website/:websiteURL', actionController.getActionsByWebsiteHandler);

/**
 * @swagger
 * /api/actions/search/{term}:
 *   get:
 *     summary: Search actions
 *     tags: [Actions]
 *     parameters:
 *       - in: path
 *         name: term
 *         required: true
 *         schema:
 *           type: string
 *         description: Search term
 *     responses:
 *       200:
 *         description: Search results
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Action'
 */
router.get('/search/:term', actionController.searchActionsHandler);

export default router;
