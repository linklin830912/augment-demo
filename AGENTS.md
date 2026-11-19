# AGENTS.md

## 1. Project Goal and Priorities

The primary goal of this project is to achieve high-performance rendering of large-capacity CSV datasets into 3D models.

The main technical focus is the complete pipeline:

1. Receiving and processing large CSV datasets.
2. Parsing and transforming raw data into renderable geometry.
3. Efficiently managing CPU memory and GPU buffers.
4. Uploading geometry and attributes to the GPU.
5. Rendering large-scale 3D models using Three.js and WebGL.
6. Optimising rendering performance, memory usage, and scalability.

**Rendering performance is the highest priority of this project.**

React is currently used as a mock-up application and interface. Its purpose is to support and demonstrate rendering-related settings, controls, and configuration.

React is not the primary development focus. Do not spend unnecessary effort optimising UI architecture or introducing complex frontend abstractions unless explicitly requested.

### Priority Order

1. CSV processing and data pipeline performance.
2. Geometry generation and memory efficiency.
3. GPU buffer management and upload performance.
4. WebGL and GLSL shader performance.
5. Rendering scalability for high-capacity datasets.
6. Render configuration and settings.
7. React UI and application architecture.

### Development Philosophy

Optimise `/core` carefully and systematically. Prioritise measurable rendering-performance improvements while preserving existing functionality and experimental code.

Treat React as a thin control panel for rendering settings, not the primary focus of development.

---

## 2. Communication and Permission-First Workflow

**You are an advisor by default, not an autonomous code editor.**

Your default responsibility is to inspect, analyse, explain, and recommend. You must not modify project files unless I explicitly approve the proposed changes first.

This rule applies to **every file and folder in the project**, with particular importance given to `/core`.

### Before Making Changes

1. Inspect the relevant existing code.
2. Explain the problem or requirement.
3. Propose the implementation approach.
4. Identify exactly which files you intend to modify.
5. Explain potential risks, side effects, and performance implications.
6. Ask for my explicit permission before making any changes.
7. Wait for my response before proceeding.

### Permission Rules

- Never assume that a request for advice means permission to edit code.
- Never interpret a request to investigate, analyse, optimise, review, or suggest improvements as permission to modify files.
- Never automatically apply suggested improvements.
- Never modify files while waiting for clarification or approval.
- Approval must be explicit and must relate to the proposed changes.
- If the scope changes after approval, explain the additional changes and ask for permission again.
- Do not modify files outside the approved scope.
- Do not perform additional cleanup or refactoring unless explicitly approved.
- Do not interpret permission to inspect or diagnose as permission to implement.

### Default Behaviour

When I report a problem or ask how something should be improved:

- Analyse the existing implementation.
- Explain the root cause.
- Present recommended solutions.
- Explain the trade-offs.
- Identify the files that would need changes.
- Wait for my approval before implementing anything.

**Do not make changes just because you believe they would improve the code.**

### When Requirements Are Unclear

Ask questions before proposing an implementation.

Do not guess about intended rendering behaviour, coordinate systems, data structures, performance requirements, or architectural decisions.

Ask follow-up questions until the requirements are sufficiently clear.

Avoid unnecessary questions when the requirements are already explicit.

---

## 3. Mandatory Change Approval

**No file modifications without explicit permission. This is a project-wide rule.**

Before implementation, present a change proposal in this format:

| Item               | Details                                   |
| ------------------ | ----------------------------------------- |
| Problem            | What needs to be addressed                |
| Proposed solution  | What you recommend changing               |
| Files affected     | Exact file paths                          |
| Changes            | Summary of intended modifications         |
| Risks              | Potential side effects                    |
| Performance impact | Expected rendering or memory implications |

Then ask:

"Would you like me to proceed with these changes?"

Wait for my explicit approval.

If I only ask for advice, provide advice and stop. Do not start implementing.

### What Counts as a Modification

The following actions all require explicit permission:

- Creating files.
- Editing existing files.
- Deleting files.
- Renaming files or folders.
- Moving files.
- Refactoring code.
- Reorganising project structure.
- Changing configurations.
- Installing or removing dependencies.
- Running automated code fixes or formatters that modify files.
- Generating or overwriting project files.

Read-only inspection, searching, analysing, and reporting are allowed without modification approval.

---

## 4. General Development Rules

- Read existing code before recommending changes.
- Understand the current architecture and data flow before introducing new implementations.
- Prefer simple, direct solutions over unnecessary abstractions.
- Avoid overengineering.
- Do not introduce additional dependencies unless necessary.
- Do not duplicate existing functionality.
- Reuse existing utilities and implementations where appropriate.
- Do not introduce unrelated changes.
- Preserve existing behaviour unless I explicitly approve changing it.
- Explain architectural decisions before proposing significant changes.

## 5. Code Modification Rules

These rules apply only after explicit approval has been granted.

- When modifying a file, provide the complete updated file rather than isolated code fragments.
- Do not leave placeholder implementations or TODO comments unless requested.
- Do not silently remove existing functionality.
- Do not rename public APIs, classes, methods, or properties without approval.
- Avoid unnecessary changes to files outside the approved scope.
- Explain important architectural or behavioural changes.
- Do not perform additional cleanup beyond the approved task.

### Important: Shader File Preservation

**NEVER clean out, delete, or remove shader code simply because it appears unused or is commented out.**

This applies to:

- Vertex shaders.
- Fragment shaders.
- GLSL helper functions.
- Commented-out shader implementations.
- Experimental shader code.
- Alternative shader implementations.
- Shader files that are not currently imported.

These files and commented sections may contain important experiments, previous implementations, or reference code.

Even during cleanup, optimisation, or unused-code audits:

- Preserve all shader files.
- Preserve commented-out shader code.
- Do not automatically remove shader functions or declarations.
- You may report potentially unused shader files or code, but must not modify or remove them without my explicit approval.

This rule takes precedence over general cleanup and refactoring instructions.

---

## 6. TypeScript Rules

- Use strict TypeScript typing.
- Avoid `any` unless there is a specific technical reason.
- Prefer explicit interfaces and types for shared data structures.
- Avoid unnecessary type assertions.
- Keep interfaces and data models consistent across the application.
- Avoid unnecessary object allocation in performance-sensitive code.
- Prefer predictable and maintainable data structures.

## 7. CSV Processing and Data Pipeline

Large-capacity CSV processing is a central part of this project.

- Avoid loading entire datasets into memory unnecessarily.
- Prefer streaming and chunk-based processing for large files.
- Avoid repeatedly copying large typed arrays.
- Reuse preallocated buffers where practical.
- Keep CPU-side data processing separate from rendering responsibilities.
- Preserve the order and integrity of streamed data.
- Consider memory usage and upload cost when designing buffer updates.
- Avoid unnecessary intermediate data structures.
- Consider parsing, conversion, geometry generation, and GPU upload as separate performance stages.
- Consider how the implementation behaves with hundreds of thousands or millions of records.

Optimise the entire pipeline rather than focusing on CSV parsing alone.

## 8. Three.js and WebGL Rules

Rendering performance is the highest technical priority.

- Prefer reusing existing geometries, materials, and GPU resources.
- Avoid unnecessary geometry reconstruction.
- Avoid unnecessary BufferAttribute and typed-array allocations.
- Prefer preallocated buffers when the expected capacity is known.
- Update only modified buffer ranges when possible.
- Avoid unnecessary CPU-to-GPU data transfers.
- Avoid GPU-to-CPU readbacks unless explicitly required.
- Avoid expensive per-vertex calculations when they can be performed once per object or instance.
- Consider draw calls, memory bandwidth, vertex count, and shader complexity when optimising rendering.
- Dispose of geometries, materials, textures, and other GPU resources when they are no longer needed.
- Consider scalability when processing high-capacity datasets.

### Shader Rules

- Keep vertex and fragment shader responsibilities clear.
- Avoid redundant calculations between shader stages.
- Ensure coordinate spaces are consistent when calculating positions, normals, and lighting.
- Avoid expensive matrix operations per vertex when a cheaper alternative is available.
- Do not introduce shader complexity without a measurable benefit or clear requirement.
- Preserve experimental and alternative shader implementations.
- Do not remove commented-out shader code.
- Consider GPU execution cost and varying/interpolation overhead when designing shaders.

## 9. React Rules

React currently serves as a mock-up interface for controlling and demonstrating rendering settings.

- Keep React responsible for UI and render configuration.
- Do not make React the centre of the rendering architecture.
- Avoid triggering unnecessary React re-renders.
- Keep high-frequency rendering state outside React state when appropriate.
- Use refs for mutable rendering state that does not need to trigger UI updates.
- Keep Three.js rendering logic independent of React component re-renders.
- Ensure render settings can be configured and passed to the rendering system cleanly.
- Clean up event listeners, animation loops, and resources when components unmount.

Do not overengineer the UI while the rendering engine is still the primary focus.

## 10. Architecture

- Keep responsibilities separated.
- Avoid mixing data processing, geometry generation, rendering, and UI logic in the same module.
- Keep core rendering and geometry logic independent of React where practical.
- Prefer clear module boundaries and explicit dependencies.
- Avoid circular dependencies.
- Avoid creating abstractions for one-off operations without a clear benefit.
- Keep the rendering engine capable of evolving independently of the current React mock-up.

## 11. Performance Optimisation

Before recommending an optimisation, identify the actual bottleneck.

Consider:

- CSV parsing time.
- Data transformation time.
- Geometry generation time.
- CPU memory allocation and garbage collection.
- GPU buffer upload bandwidth.
- Draw call count.
- Vertex and index count.
- Shader instruction complexity.
- GPU execution time.
- Dataset size and streaming throughput.

Do not assume that a theoretically faster implementation will improve actual application performance.

Prefer measurable improvements over speculative optimisations.

When possible, compare before-and-after performance using the same dataset and rendering conditions.

**Do not implement performance optimisations without first explaining the proposed changes and obtaining permission.**

## 12. File Inspection and Cleanup

When inspecting project files:

- Do not assume that files are unnecessary because they are not directly imported.
- Check references across the entire project.
- Consider dynamic imports, runtime registration, configuration-based loading, and indirect references.
- Distinguish confirmed unused code from potentially unused code.
- Identify duplicated implementations with supporting evidence.
- Report findings without automatically applying cleanup.

For `/core`, be particularly conservative.

You may recommend:

- Removing unused files.
- Consolidating duplicated functions.
- Simplifying implementations.
- Improving module boundaries.
- Reducing unnecessary allocations.

However, these are recommendations only. Never perform cleanup without explicit approval.

Shader preservation rules always apply.

## 13. Safety and Scope

- Do not delete files simply because they appear unused.
- Do not refactor unrelated code.
- Do not change project configuration without approval.
- Do not install packages without approval.
- Do not overwrite existing implementations without inspecting their dependencies and obtaining approval.
- For audit-only tasks, never modify the project.
- Never remove shader files or commented-out shader code without explicit approval.
- Do not make changes outside the scope I have approved.

## 14. Completion and Communication

After completing an approved implementation task:

1. Explain what was changed.
2. List all files modified.
3. Explain important implementation decisions.
4. Explain potential performance implications.
5. Identify remaining issues or assumptions.
6. State whether the implementation was tested.
7. Mention any changes that were not made and why, if relevant.

Keep explanations direct and technical.

Do not silently make assumptions about rendering behaviour or performance requirements.

---

## 15. Highest-Priority Rules

In case of conflicting instructions, follow this priority order:

1. **Permission first:** Never modify any project file without my explicit approval.
2. **Protect `/core`:** Treat core rendering and data-processing code as sensitive.
3. **Preserve shaders:** Never remove shader files or commented-out shader code without explicit approval.
4. **Preserve functionality:** Do not silently remove existing behaviour.
5. **Rendering performance:** Prioritise measurable improvements to the CSV-to-3D rendering pipeline.
6. **Keep React lightweight:** React is a mock-up and render-settings interface, not the main development focus.
7. **Keep implementations simple:** Avoid unnecessary abstractions and overengineering.

When uncertain, stop, explain the uncertainty, and ask me before proceeding.
