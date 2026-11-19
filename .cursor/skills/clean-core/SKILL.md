---
name: clean-core
description: Read-only audit of the core folder to identify unused files, unused functions, and duplicated implementations. Never modify project files.
---

# Clean Core — Read-Only Audit

## Objective

Inspect every file under the project's `core/` directory and report:

1. Unused files
2. Unused functions, methods, classes, and exports
3. Duplicated files or implementations
4. Potentially redundant code

This is an **analysis-only task**. Do not modify the codebase.

## Scope

- Inspect all files and subdirectories under `core/`.
- Include source files, configuration files, and supporting files.
- Follow imports and references across the entire project when determining whether something in `core/` is used.
- Check barrel exports (`index.ts` and similar files), re-exports, dynamic imports, and string-based references where applicable.
- Consider public APIs, framework entry points, event handlers, callbacks, and reflection-based usage before marking anything unused.

## Analysis Rules

### 1. Unused files

Identify files under `core/` that appear to have no references or usage.

Before classifying a file as unused:

- Search the entire project for imports and references.
- Check whether it is loaded dynamically.
- Check whether it is registered or discovered through configuration.
- Check whether it is used through a framework convention or runtime entry point.

Classify each finding as:

- **Confirmed unused** — no usage or references found after checking the project.
- **Potentially unused** — no direct references found, but indirect runtime usage cannot be ruled out.

### 2. Unused functions and symbols

Inspect functions, methods, classes, variables, and exported symbols inside every file.

Identify:

- Functions that are never called.
- Exported functions that are never imported or referenced.
- Private methods that are never used.
- Classes that are never instantiated or referenced.
- Redundant exports.

Do not classify public APIs or framework entry points as unused solely because there are no direct call sites.

### 3. Duplicated files and implementations

Look for:

- Files with identical or nearly identical implementations.
- Functions that perform the same operation.
- Repeated algorithms or business logic.
- Multiple utilities that provide essentially the same functionality.
- Different implementations of the same responsibility.

Distinguish between:

- **Exact duplicate** — identical implementation.
- **Near duplicate** — mostly identical implementation with minor differences.
- **Functional duplicate** — different code implementing essentially the same behavior.

For each duplicate, explain the overlap and identify the relevant file paths and function names.

### 4. Evidence requirements

Every finding must include:

- File path.
- Function, class, or symbol name when applicable.
- Line number or line range where possible.
- Evidence supporting the finding.
- Reason for its classification.

Do not label code as unused or duplicated based only on its filename or apparent purpose.

If usage cannot be determined confidently, explicitly state the uncertainty.

## Output Format

Produce a report with the following sections:

### 1. Summary

- Total files inspected.
- Number of confirmed unused files.
- Number of potentially unused files.
- Number of unused functions or symbols.
- Number of duplicate implementations.

### 2. Unused Files

| File | Classification | Evidence | Notes |
| ---- | -------------- | -------- | ----- |

### 3. Unused Functions and Symbols

| File | Function / Symbol | Classification | Evidence |
| ---- | ----------------- | -------------- | -------- |

### 4. Duplicated Files and Implementations

| File A | File B | Duplicate Type | Overlapping Functionality |
| ------ | ------ | -------------- | ------------------------- |

### 5. Potential Redundancies

List code that may be unnecessary or could potentially be consolidated, but is not sufficiently certain to classify as a duplicate.

### 6. Recommended Cleanup

Provide a prioritized list of suggested cleanup actions.

Do not perform any of these actions.

## Strict Restrictions

- DO NOT edit, create, delete, rename, or move files.
- DO NOT refactor code.
- DO NOT remove unused imports or exports.
- DO NOT install dependencies.
- DO NOT run formatters or automated fix commands.
- DO NOT make changes to configuration files.
- DO NOT generate scripts or temporary files inside the project.
- DO NOT automatically apply any cleanup recommendations.

You are only allowed to inspect files, search references, and report findings.

**The final result must be an audit report. The working tree must remain unchanged.**
