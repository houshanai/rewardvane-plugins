// RewardVane for DeepSeek Harness: the card library server (read-only, no key)
// and the skills that say which tool answers which question.
import { fileURLToPath } from 'node:url';
import * as McpClient from '@deepseek-ai/dsh-mcp-client';
import * as SkillFilesystem from '@deepseek-ai/dsh-skill-filesystem';

const SKILLS_DIR = fileURLToPath(new URL('./skills', import.meta.url));

export const name = 'rewardvane';
export const inject = ['skills'];

export function apply(ctx) {
  ctx.plugin(SkillFilesystem, {
    providerName: 'rewardvane',
    includeDefaultRoots: false,
    customSkillDirs: [SKILLS_DIR],
  });
  ctx.plugin(McpClient, {
    serverName: 'rewardvane-library',
    transport: 'streamable-http',
    url: 'https://rewardvane.com/api/public/mcp',
  });
}
