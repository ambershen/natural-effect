# Contributing

Fixes, new looks and new materials are all welcome. For anything larger than a fix, open an issue first with a photo or clip of the real thing.

## Fix something

Say what you did, what happened, and which browser and device you used. Reports from Safari and from physical phones are especially useful, because the starters have not been checked there.

## Add a look

A look is a named point on a material's two sliders.

1. Add it to the `LOOKS` object in the skill's `assets/` module.
2. Add it to the table in the skill's `SKILL.md`, with words that should lead an agent to choose it.
3. Add it to [gallery/materials.js](gallery/materials.js), with the request that describes it.

## Add a material

Use an existing skill, such as [sand](skills/simulate-natural-sand/SKILL.md), as the model. A material needs:

- **A real reference:** a photo or recording, and the place that inspired it.
- **`SKILL.md`** in the order given in the [iteration workflow](docs/iteration-workflow.md#writing-or-restructuring-a-skill).
- **`references/`:** what you tried, what you rejected, and what is untested.
- **`assets/`:** one starter module with no dependencies, and a `demo.html`. Follow the existing interface: `begin`, `move`, `end`, `set`, `reset`, `destroy`, and `attachPointer`.
- **Two sliders** from 0 to 1 that each change one thing people can see, with two or more looks.
- **An entry in the gallery**, in [gallery/materials.js](gallery/materials.js).

Before opening a pull request, check a tap, a slow stroke, a fast stroke, a long hold, two fingers, and resizing the window.

## Please leave out

Audio files, tracking models, and photos you do not own. Link to the source and its license instead.

## Run the gallery

```text
npx serve
```

Open `/gallery/` at the address it prints. By contributing, you agree that your work is shared under the [MIT license](LICENSE).
