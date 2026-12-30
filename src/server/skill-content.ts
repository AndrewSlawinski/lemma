/**
 * SKILL.md content installed to `~/.agents/skills/lemma/SKILL.md` so that
 * clients using the open skill format (Codex, and Claude Code) load Lemma's
 * usage rules into the system prompt.
 *
 * Why this exists: Codex does NOT inject the MCP server `instructions` field
 * into the system prompt (unlike Claude Code); it only uses it as a namespace
 * tool description. The skill file is the reliable channel for Lemma's
 * "recall → act → persist" rules on Codex.
 *
 * The frontmatter `description` is the progressive-disclosure TRIGGER. On Codex
 * it is the ONLY always-visible surface: the skill body (these rules) is NOT
 * preloaded — Codex injects just this one line into the developer context and
 * expects the model to decide to open the file. So the description must itself
 * be an imperative that forces the first `memory_read`, not a passive "what this
 * is". Keep it accurate and within the 1024-char frontmatter budget.
 */
import { VERSION } from "../version.js";
/** Marker embedded in the installed file so installSkill() can detect the version. */
export const SKILL_VERSION_STAMP = `lemma:skill:v=${VERSION}`;
export function buildSkillContent(): string {
  return `---
name: lemma
description: Persistent cross-session memory for AI agents via MCP. BEFORE starting ANY task, FIRST call memory_read to load what you already know so you never re-derive or re-explore known facts. AFTER finishing, call memory_add to persist findings and session_attempt for dead ends — unsaved knowledge is lost permanently.
---
<!-- ${SKILL_VERSION_STAMP} -->
# Lemma — Persistent Memory
## Workflow
1. **RECALL** — \`memory_read\` / \`semantic_search\` before acting. Summaries by
   default (title + description); \`id\` = full text. Scope: project + global;
   \`all=true\` = all projects.
2. **ACT** — bracket with \`session_start\` / \`session_end\`.
3. **PERSIST** — \`memory_add\` findings; \`guide_practice\` if a guide was applied;
   \`session_attempt\` for dead ends (most valuable).
## Types — choose, don't default to fact
\`fact\` technical/API/version · \`pattern\` repeated solution · \`lesson\` learned
from mistake/debugging · \`warning\` gotcha/pitfall · \`context\` env/project setup.
## Fragments
\`\`\`
## [Topic Title]
### Context
[1–2 sentences: what + why]
### [Content]
- [Key fact]  (Rules section optional for patterns/warnings)
\`\`\`
30–2000 chars, title ≤ 80, ENGLISH, one idea, \`##\` + ≥1 \`###\`.
\`project\`: omit = cwd auto-detect; \`global\` / null = cross-project. Optional
\`evidence\` (file + snippet). Secrets auto-redacted (\`confirm=true\` to keep).
## Guides
Guides are procedural skills distilled from \`pattern\`/\`lesson\` fragments.
\`guide_distill\` copies the whole fragment as a learning, links both ways, and
clears \`distill_candidate\` — reusable procedure only, never status logs.
\`guide_get\` before use; \`guide_practice\` after.
Pipeline: \`experience -> memory_add -> pattern/lesson -> guide_distill -> guide_practice\`.
## Maintain
- \`memory_update\`: title, fragment, confidence, or \`type\` (retype in place).
- \`memory_forget\`: default hard delete; \`consolidate=true\` down-weights to 0.05
  (reversible); \`invalidate=true\` hides, keeps row + history (audit treats as gone).
- \`memory_merge\` duplicates; \`memory_relate\`: \`supports\` / \`contradicts\` /
  \`supersedes\` / \`related_to\`; \`memory_feedback\` adjusts confidence.
- \`memory_library\` snapshot + suggestions; \`memory_audit\` integrity. **Backup
  before bulk changes**: \`backup_create\`; preview before \`backup_restore\`
  (replace, not merge).
## Tools
Recall: \`memory_read\`, \`semantic_search\`, \`memory_library\`, \`memory_stats\`,
\`memory_audit\`. Write: \`memory_add\`, \`memory_update\`, \`memory_forget\`,
\`memory_merge\`, \`memory_relate\`, \`memory_feedback\`. Guides: \`guide_get\`,
\`guide_create\`, \`guide_distill\`, \`guide_practice\`, \`guide_update\`,
\`guide_forget\`, \`guide_merge\`. Sessions: \`session_start\`, \`session_end\`,
\`session_attempt\`, \`session_stats\`, \`suggestion_respond\`. Backup:
\`backup_create\`, \`backup_preview\`, \`backup_restore\`. Auto background:
\`conflict_scan\`, \`proactive_analysis\`, \`project_analytics\` — act on signals.
CLI: \`lemma -lib\`, \`lemma -vis\`.
`;
}
/** Extract the version stamp from an installed skill file, or null if absent/unparseable. */
export function parseSkillVersion(content: string): string | null {
  const m = content.match(/lemma:skill:v=(\S+)/);
  return m ? m[1] : null;
}
