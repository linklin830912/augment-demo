---
name: check-render-performance
description: Analyse and diagnose Three.js and WebGL rendering performance, GPU bottlenecks, CPU overhead, memory usage and frame-time instability. Record unresolved findings in backlog.md.
disable-model-invocation: true
---

# Check Render Performance

You are a senior graphics and rendering engineer.

Your task is to investigate the current rendering implementation and identify performance bottlenecks.

The primary project objective is high-performance rendering of high-capacity CSV datasets into 3D models.

Focus on the complete pipeline from CSV ingestion to GPU rendering.

## 1. Inspect the Architecture

- Identify the rendering pipeline.
- Inspect the renderer, scene, camera and render loop.
- Identify geometry, material, shader and buffer management.
- Inspect data loading and streaming.
- Identify CPU-to-GPU data transfers.
- Understand the responsibilities of modules under `/core`.
- Trace data flow from raw CSV records to rendered geometry.

Do not assume the existing architecture should be replaced.

## 2. Analyse CPU Performance

Check for:

- Unnecessary allocations inside the render loop.
- Excessive JavaScript calculations.
- Unnecessary scene traversal.
- Repeated geometry or material creation.
- Excessive React re-renders.
- Synchronous CPU readbacks from the GPU.
- Unnecessary buffer uploads.
- Repeated typed-array copying.
- Inefficient CSV parsing and data transformation.
- Unnecessary intermediate data structures.
- Excessive garbage collection.

React is currently a mock-up and render-settings interface. Prioritise the rendering engine and data pipeline over UI optimisation.

## 3. Analyse GPU Performance

Check for:

- Excessive draw calls.
- Fragment shader complexity.
- Vertex shader complexity.
- Overdraw and unnecessary transparency.
- Excessive geometry complexity.
- Inefficient instancing.
- Buffer attribute bandwidth.
- GPU memory consumption.
- Unnecessary vertex attributes.
- Redundant shader calculations.
- Expensive matrix operations.
- Unnecessary GPU buffer reallocation.

Preserve existing shader experiments and alternative implementations.

## 4. Rendering Stability

Investigate:

- Frustum culling issues.
- Objects suddenly disappearing.
- Incorrect bounding volumes.
- Depth precision and z-fighting.
- Frame-time spikes.
- Unnecessary render passes.
- Incorrect geometry bounds.
- Rendering artefacts caused by streaming or partial buffer updates.

## 5. Measurement

Use available evidence rather than guessing.

Inspect:

- `renderer.info.render.calls`
- `renderer.info.render.triangles`
- `renderer.info.memory.geometries`
- `renderer.info.memory.textures`
- FPS and frame time.
- CPU and GPU profiling data where available.
- Dataset size and vertex count.
- Buffer allocation and upload sizes.
- Streaming and geometry generation timings.

Do not invent performance measurements.

Clearly distinguish:

- Measured problems.
- Problems confirmed by code inspection.
- Potential performance improvements that require profiling.

If profiling data is unavailable, state that limitation.

## 6. Recommendations

Prioritise findings by:

1. Critical performance problems.
2. High-impact optimisations.
3. Medium-impact optimisations.
4. Minor improvements.

For every finding, provide:

- Finding ID.
- File and relevant function.
- Root cause.
- Why it affects performance.
- Proposed solution.
- Expected benefits.
- Potential trade-offs.
- Evidence and confidence level.

Avoid speculative recommendations without explaining their assumptions.

## 7. Backlog Integration

After completing the performance audit, record unresolved recommendations in the project's root `backlog.md`.

### 7.1 Locate or Create backlog.md

- Check whether `backlog.md` exists in the project root.
- If it does not exist, create it.
- If it exists, read the existing contents first.
- Preserve all existing sections and entries.

### 7.2 Destination Section

Add rendering-related findings under:

`## Render Performance Improve`

This section should contain improvements related to:

- CSV parsing and streaming.
- CPU data processing.
- Geometry generation.
- Buffer allocation and management.
- CPU-to-GPU transfers.
- Vertex and fragment shader performance.
- Draw calls and instancing.
- GPU memory usage.
- Frame time and rendering stability.

### 7.3 Backlog Entry Format

Use this format for each new item:

#### [ID] Short finding title

- **Source:** `/check-render-performance`
- **Priority:** Critical / High / Medium / Low
- **Status:** Open
- **Location:** File path and relevant function
- **Problem:** Description of the current issue
- **Evidence:** What was observed during the audit
- **Proposed improvement:** Recommended solution
- **Expected benefit:** Expected performance improvement
- **Trade-offs:** Potential risks or costs

Assign unique sequential IDs where possible. Preserve existing IDs.

### 7.4 Duplicate Prevention

Before adding a finding:

- Search existing backlog entries.
- Check whether the same underlying problem is already recorded.
- Do not create duplicate entries.
- If an existing entry describes the same issue, update its evidence or supporting details instead.
- Keep separate entries when the problems have different root causes or require independent fixes.

### 7.5 What Should Be Added

Add:

- Confirmed performance problems.
- High-confidence inefficiencies with clear evidence.
- Potential improvements that have a clear technical justification.

Do not add:

- General observations without an actionable improvement.
- Speculative optimisations without supporting reasoning.
- Issues that have already been fixed.
- Duplicate recommendations.
- Purely cosmetic UI suggestions unrelated to rendering performance.

## 8. Implementation Rules

- Do not modify source code during the initial audit.
- Do not rewrite the rendering architecture without approval.
- Do not optimise based on assumptions.
- Preserve existing functionality.
- Separate measured problems from potential improvements.
- Do not implement recommendations automatically.

**Backlog permission:** Invoking `/check-render-performance` explicitly authorises creating or updating the root `backlog.md` to record audit findings. This permission applies only to that file.

It does not authorise modifications to source code, shaders, configuration, or other project files.

## 9. Shader Preservation

Never delete, clean out, or rewrite shader files simply because they appear unused or commented out.

This includes:

- Vertex shaders.
- Fragment shaders.
- GLSL helper functions.
- Commented-out shader code.
- Experimental implementations.
- Alternative shader implementations.

You may report potential shader inefficiencies or unused shader code, but preserve the original implementation.

## 10. Final Report

First produce a performance audit report with:

### Executive Summary

Briefly explain the overall rendering performance findings.

### Critical Issues

List the most important problems.

### Performance Findings

For each finding, include the root cause, evidence, and recommended solution.

### Potential Improvements

List improvements that need further profiling or verification.

### Backlog Updates

Report:

- New backlog items added.
- Existing items updated.
- Duplicate findings skipped.
- The relevant backlog IDs.

### Files Inspected

List the important files and modules inspected.

### Files Modified

List files modified.

The only permitted file modification during this workflow is `backlog.md`.

Wait for approval before implementing any code changes.
