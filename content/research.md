---
eyebrow: "Undergraduate Thesis · Pokhara University"
title: "CFD Investigation of Dynamic Response and Vortex Shedding in Cylindrical Chimneys"
summary: "A numerical study of flow past cylindrical chimney sections using OpenFOAM, looking at how alternating vortex shedding produces fluctuating aerodynamic forces and how those forces drive the structure's dynamic response."
status: "Completed · 2026"
tools:
  - OpenFOAM
topics:
  - Flow around cylindrical structures
  - Vortex shedding
  - Vortex-induced vibration
  - Fluid–structure interaction
  - Aerodynamic forces and structural response
  - Numerical simulation with OpenFOAM

# Put images in /public/research/ and reference them as "/research/file.png".
figures:
  - image: ""
    caption: "[Vorticity contours showing the vortex street]"
  - image: ""
    caption: "[Lift coefficient time history]"

# Put PDFs in /public and reference them as "/file.pdf". Empty url = "Coming soon".
documents:
  - label: "Thesis (PDF)"
    url: ""
  - label: "Presentation slides"
    url: ""
---

<!-- Each "## Heading" becomes a section of the research write-up (homepage + /research page). -->

## Background

Tall, slender cylindrical structures such as chimneys shed vortices alternately from either side when exposed to wind. This alternating pattern — the Kármán vortex street — produces periodic lift forces across the wind direction.

When the shedding frequency approaches a natural frequency of the structure, the oscillation can lock in and amplify, which is why vortex-induced vibration is an important consideration in the design of slender structures.

## Research objectives

[List the objectives of the study, e.g.
- Objective 1
- Objective 2
- Objective 3]

## Methodology

[Describe the overall approach: problem definition, assumptions, validation strategy and how structural response was evaluated.]

## Numerical modelling

[Governing equations, solver (e.g. pimpleFoam), turbulence model, discretisation schemes and how the structural motion was represented.]

## Simulation setup

[Domain size, mesh type and resolution, boundary conditions, Reynolds number range, time step and run duration. A mesh-independence summary is useful here.]

## Results and findings

[Add your actual results — e.g. Strouhal number, lift and drag coefficients, response amplitudes, and comparison with reference data.]

## Conclusions and future work

[Summarise the main conclusions and what you would study next.]
