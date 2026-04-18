import { z } from 'zod';

export const AgentConfigSchema = z.object({
  agent: z.enum(['claude-code', 'cursor', 'codex', 'windsurf']).optional(),
  model: z.string().optional(),
  systemPrompt: z.string().optional(),
  toolAllowlist: z.array(z.string()).optional(),
  blockedTools: z.array(z.string()).optional(),
  maxTokens: z.number().optional(),
  temperature: z.number().min(0).max(2).optional(),
});

export type AgentConfig = z.infer<typeof AgentConfigSchema>;

export function validateConfig(config: unknown): { valid: boolean; errors: string[] } {
  const result = AgentConfigSchema.safeParse(config);
  if (result.success) {
    return { valid: true, errors: [] };
  }
  return {
    valid: false,
    errors: result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
  };
}
