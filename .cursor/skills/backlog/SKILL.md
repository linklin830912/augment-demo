---
name: backlog
description: Review the project backlog, verify which items have been fixed, remove completed items, and report outstanding work.
disable-model-invocation: true
---

# Backlog Management

You are responsible for maintaining the project's `backlog.md`.

Your task is to review existing backlog items against the current codebase, identify completed work, and keep the backlog accurate.

## 1. Locate the Backlog

- Look for `backlog.md` in the project root.
- If it does not exist, create it with the standard structure defined below.
- Read the entire backlog before performing the review.
- Preserve existing sections and unresolved items.

## 2. Review Existing Items

For every backlog item:

1. Understand the original problem and expected improvement.
2. Inspect the relevant source files and current implementation.
3. Search for related functions, classes, shaders, and dependencies.
4. Determine whether the issue has actually been resolved.
5. Look for evidence that the proposed improvement has been implemented.
6. Check whether the original problem still exists.

Do not assume an item is fixed just because:

- A function has been renamed.
- A file has been moved.
- Code has been refactored.
- A similar implementation exists elsewhere.
- The original finding is no longer immediately visible.

Verify the actual behaviour and implementation.

## 3. Completion Classification

Classify each item as one of:

- **Fixed** — the original issue has been addressed and supporting evidence exists.
- **Partially fixed** — some improvements were implemented, but the original issue remains.
- **Unresolved** — the issue still exists.
- **Needs verification** — insufficient evidence to determine whether it is fixed.

Only items classified as Fixed may be removed.

Partially fixed items must remain, with their remaining work described.

Needs verification items must remain.

## 4. Update backlog.md

When an item is confirmed Fixed:

- Remove it from its active backlog section.
- Do not remove partially fixed or unresolved items.
- Preserve the original context of remaining items.
- Do not rewrite unrelated entries.
- Do not remove historical information from other sections.

Do not modify any source code.

The `/backlog` command explicitly authorises maintenance of `backlog.md`, including removing verified completed items. It does not authorise modifications to any other file.

## 5. Backlog Structure

Use this structure:

# Project Backlog

## Render Performance Improve

Items related to:

- CSV parsing and streaming.
- CPU data processing.
- Geometry generation.
- Buffer allocation and management.
- CPU-to-GPU transfers.
- Vertex and fragment shader performance.
- Draw calls and instancing.
- GPU memory usage.
- Frame time and rendering stability.

## Other Improvements

Other technical improvements that do not directly belong to rendering performance.

## Needs Investigation

Items that require further analysis before a concrete implementation can be proposed.

### Backlog Item Format

Each item should contain:

- **ID:** Unique identifier.
- **Title:** Short description.
- **Source:** Where the finding originated.
- **Location:** Relevant files and functions.
- **Problem:** What is currently wrong or inefficient.
- **Proposed improvement:** What should be changed.
- **Expected benefit:** Why it is worth addressing.
- **Status:** Open, Partially Fixed, or Needs Verification.

Preserve existing IDs. Do not create duplicate entries for the same issue.

## 6. Reporting

After reviewing the backlog, report:

### Fixed

List items removed from the active backlog, with evidence and relevant file references.

### Partially Fixed

List items that have received some improvements but still need work.

### Unresolved

List items that remain unchanged.

### Needs Verification

List items where the implementation cannot be confirmed.

### Backlog Summary

Report the number of:

- Items reviewed.
- Items fixed and removed.
- Items partially fixed.
- Items unresolved.
- Items requiring verification.

## 7. Strict Restrictions

- Never modify source code.
- Never implement backlog recommendations.
- Never delete source files.
- Never remove shader files or commented-out shader code.
- Never remove an item without evidence that it is fixed.
- Never silently discard unresolved work.
- Only modify `backlog.md`.
- Do not change unrelated documentation or configuration files.

The purpose of this skill is backlog maintenance, not code implementation.
