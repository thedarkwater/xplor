import { Router } from 'express';
import * as actionController from '../controllers/action.controller.js';

const router = Router();

/**
 * @swagger
 * /api/actions/generate:
 *   post:
 *     summary: Generate actions from a website using external API
 *     tags: [External Services]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - websiteURL
 *             properties:
 *               websiteURL:
 *                 type: string
 *                 example: https://instagram.com
 *     responses:
 *       200:
 *         description: Actions generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *       400:
 *         description: Missing websiteURL
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: External API error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/generate', actionController.generateActionsFromWebsiteHandler);

/**
 * @swagger
 * /api/actions/find-data:
 *   post:
 *     summary: Find and enrich action data (discover paths, selectors, code)
 *     description: Discovers action metadata like actionURL and CSS selectors needed to execute an action. Does NOT execute the action itself.
 *     tags: [External Services]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - actionName
 *               - userIds
 *               - websiteURL
 *             properties:
 *               actionName:
 *                 type: string
 *                 example: like
 *                 description: Name of the action to find data for
 *               userIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["user-id-1", "user-id-2"]
 *                 description: GoLogin profile IDs to use for discovery
 *               websiteURL:
 *                 type: string
 *                 example: https://twitter.com
 *                 description: Target website URL
 *     responses:
 *       200:
 *         description: Action data discovered and saved to database
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   userId:
 *                     type: string
 *                   success:
 *                     type: boolean
 *                   data:
 *                     type: object
 *                     properties:
 *                       actionURL:
 *                         type: string
 *                         description: URL/path to the action
 *                       code:
 *                         type: string
 *                         description: CSS selector or code to execute action
 *                   error:
 *                     type: string
 *       400:
 *         description: Invalid input
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/find-data', actionController.findActionDataHandler);

/**
 * @swagger
 * /api/actions/execute:
 *   post:
 *     summary: Execute an action for multiple users
 *     description: Executes the action using Playwright automation with the code from database
 *     tags: [Action Execution]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - actionId
 *               - userIds
 *             properties:
 *               actionId:
 *                 type: string
 *                 example: 507f1f77bcf86cd799439011
 *                 description: MongoDB ObjectId of the action to execute
 *               userIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["user-id-1", "user-id-2"]
 *                 description: GoLogin profile IDs to execute action for
 *     responses:
 *       200:
 *         description: Action execution results
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   userId:
 *                     type: string
 *                   success:
 *                     type: boolean
 *                   data:
 *                     type: object
 *                   error:
 *                     type: string
 *       400:
 *         description: Invalid input
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Action not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/execute', actionController.executeActionHandler);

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
