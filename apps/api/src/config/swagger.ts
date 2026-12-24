import { NEXORA_API_V1_PREFIX, NEXORA_APP_NAME } from '@nexora/config';

export function buildOpenApiSpec(serverUrl: string) {
  return {
    openapi: '3.0.3',
    info: {
      title: `${NEXORA_APP_NAME} API`,
      version: '0.1.0',
      description:
        'Single-vendor Hardware E-Commerce & Store Management REST API (Foundation Phase 1).',
    },
    servers: [
      {
        url: serverUrl,
        description: 'Configured Nexora API Server',
      },
    ],
    paths: {
      [`${NEXORA_API_V1_PREFIX}/health`]: {
        get: {
          tags: ['System'],
          summary: 'API and MySQL 8.4 database health check',
          responses: {
            '200': {
              description: 'Service and MySQL database are healthy',
            },
            '503': {
              description: 'Database connectivity degraded',
            },
          },
        },
      },
      [`${NEXORA_API_V1_PREFIX}/system/meta`]: {
        get: {
          tags: ['System'],
          summary: 'Get Single-Vendor platform metadata & foundation table counts',
          responses: {
            '200': {
              description: 'Platform metadata returned cleanly',
            },
          },
        },
      },
      [`${NEXORA_API_V1_PREFIX}/system/echo-check`]: {
        post: {
          tags: ['System'],
          summary: 'Validate Zod request body handling and standardized JSON response envelope',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['message'],
                  properties: {
                    message: { type: 'string', minLength: 2, maxLength: 120 },
                  },
                },
              },
            },
          },
          responses: {
            '200': {
              description: 'Validated echo response',
            },
            '422': {
              description: 'Validation error envelope',
            },
          },
        },
      },
      [`${NEXORA_API_V1_PREFIX}/admin/settings`]: {
        get: {
          tags: ['Admin'],
          summary: 'Get Single-Vendor store settings (ADMIN / STAFF)',
          responses: {
            '200': { description: 'Store settings list returned' },
            '401': { description: 'Authentication required' },
            '403': { description: 'Insufficient permissions' },
          },
        },
        put: {
          tags: ['Admin'],
          summary: 'Update Single-Vendor store settings (ADMIN only)',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['settings'],
                  properties: {
                    settings: {
                      type: 'array',
                      minItems: 1,
                      maxItems: 50,
                      items: {
                        type: 'object',
                        required: ['settingKey', 'settingValue'],
                        properties: {
                          settingKey: { type: 'string', example: 'store.hotline' },
                          settingValue: { type: 'string', example: '1800 2097' },
                          description: { type: 'string', nullable: true },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          responses: {
            '200': { description: 'Store settings updated and audited' },
            '400': { description: 'Validation error or immutable business model violation' },
            '401': { description: 'Authentication required' },
            '403': { description: 'ADMIN role required' },
          },
        },
      },
      [`${NEXORA_API_V1_PREFIX}/admin/audit-logs`]: {
        get: {
          tags: ['Admin'],
          summary: 'Query runtime audit logs with filters and pagination (ADMIN only)',
          parameters: [
            { name: 'action', in: 'query', schema: { type: 'string' } },
            { name: 'entityType', in: 'query', schema: { type: 'string' } },
            { name: 'entityId', in: 'query', schema: { type: 'string' } },
            { name: 'actorId', in: 'query', schema: { type: 'integer' } },
            { name: 'from', in: 'query', schema: { type: 'string', format: 'date-time' } },
            { name: 'to', in: 'query', schema: { type: 'string', format: 'date-time' } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20, maximum: 100 } },
            { name: 'offset', in: 'query', schema: { type: 'integer', default: 0, minimum: 0 } },
          ],
          responses: {
            '200': { description: 'Paginated audit log entries returned' },
            '400': { description: 'Invalid filter or date range' },
            '401': { description: 'Authentication required' },
            '403': { description: 'ADMIN role required' },
          },
        },
      },
    },
  };
}
