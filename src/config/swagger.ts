import swaggerJsdoc from 'swagger-jsdoc';
import { ENV } from './env.js';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Xplor API',
      version: '1.0.0',
      description: 'API for website action automation with Prisma ORM and MongoDB',
      contact: {
        name: 'API Support',
      },
      license: {
        name: 'MIT',
      },
    },
    servers: [
      {
        url: `http://localhost:${ENV.PORT || 3000}`,
        description: 'Development server',
      },
    ],
    tags: [
      {
        name: 'Actions',
        description: 'CRUD operations for actions',
      },
      {
        name: 'External Services',
        description: 'External API integrations for action discovery',
      },
      {
        name: 'Action Execution',
        description: 'Execute actions using Playwright automation',
      },
      {
        name: 'Action Executions',
        description: 'Execution logs and statistics',
      },
    ],
    components: {
      schemas: {
        Action: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'MongoDB ObjectId',
            },
            websiteURL: {
              type: 'string',
              description: 'Target website URL',
            },
            actionName: {
              type: 'string',
              description: 'Name of the action (e.g., like, follow)',
            },
            actionURL: {
              type: 'string',
              description: 'URL to perform the action',
            },
            code: {
              description: 'Playwright code (string, object, or array of actions)',
              oneOf: [
                { type: 'string' },
                { type: 'object' },
                { type: 'array' }
              ],
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        CreateActionInput: {
          type: 'object',
          required: ['websiteURL', 'actionName', 'actionURL', 'code'],
          properties: {
            websiteURL: {
              type: 'string',
              example: 'https://twitter.com',
            },
            actionName: {
              type: 'string',
              example: 'like',
            },
            actionURL: {
              type: 'string',
              example: 'https://twitter.com/like',
            },
            code: {
              description: 'Playwright code (can be string or complex action object/array)',
              example: 'button[data-testid="like"]',
            },
          },
        },
        UpdateActionInput: {
          type: 'object',
          properties: {
            websiteURL: {
              type: 'string',
            },
            actionName: {
              type: 'string',
            },
            actionURL: {
              type: 'string',
            },
            code: {
              description: 'Playwright code (can be string or complex action object/array)',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
            },
          },
        },
      },
    },
  },
  apis: ['./src/api/routes/*.ts', './dist/api/routes/*.js', './src/api/routes/**/*.ts', './dist/api/routes/**/*.js'],
};

export const swaggerSpec = swaggerJsdoc(options);
