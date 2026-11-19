# Mining Model Visualisation & Analysis

An interactive 3D mining visualisation application designed to explore mining landscapes, blast models, material movement and spatial analysis through a multi-layer rendering system.

The application focuses on large-scale 3D data visualisation, efficient GPU resource management, streaming, instanced rendering and interactive model analysis.

## Core Features

### 1. Layer Management

The Layer Panel provides centralised control over the visibility of different visualisation layers.

Users can independently enable or disable each layer, allowing different datasets and visualisation components to be explored without interfering with one another.

### 2. Surface & Boundary Layers

Visualisation of the mining landscape through large-scale mesh rendering.

Key technical features:

- Large mesh streaming for handling extensive terrain and boundary geometry.
- Instanced rendering to reduce draw-call overhead when rendering repeated geometry.
- Independent layer visibility and rendering control.

### 3. MBM & Blast Model Layers

The core of the application, focusing on high-performance rendering and interactive analysis of mining block models.

**Rendering architecture:**

- GPU texture memory allocation and management for large model datasets.
- Streaming of model data to support large-scale visualisation.
- Instanced rendering to efficiently render large numbers of blocks.
- Custom shader optimisation for data-driven rendering and visualisation.
- Dynamic GPU data updates to support interactive model operations.

**Interactive features:**

- Multiple colour-coding schemes for visualising model attributes.
- Data-driven filtering to isolate blocks based on selected properties.
- Ore movement simulation to visualise material displacement over time.
- Displacement-based filtering to inspect specific movement ranges.
- Movement vectors and block outlines to provide additional spatial context.

### 4. Blast Hole Layer

More than a visual representation of blast hole locations, this layer provides an interactive way to investigate localised ore movement.

Key features:

- Visualisation of individual blast hole locations.
- Toggleable blast hole labels.
- Interactive blast hole picking.
- Spatial selection of blocks surrounding a selected blast hole.
- Localised ore movement simulation for closer inspection of material behaviour.

This allows users to move from viewing the overall blast model to examining material movement around individual blast holes.

### 5. Analysis Layer

An additional analysis environment designed for inspecting the MBM model from multiple perspectives.

Key features:

- Multiple viewport rendering, allowing different perspectives of the same model to be displayed simultaneously.
- Independent viewport rendering controls, including dirty-rendering control to avoid unnecessary redraws.
- Interactive plane controller for sectioning the MBM model.
- Inspection of different cross-sections to explore the internal structure of the model.

## Technical Focus

The project explores several important challenges in large-scale 3D visualisation:

- **GPU Resource Management:** Efficient texture memory allocation and management for large datasets.
- **Data Streaming:** Handling large mesh and model data without requiring the entire dataset to be processed and rendered at once.
- **Instanced Rendering:** Reducing rendering overhead when displaying large numbers of repeated objects.
- **Shader Optimisation:** Moving data-driven visualisation and rendering operations onto the GPU.
- **Interactive Simulation:** Visualising ore displacement and movement using model data.
- **Multi-Viewport Rendering:** Managing multiple independent views of a shared 3D model.
- **Rendering Performance:** Controlling GPU updates and unnecessary rendering through dirty-rendering mechanisms.

## Project Goal

The goal is to provide an interactive environment for exploring large-scale mining models, understanding ore movement and inspecting spatial relationships between blast holes and surrounding material.

Rather than treating the model as a static 3D visualisation, the application brings together rendering, streaming, simulation and analysis into a unified workflow.
