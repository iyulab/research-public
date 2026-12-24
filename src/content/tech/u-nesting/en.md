---
id: u-nesting
lang: en
dek: "A Rust library that finds where to put parts of many shapes on a sheet, and boxes of many sizes in a container, without overlap. It does not ask which industry the job belongs to; it handles geometry and search."
license: MIT
docs:
  - label: README
    url: "https://github.com/iyulab/u-nesting#readme"
  - label: "Try it in the browser"
    url: "https://iyulab.github.io/u-nesting/"
  - label: "User guide"
    url: "https://github.com/iyulab/u-nesting/tree/main/docs/user-guide"
  - label: "API documentation"
    url: "https://docs.rs/u-nesting"
  - label: "Changelog"
    url: "https://github.com/iyulab/u-nesting/blob/main/CHANGELOG.md"
approved: 2026-12-20
---

Anyone who has cut cookies out of rolled dough knows the problem. Press the cutter down anywhere and half the dough is left over; turn it and pack the cuts tightly and the same dough gives a few more. With one shape the knack comes quickly. With nine shapes and fifty pieces to cut, it does not.

This technology does the job by computation. In the plane it places polygon parts on a sheet; in space it stacks boxes in a container. It returns where each piece goes and which way it faces.

## What it solves

A plant cutting parts out of sheet metal, a plant cutting patterns out of cloth and a warehouse loading a container are solving the same question: how to place the given shapes in a fixed space, without overlap, using as little of the space as possible. In the plane the task is called nesting; in space it is called bin packing.

The difficulty is the number of cases. As parts are added, the combinations of order and orientation grow too fast to try one by one. So two things are needed: geometry that decides exactly whether two shapes overlap, and a search that moves toward a better layout within the time allowed.

It is a computation engine that joins the two. In the plane it places polygons, with holes, inside a rectangular or polygonal boundary. In space it places boxes in a container under a mass limit, gravity and stability.

## What it does well

**More time never costs you.** A search leans on randomness, so a long run can end worse than a simple method. Its search strategies for the plane do not return a layout that places fewer parts, or uses more length, than the layout filled from the bottom left on the same input. What the quick method gives is always the floor.

**It checks layouts, and measures itself beside the front-runner.** A checker that judges a layout against its problem ships with the engine, and it judges a layout made elsewhere by the same rules. The README reports the twelve ESICUP irregular strip-packing instances, a public standard set of the field, solved on the same machine with the same time as [Sparrow](https://github.com/JeroenGar/sparrow), an open-source solver made for this one problem. A separate program judged every layout and found no violation. For the shortest strip Sparrow is ahead; this engine is for the cases around it, with holes, margins, several sheets and boxes in space handled by one engine.

**One engine for the plane and for space.** Placing polygons with holes inside a polygonal boundary, and loading boxes under a mass limit, gravity and stability, are solved with the same settings and a result of the same shape.

**The same engine from the browser to the server.** It is used from Rust, C, .NET, Python and JavaScript, and the demo page solves in the browser itself through WebAssembly.

## How it works

The figure below shows the flow when a search strategy is chosen. The part to look at is the "baseline layout" in the middle. What a search finds is compared with a quickly built layout, and a layout worse than that one is not returned.

```mermaid Figure 1. A request is checked first. A search strategy changes the order and orientation of the parts to find layouts and returns the best one found within the time limit. That layout is no worse than the baseline filled from the bottom left.
flowchart TD
  Q([Shapes, boundary, settings]) --> V[Check the request]
  V -- request not accepted --> E([Refusal: a reason code])
  V --> B[Baseline layout: fill from the bottom left]
  V --> S[Search: change order and orientation, place again]
  S -- repeat within the time limit --> S
  B --> C{No worse than the baseline}
  S --> C
  C --> R([Layout result])
```

A request carries three things: the shapes to place (a polygon, a quantity and the rotation angles allowed), the boundary that holds them, and the settings. Two distances are at the centre of the settings. Spacing is the minimum distance between any two placed parts; margin is the minimum distance from a part to the edges of the boundary.

Overlap is decided with the no-fit polygon. It is the outline traced by a reference point of one part as that part slides once around another while touching it. When the reference point is outside that outline, the two parts do not overlap. With it, a position that touches without overlapping can be computed directly.

There are seven heuristic and search strategies for the plane (strategies that solve exactly are a separate, optional feature). The first two place in one pass; the other five are searches that improve a layout by repetition.

| Strategy | What it does |
|:---|:---|
| BLF | Fills positions in turn, starting from the bottom left |
| NFP | Finds positions free of overlap with the no-fit polygon |
| GA | Changes the placing order by crossover and mutation |
| BRKGA | Writes the order as random keys and passes on the keys of good solutions |
| SA | Looks at neighbouring layouts while lowering a temperature |
| GDRR | Removes part of the layout and places it again |
| ALNS | Chooses, among several ways to remove and repair, the ones that work |

In space, one method follows the corner points where a box can go and another builds up layers, each in one pass; GA, BRKGA and SA search over order and orientation. Gravity and stability are switched on as properties of the container, and an orientation constraint, such as cargo that must stay upright, is set on each box.

The result holds the position and orientation of every placed piece, the number of boundaries used, and the names of the shapes that could not be placed.

## Three principles

<div class="principles">
<div><b>It does not ask which industry</b>The engine holds geometry and optimization only. Whether the job is sheet metal, textile or logistics is decided by the application that uses it, so the same engine serves different shop floors unchanged.</div>
<div><b>What it keeps is written down</b>For the seven strategies of the plane, what distance spacing and margin are, that no part is placed over a hole of the boundary, that the time limit covers the whole solve: these are stated as guarantees in the documentation. A search strategy does not return a layout that places fewer parts, or uses more length, than bottom-left fill on the same input.</div>
<div><b>An unknown request is not let through</b>Rust, C, .NET, Python and WebAssembly use the same engine, and outside Rust a request carries the same content in each. A key the engine does not read is not ignored; the request is refused, with a reason code that stays stable.</div>
</div>

## Where it fits

It fits the layout computation for cutting parts from sheet material, cutting cloth or leather, and loading cargo into containers. Once a flat layout exists, an optional feature works out the order in which to cut the parts. There is also a function that checks a layout against its problem, including one built elsewhere or edited by hand, so producing a layout and confirming that it keeps the conditions can be separate steps.

There are limits to know. Curves are not accepted as they are; flatten them to polylines with a tolerance before submitting. In space the shape handled is the box. How dense a layout comes out depends on the pieces, the sheet and the time given, so it is worth measuring on your own data. The searches use randomness, so fix the seed to get the same result again.

The search frameworks and the geometry are handled separately by sibling libraries, [u-metaheur](https://github.com/iyulab/u-metaheur) and [u-geometry](https://github.com/iyulab/u-geometry).

## Getting started

To try it without installing anything, open "Try it in the browser" in the documentation links. Pick a set of sample parts and switch strategies to see the layouts.

In a Rust project, add one line to `Cargo.toml`.

```
[dependencies]
u-nesting = "0.30"
```

This example places five rectangles, 100 wide and 50 high, on a 1000 × 500 sheet, with a spacing of 3, a margin of 10 and rotation in steps of 90 degrees.

```
use u_nesting::d2::{Boundary2D, Geometry2D, Nester2D};
use u_nesting::{Config, Solver, Strategy};

let geometries = vec![
    Geometry2D::new("G1")
        .with_polygon(vec![(0.0, 0.0), (100.0, 0.0), (100.0, 50.0), (0.0, 50.0)])
        .with_quantity(5)
        .with_rotations_deg(vec![0.0, 90.0, 180.0, 270.0]),
];

let boundary = Boundary2D::rectangle(1000.0, 500.0);

let config = Config::new()
    .with_strategy(Strategy::NfpGuided)
    .with_spacing(3.0)
    .with_margin(10.0);

let result = Nester2D::new(config).solve(&geometries, &boundary).unwrap();
assert_eq!(result.placements.len(), 5);
```

`result.placements` holds the position and orientation of each piece, and a shape that could not be placed is named in `result.unplaced`. Change the value given to `with_strategy` to switch strategies, and set the time a search may take with `with_time_limit`.

From other languages, use the `u-nesting` package for Python, `UNesting` for .NET and `@iyulab/u-nesting` for JavaScript. All three take a request with the same content (shapes, boundary, settings), and every key a request takes is listed in the repository's JSON schemas.
