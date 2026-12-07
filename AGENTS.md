# Agent Instructions

This app follows the shared haak3 web app standard:
https://git.2p4.org/Christian/Agent-Memory/src/branch/main/25_Development/standards/haak3-webapps

## Required skills

- Use the repository `caveman` skill in `lite` mode for normal user updates and
  final responses.
- Use the repository `cavecrew` skill when focused investigation, a one-or-two
  file edit, or code review benefits from subagent delegation.
- Keep security warnings, destructive actions, legal text, documentation, and
  ambiguity-sensitive procedures in normal explicit language.
- If a requested skill is unavailable in the current agent runtime, continue
  without it and state that limitation. Never claim a skill or delegation ran
  when it did not.

## Before changing code

1. Read this repository's `README.md` and architecture documentation.
2. Read the relevant documents in the shared standard.
3. Inspect equivalent behavior in SocialMediaCreator,
   Feedbackbogen-Generator, and StoryboardDesigner where relevant.
4. Reuse this app's existing stack and patterns unless they conflict with a
   mandatory standard rule.
5. Document any deliberate exception instead of silently diverging.

## App-specific rules

- App name: `TalkCreator` (planning tool for structured talks: interviews, debates, podcasts, lessons)
- Live URL: `https://talkcreator.haak3.de` (production Worker `talkcreator`; the Stage Worker still carries the old name `interviewdesigner-stage`)
- Repository: `https://github.com/ChristianHaake/TalkCreator`
- Add further project-specific instructions here.

## Verification

- Run the repository's test, lint, typecheck, and build commands.
- Complete the relevant sections of the shared review checklist.

## Agent-Memory (development context)

- Read the [project guide](https://git.2p4.org/Christian/Agent-Memory/src/branch/main/25_Development/repos/guides/interviewcreator.md) before investigating storage, project imports, schema changes, or verification.
- Use the guide to find implementation files and regression tests. Confirm its claims against this repository's current code and instructions.
- For a setup example, see the [development check](https://git.2p4.org/Christian/Agent-Memory/src/branch/main/25_Development/runbooks/checks/2026-10-24-talkcreator.md).
- Record new reusable findings under the [Agent-Memory governance](https://git.2p4.org/Christian/Agent-Memory/src/branch/main/25_Development/00_Harness_Specs/governance.md). These references do not override this repository's rules.
