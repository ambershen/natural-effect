# Natural Effects

A growing collection of skills for creating interactive natural materials and motion.

These skills capture material behavior, implementation patterns, sound mappings, and lessons from iteration. They guide a coding agent's decisions, and each material skill also bundles a small starter module to build from. They are not a full rendering library or a physically validated simulation package.

The collection grew out of [Natural Effects](https://naturaleffects.vercel.app/) (first titled States of Water): an exploration of familiar natural interactions as expressive surfaces. It now includes water, ice, condensation, sand, and snow.

| Water | Ice | Sand | Snow |
| --- | --- | --- | --- |
| ![Water ripples and wakes](docs/media/water.jpg) | ![Ice with irregular fractures](docs/media/ice.jpg) | ![A heart drawn in sand](docs/media/sand.jpg) | ![Letters pressed into snow](docs/media/snow.jpg) |

Stills from the Natural Effects app. The project began with a real fogged car window:

![A heart drawn on a fogged car window](docs/media/fog.jpg)

## Three connected layers

1. **Interaction:** turn sensed movement into stable contact signals.
2. **Materials:** define how each surface responds, sounds, and changes over time.
3. **Creative recipes:** combine these behaviors into drawing and storytelling tools.

## Skills

| Skill | Focus |
| --- | --- |
| [simulate-natural-water](skills/simulate-natural-water/SKILL.md) | Ripples, wakes, stirring, reflection, refraction, and chop and depth controls. Includes [starter code](skills/simulate-natural-water/assets/water-surface.js). |
| [simulate-natural-ice](skills/simulate-natural-ice/SKILL.md) | Faint friction writing, irregular growing fractures, restrained material sound, and frost and thickness controls. Includes [starter code](skills/simulate-natural-ice/assets/ice-surface.js). |
| [simulate-natural-fog](skills/simulate-natural-fog/SKILL.md) | Fogged glass, narrow writing, broad wiping, gradual recovery, and mist and glow controls. Includes [starter code](skills/simulate-natural-fog/assets/fog-surface.js). |
| [simulate-natural-sand](skills/simulate-natural-sand/SKILL.md) | Granular furrows, displaced rims, settling, movement-driven sound, and moisture and relief controls. Includes [starter code](skills/simulate-natural-sand/assets/sand-surface.js). |
| [simulate-natural-snow](skills/simulate-natural-snow/SKILL.md) | Dense powder texture, six-arm snowfall, dwell compression, settling, fresh coverage, and softness and snowfall controls. Includes [starter code](skills/simulate-natural-snow/assets/snow-surface.js). |
| [natural-motion-interaction](skills/natural-motion-interaction/SKILL.md) | Touch and camera input, contact lifecycles, gesture mapping, smoothing, and coordinate alignment. |
| [temporary-canvas](skills/temporary-canvas/SKILL.md) | A creative recipe connecting condensation, sand, and snow through temporary drawing. |

Material skills can be used independently. The motion skill provides shared input guidance while leaving each material free to respond differently.

## Use with Claude Code

Install all seven skills as a plugin (Claude Code 2.1.275 or later):

```text
/plugin install natural-effects --marketplace ambershen/natural-effect
```

On older versions, add the marketplace first, then install:

```text
/plugin marketplace add ambershen/natural-effect
/plugin install natural-effects@natural-effect
```

Plugin skills are namespaced, for example `/natural-effects:simulate-natural-water`. Claude also loads a skill on its own when your request matches its description.

To install individual skills instead, copy folders from `skills/` into `~/.claude/skills/` (all your projects) or `.claude/skills/` (one project).

## Use with Codex

Clone this repository and copy the desired folders from `skills/` into your Codex skills directory, normally `~/.codex/skills/` or `$CODEX_HOME/skills` when configured. Review existing folders before replacing a skill with the same name.

Once discovered by Codex, invoke a skill by name, for example:

```text
Use $simulate-natural-water to build a quiet water surface that responds to touch with directional wakes and decaying ripples.

Use $simulate-natural-fog with $natural-motion-interaction to create a fogged mirror: pinch to write, open palm to wipe, and release to stop.
```

## Structure

Each skill includes:

- `SKILL.md`: scope, material principles, workflow, and meaningful verification.
- `references/`: implementation notes, tuning examples, rejected approaches, and known limits.
- `assets/` (some skills): reusable files, such as starter modules, their demo pages, and snowflake SVGs.
- `agents/openai.yaml`: English discovery metadata and an example invocation.

All skill content is written in English. Numeric values describe particular studies rather than universal physical constants. Project-specific preferences are identified as such.

## Scope and source material

This repository contains skill instructions, reference notes, original snowflake SVG assets, and a starter module for each of the five materials. The full application code, tracking models, and audio assets are maintained separately in a private repository. Source maps identify project-relative paths; the skills remain usable when that implementation is unavailable.

Reference notes distinguish accepted behavior from experiments. Breath detection remains experimental, and source or build checks alone do not establish natural sound, reliable gesture recognition, or physical accuracy.

Future skills can extend the collection to other materials and phenomena as working experiments provide useful, reusable lessons.

## Continuing the studies

Use the [iteration workflow](docs/iteration-workflow.md) to capture references, compare gestures, and promote reviewed lessons into skills. Keep accepted prototypes and open experiments separate. These documents describe reusable decisions; only small, tested starter modules are bundled; the full application stays separate.

## License

[MIT](LICENSE). Reference photos and audio named in the study notes belong to their creators and are linked, not included.
