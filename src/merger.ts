import type { LocalConfig, TeamConfig } from './config-store.js';

export interface MergedConfig {
  agent?: string;
  model?: string;
  systemPrompt?: string;
  toolAllowlist?: string[];
  blockedTools?: string[];
  maxTokens?: number;
  temperature?: number;
}

export function mergeConfigs(
  teamDefaults: TeamConfig,
  localOverrides: LocalConfig
): MergedConfig {
  const merged: MergedConfig = {};

  // Start with team defaults
  const defaults = teamDefaults.agentDefaults || {};
  if (defaults.model) merged.model = defaults.model;
  if (defaults.maxTokens) merged.maxTokens = defaults.maxTokens;
  if (defaults.temperature) merged.temperature = defaults.temperature;
  if (teamDefaults.systemPrompt) merged.systemPrompt = teamDefaults.systemPrompt;
  if (teamDefaults.toolAllowlist) merged.toolAllowlist = [...teamDefaults.toolAllowlist];
  if (teamDefaults.blockedTools) merged.blockedTools = [...teamDefaults.blockedTools];

  // Override with local
  if (localOverrides.agent) merged.agent = localOverrides.agent;
  if (localOverrides.model) merged.model = localOverrides.model;
  if (localOverrides.systemPrompt) merged.systemPrompt = localOverrides.systemPrompt;
  if (localOverrides.toolAllowlist) merged.toolAllowlist = [...localOverrides.toolAllowlist];
  if (localOverrides.blockedTools) merged.blockedTools = [...localOverrides.blockedTools];
  if (localOverrides.maxTokens !== undefined) merged.maxTokens = localOverrides.maxTokens;
  if (localOverrides.temperature !== undefined) merged.temperature = localOverrides.temperature;

  return merged;
}
