# hangul2kata project instructions

## Project purpose and engineering rules

- This is a Korean-pronunciation-to-Japanese-katakana transcription tool, not a translation tool.
- Preserve every non-Hangul character exactly.
- Never add user lyrics, answer sheets, or final PDF/XLSX content to this public repository.
- Keep phonological processing separate from katakana mapping.
- Treat H1-H5 and reference-site behavior as hypotheses until supported by a multi-example corpus.
- Keep standard-pronunciation accuracy, reference-site reproduction, and final-card reproduction as separate metrics.
- Default options: ng_style=na, final_style=small, boundary_mode=independent.
- boundary_mode values: independent and connected. Connected is experimental and does not claim full phrase-level Korean standard pronunciation.
- Use Node's built-in test runner; avoid unnecessary dependencies.
- The core must remain usable from both browser modules and Node.js.
- Do not add network requests, analytics, external fonts, or runtime CDNs.

## Project record and decision authority

- The project's **single official work log and source of truth for requirements, agreed decisions, scope, priorities, and work history is the existing Notion page**:
  https://app.notion.com/p/tcan/2-2026-11-10-4147137a5ca981c8b92dd7cdc07e78f6?source=copy_link
- Before starting a task, consult that Notion page and follow its latest agreed requirements and decisions. Do not treat unrelated conversations, assumptions, or undocumented suggestions as project requirements.
- When a requirement or design decision in Notion conflicts with an older implementation or an older note in this repository, the latest explicitly agreed Notion decision defines the intended behavior. Update the implementation and tests to match it, or clearly record why it cannot yet be done. Do not silently change the agreed decision.
- Keep project decisions, rationale, task progress, verification results, and unresolved items in that same Notion page. Do not create another project log or duplicate work-history document in the repository.
- GitHub remains the source of truth for **what is actually implemented**: source code, test files, commits, pull requests, CI results, and deployment records. Never describe a Notion decision as implemented until the corresponding code change is confirmed in GitHub and the relevant checks have been run.
- When work is completed, update the existing Notion work log with the change summary, affected files/PR/commit links, test results, deployment status, and remaining issues. Distinguish clearly between planned, implemented, tested, and deployed.
- If Notion and GitHub appear inconsistent, report the discrepancy. Use Notion for the latest agreed intent and GitHub/CI for actual implementation status; reconcile them explicitly rather than guessing.

## Collaboration and tool-neutral instructions

- These instructions describe the project itself and are not specific to ChatGPT, Claude, or any other AI coding assistant.
- Any person or tool contributing to this repository must follow the same Notion decisions and GitHub verification rules.
- Do not infer that a particular AI assistant is a project member or the owner of the work from the presence of repository instruction files.
