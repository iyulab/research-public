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

Fifty parts of different shapes have to be cut from steel sheets 3 metres by 1.5. Laid out as they come, they take two sheets. Turn some of them, tuck small ones into the hollows of large ones, and they may fit on one and a half. Someone with long experience finds the places by eye. Even then, nobody can say whether it is the best layout there is.

Cutting patterns from cloth and stacking boxes in a container are the same problem: place many shapes in a given space without overlap, using as little of it as possible. We have built a library that finds the places by calculation and published it as [U-Nesting](https://github.com/iyulab/u-nesting). On a flat surface it handles polygons with holes, and in three dimensions, boxes. Whether it is steel or cloth, it does not ask.

## First, knowing whether two parts overlap

A person sees at once whether two parts overlap. A computer has to compare every edge with every other, and does so countless times while looking for a layout.

An old trick cuts this down. Hold one part still, press the other against it and slide it all the way round. Trace where one point of the moving part goes, and you get a shape. From now on, if that point is inside the shape the parts overlap, if it is outside they do not, and if it is on the line they are just touching. A complicated comparison of two polygons has become a question about the position of one point. The shape is called the no-fit polygon.

```figure Figure 1. The dashed line is the no-fit polygon. Drag the part round it, then move it to either side of the line.
nofit
```

Work it out beforehand, and the places where parts touch without overlapping can be read off directly. In a good layout the parts are up against each other, so it is enough to look for places along that line.

## The order decides the layout

Say you place the parts one at a time, each in the lowest place furthest to the left where it fits. With the rule fixed, the layout depends on the order and the direction in which they are placed. The trouble is the number of orders. Ten different parts can be placed in more than 3.6 million orders. For twenty, checking a billion a second would take 77 years.

So the program does not look at all of them but works its way towards good ones. It may combine two good orders into a new one, or take part of a layout out and place it again. U-Nesting has five methods of this kind, and two quick ones that place everything once and stop. Which method suits which shapes is hard to know in advance, so you can choose.

Version 0.31 adds a search that moves positions instead of changing the order. Shorten a finished layout a little and some parts overlap. Push the overlapping parts apart bit by bit, and once no overlap is left, shorten it again. It follows a [method published](https://arxiv.org/abs/2509.13329) by the researchers behind Sparrow, which appears below.

A search like this rolls dice, and with bad luck it can run for a long time and end up worse than the quick method. That is hard to accept for someone who has waited ten minutes. On flat surfaces, therefore, the quick result is worked out first, and if the search places fewer parts or uses more length than that, its result is not returned.

```mermaid Figure 2. A request is checked first. A search strategy changes the order, orientation and position of the parts to find layouts and returns the best one found within the time limit. That layout is no worse than the baseline filled from the bottom left.
flowchart TD
  Q([Shapes, boundary, settings]) --> V[Check the request]
  V -- request not accepted --> E([Refusal: a reason code])
  V --> B[Baseline layout: fill from the bottom left]
  V --> S[Search: change order, orientation, position]
  S -- repeat within the time limit --> S
  B --> C{No worse than the baseline}
  S --> C
  C --> R([Layout result])
```

## Who knows whether it is the best?

How good is the layout that comes back? This is hard to answer, because nobody knows what the best one is. What can be done is to compare it with the results of other methods on the same problem.

Researchers in this field share a set of standard problems. In those collected by ESICUP, irregular shapes are placed on a long strip of fixed width, and the shortest strip wins. We solved twelve of them on the same computer and in the same time as [Sparrow](https://github.com/JeroenGar/sparrow), a public program made for this one problem. This is the share of the strip filled with parts, averaged over the twelve.

| | 30 seconds | 120 seconds |
|:---|---:|---:|
| Sparrow 0.3.0 | 81.8% | 83.2% |
| U-Nesting, search that moves positions | 80.8% | 82.2% |
| U-Nesting, best of the searches that change the order | 76.0% | 76.8% |

Sparrow, built for exactly this, is ahead. The new search has narrowed the distance to one percentage point, though it works only on a single rectangular sheet without holes. The conditions of the measurement are in the [repository](https://github.com/iyulab/u-nesting#readme). If a short strip is all you need, Sparrow is the one to look at first. U-Nesting is meant for when several sheets, holes in the sheet, margins at the edge and boxes in three dimensions have to be handled by one engine.

Three dimensions have shared problems too: 50 to 200 boxes of different sizes go into equal bins, and the fewest bins win. We solved 240 of them and added up the average number of bins for each group of problems. Lower is better.

| | Bins in total | Time per problem |
|:---|---:|---:|
| Theoretical lower bound | 708.8 | |
| Published search method (GLS) | 730.2 | 1,000 s limit |
| U-Nesting, placing everything once | 757.8 | 0.007 s on average |
| Published exact method (MPV) | 769.9 | 1,000 s limit |

A layout that uses 3.8% more bins than the published search comes back in 0.007 seconds on average. The published values were measured on other computers, so this is not a race; it shows where the results stand. On these problems our longer searches used more bins, not fewer. They are built to fill one container as full as they can and give no thought to the boxes left for the next.

In a comparison you also have to check separately that the layouts obey the rules. A layout in which two parts overlap by a hundredth of a millimetre looks shorter and cannot be cut. That the program which made it says it is fine proves nothing, since it may repeat the same rounding error. We judged the layouts with a program written separately, and there were no violations. The library also includes a function that checks a layout against its problem, so layouts changed by hand or made by other programs can be held to the same standard.

On the shop floor the shortest layout is not always the good one, either. It may save sheet but add to the length of the cut, leave scraps in shapes that are hard to use again, or concentrate heat so that the metal warps. The order of cutting can be calculated as an option, but how to weigh all of this at once differs from factory to factory. The engine finds the places. What makes a layout good is decided by the program that uses it.

## Trying it

On the [demo page](https://iyulab.github.io/u-nesting/) you can change parts and methods without installing anything. The calculation runs in your browser.

In Rust, add one line.

```
[dependencies]
u-nesting = "0.31"
```

This example places five 100×50 rectangles on a 1000×500 sheet, 3 apart and 10 from the edge.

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

The package is `u-nesting` in Python, `UNesting` in .NET and `@iyulab/u-nesting` in JavaScript. Curves are not accepted and have to be turned into short straight lines first. To get the same result again, set the random seed. It has not reached 1.0.
