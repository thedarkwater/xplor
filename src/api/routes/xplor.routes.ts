import { Router } from 'express';
import * as xplorController from '../controllers/xplor.controller.js';

const router = Router();

/**
 * @swagger
 * /api/xplors:
 *   post:
 *     summary: Create a new Xplor profile
 *     tags: [Xplors]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *             properties:
 *               userId:
 *                 type: string
 *                 example: gologin-user-id-123
 *               mainPlatforms:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["www.tiktok.com", "www.instagram.com"]
 *               websiteTypes:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["forum", "directory"]
 *     responses:
 *       201:
 *         description: Xplor created successfully
 *       400:
 *         description: Invalid input
 */
router.post('/', xplorController.createXplorHandler);

/**
 * @swagger
 * /api/xplors:
 *   get:
 *     summary: Get all Xplor profiles
 *     tags: [Xplors]
 *     responses:
 *       200:
 *         description: List of all Xplor profiles
 */
router.get('/', xplorController.getAllXplorsHandler);

/**
 * @swagger
 * /api/xplors/{id}:
 *   get:
 *     summary: Get Xplor profile by ID
 *     tags: [Xplors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Xplor ID
 *     responses:
 *       200:
 *         description: Xplor profile found
 *       404:
 *         description: Xplor not found
 */
router.get('/:id', xplorController.getXplorByIdHandler);

/**
 * @swagger
 * /api/xplors/user/{userId}:
 *   get:
 *     summary: Get Xplor profile by user ID
 *     tags: [Xplors]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: GoLogin User ID
 *     responses:
 *       200:
 *         description: Xplor profile found
 *       404:
 *         description: Xplor not found
 */
router.get('/user/:userId', xplorController.getXplorByUserIdHandler);

/**
 * @swagger
 * /api/xplors/{id}:
 *   put:
 *     summary: Update Xplor profile
 *     tags: [Xplors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Xplor ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               mainPlatforms:
 *                 type: array
 *                 items:
 *                   type: string
 *               websiteTypes:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Xplor updated successfully
 *       404:
 *         description: Xplor not found
 */
router.put('/:id', xplorController.updateXplorHandler);

/**
 * @swagger
 * /api/xplors/{id}:
 *   delete:
 *     summary: Delete Xplor profile
 *     tags: [Xplors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Xplor ID
 *     responses:
 *       200:
 *         description: Xplor deleted successfully
 *       404:
 *         description: Xplor not found
 */
router.delete('/:id', xplorController.deleteXplorHandler);

/**
 * @swagger
 * /api/xplors/platform/{platform}:
 *   get:
 *     summary: Get Xplors by platform
 *     tags: [Xplors]
 *     parameters:
 *       - in: path
 *         name: platform
 *         required: true
 *         schema:
 *           type: string
 *         description: Platform URL (URL encoded)
 *     responses:
 *       200:
 *         description: List of Xplors for the platform
 */
router.get('/platform/:platform', xplorController.getXplorsByPlatformHandler);

/**
 * @swagger
 * /api/xplors/type/{websiteType}:
 *   get:
 *     summary: Get Xplors by website type
 *     tags: [Xplors]
 *     parameters:
 *       - in: path
 *         name: websiteType
 *         required: true
 *         schema:
 *           type: string
 *         description: Website type (e.g., forum, directory)
 *     responses:
 *       200:
 *         description: List of Xplors for the website type
 */
router.get('/type/:websiteType', xplorController.getXplorsByWebsiteTypeHandler);

export default router;
