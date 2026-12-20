# Natural Effects

Skills that teach a coding agent to build water, ice, fog, sand and snow you can touch.

![A finger moving through water, sand, fogged glass, ice and snow](docs/media/natural-effects.webp)

**[Try them live](https://naturaleffects.vercel.app/)**: touch each material, adjust it, and copy the request that makes it.

## Install

Run the skills CLI, then select your skills and coding agents.

```sh
npx skills add ambershen/natural-effect
```

**Claude Code** 2.1.275 or later: run

```text
/plugin install natural-effects --marketplace ambershen/natural-effect
```

**Codex:** send this as a message. The skills are ready on your next one.

```text
Use $skill-installer to install these skills from https://github.com/ambershen/natural-effect: skills/simulate-natural-water, skills/simulate-natural-ice, skills/simulate-natural-fog, skills/simulate-natural-sand, skills/simulate-natural-snow, skills/natural-motion-interaction and skills/temporary-canvas
```

<details>
<summary>Older Claude Code, or single skills</summary>

**Older Claude Code:** add the marketplace first, then install.

```text
/plugin marketplace add ambershen/natural-effect
/plugin install natural-effects@natural-effect
```

**Single skills:** copy folders from `skills/` into `~/.claude/skills/` for all your Claude Code projects, `.claude/skills/` for one, or `~/.codex/skills/` for Codex.

</details>

## Ask for this, get this

Describe what you want in your own words. The agent picks the skill, starts from its tested code, and adapts it to your project.

| Ask | Starting point |
| --- | --- |
| "Make a clear swimming pool seen from above, with ripples when I touch it." | [![Ripples bending pool tiles](docs/media/water-starter.jpg)](https://naturaleffects.vercel.app/#water/pool) |
| "Make a white crust of rime over thin ice that breaks easily." | [![Cracks spreading through frosted ice](docs/media/ice-starter.jpg)](https://naturaleffects.vercel.app/#ice/rime) |
| "Make a fogged window at night that I can write on, with city lights behind it." | [![A heart drawn on fogged glass over city lights](docs/media/fog-starter.jpg)](https://naturaleffects.vercel.app/#fog/cityGlow) |
| "Make desert dunes in low sun that I can draw in." | [![A spiral drawn in sand](docs/media/sand-starter.jpg)](https://naturaleffects.vercel.app/#sand/desert) |
| "Make untouched powder snow that keeps every mark I press into it." | [![A heart pressed into snow](docs/media/snow-starter.jpg)](https://naturaleffects.vercel.app/#snow/freshPowder) |

The pictures show the starter code as it comes. What your agent builds on it will differ.

## The skills

Each material has two sliders, from 0 to 1, and named looks that set them.

| Skill | Sliders | Looks |
| --- | --- | --- |
| [simulate-natural-water](skills/simulate-natural-water/SKILL.md) | `chop`, `depth` | pool, pond, lake |
| [simulate-natural-ice](skills/simulate-natural-ice/SKILL.md) | `frost`, `thickness` | frozen pond, black ice, rime |
| [simulate-natural-fog](skills/simulate-natural-fog/SKILL.md) | `mist`, `glow` | daylight, city glow, heavy mist |
| [simulate-natural-sand](skills/simulate-natural-sand/SKILL.md) | `moisture`, `relief` | desert, wet beach, zen garden |
| [simulate-natural-snow](skills/simulate-natural-snow/SKILL.md) | `softness`, `snowfall` | fresh powder, snowy day, blizzard, packed |

Two more skills work across materials:

| Skill | What it adds | Ask |
| --- | --- | --- |
| [natural-motion-interaction](skills/natural-motion-interaction/SKILL.md) | Steady input from touch, a mouse, or hands seen by a camera | "Let me write on the fogged window by pinching in front of my camera." |
| [temporary-canvas](skills/temporary-canvas/SKILL.md) | Drawing and storytelling on surfaces that slowly forget | "Make a message in the snow that disappears as more snow falls." |

## What comes with each material

- **Starter code:** one JavaScript file with no dependencies, for mouse, touch and pen.
- **A demo page** to run and take apart. Run `npx serve` in this repository, then open `/gallery/` for all five.
- **Guidance** on how the material looks, moves, sounds and recovers, and what was tried and rejected.

**Good to know:** these are visual studies, not physics simulations. The starters have been checked in desktop Chrome, including emulated touch, but not yet in Safari, on physical phones, or with a live camera. Recordings are not included; each skill links to free ones.

## Where this comes from

The skills grew out of [Natural Effects](https://naturaleffects.vercel.app/), an interactive artwork that began with a fogged car window. Each material is inspired by a place: water by Lake Tahoe, ice by Chicago, fog by Salt Lake City, sand by New Mexico, and snow by New York.

![The fogged car window that started the project](docs/media/fog.jpg)

The artwork is fuller than the starters here, and its source is kept in a separate private project.

## Contribute

New materials, looks and fixes are welcome, from rain on a window to frost on a leaf. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). Photos and recordings named in the study notes belong to their creators and are linked, not included.
