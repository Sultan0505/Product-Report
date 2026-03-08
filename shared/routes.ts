import { z } from 'zod';
import { insertInventorySchema, inventory } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  inventory: {
    list: {
      method: 'GET' as const,
      path: '/api/inventory' as const,
      responses: {
        200: z.array(z.custom<typeof inventory.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/inventory' as const,
      input: insertInventorySchema,
      responses: {
        201: z.custom<typeof inventory.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/inventory/:id' as const,
      input: z.object({ quantity: z.number() }),
      responses: {
        200: z.custom<typeof inventory.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/inventory/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    deleteArticle: {
      method: 'DELETE' as const,
      path: '/api/inventory/article/:article' as const,
      responses: {
        204: z.void(),
      }
    },
    clear: {
      method: 'POST' as const,
      path: '/api/inventory/clear' as const,
      responses: {
        204: z.void(),
      }
    }
  },
  reports: {
    pdf: {
      method: 'GET' as const,
      path: '/api/reports/pdf' as const,
      responses: {
        200: z.any(), // PDF Blob
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type InventoryInput = z.infer<typeof api.inventory.create.input>;
export type InventoryResponse = z.infer<typeof api.inventory.create.responses[201]>;
