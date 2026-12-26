# Page Wireframe

Visual map of the Standard Display (`src/pages/index.astro`) as it looks on screen. Text is shown as it appears. The layout is not to scale, and BaseLayout and the outer frame are omitted. `<Name>` labels show the component that renders each block. For the wide layout, see [WIDE_WIREFRAME.md](./WIDE_WIREFRAME.md).

```text
+-- <main> 1920 x 996 -------------------------------------------------------------------------------------------------------+
| +-- <section> MY CRM (1444 px) -----------------------------------------------+ +-- <todo index.astro> ---------------------+ |
| | <Header>                                                                    | | TODO LIST                              | |
| | =  MY CRM              DEVELOPER JOURNEY />                                 | |                                        | |
| |    Learn. Build. Grow.  |  Create beautiful user interfaces.                | | [cal] Today                       2  v | |
| |                                                                             | 3x3 dot grid                 | |   [v] 1. Introduction                  | |
| |                                                                             | |   [ ] 2. Fundamentals Part 1           | |
| | <MainCard>        data: lectures.ts                                         | |                                        | |
| | +-- <MainCard> -------------------------------------------------------------+ | | [cal] This Week                   4  v | |
| | | (T)  MAIN CARD                                                          | | |   [v] 1. Fundamentals Part 2           | |
| | | TAILWIND CSS FROM SCRATCH                                               | | |   [ ] 2. Development Environment       | |
| | | 11 LECTURES - ~12h 30m                                                  | | |   [v] 3. Mini Project                  | |
| | | Learn the core utility classes that power every Tailwind project.       | | |   [ ] 4. Clipboard Website             | |
| | |                                                                         | | |                                        | |
| | | *  1. Introduction    o  6. P1 - Clipboard Website                      | | | [cal] Later                       4  v | |
| | | *  2. Fundamentals P1 o  7. P2 - Loopstudios Website                    | | |   [v] 1. Loopstudios Website           | |
| | | *  3. Fundamentals P2 o  8. P3 - Shortly Website                        | | |   [ ] 2. Shortly Website               | |
| | | *  4. Dev Environment o  9. P4 - Testimonial Grid Project               | | |   [ ] 3. Testimonial Grid Website      | |
| | | o  5. Mini-Projects   o 10. P5 - Fylo Website + Color                   | | |   [ ] 4. Design of VMPlatforms         | |
| | |                             Picker                                      | | |                                        | |
| | |                       o 11. P5 - Bookmark Manager Website               | | |                                        | |
| | |                                                                         | | |                                        | |
| | | (ring)  4 / 11  LECTURES                                                | | |                                        | |
| | +-------------------------------------------------------------------------+ | |                                        | |
| |                                                                             | |                                        | |
| | <CardsRow>  data: projectCards.ts                                           | |                                        | |
| | +-----------------------+ +-----------------------+ +---------------------+ | |                                        | |
| | | (1) TAILWIND          | | (2) VISIT LIBRARY &   | | (3) DESIGN          | | |                                        | |
| | | WALLPAPER             | | POOL                  | | VMPLATFORMS         | | |                                        | |
| | | 9 COMMITS  ~10 hours  | | 9 VISITS              | | 20 commits          | | |                                        | |
| | | Start putting your    | | Easy peacy            | | Health should be    | | |                                        | |
| | | knowledge to practice | | highlighted: cyan     | | always your main    | | |                                        | |
| | | with these            | | text                  | | concern.            | | |                                        | |
| | | tailwindcss mini-     | |                       | |                     | | |                                        | |
| | | projects              | | ####.....             | | ..........          | | |                                        | |
| | |                       | |                       | |                     | | |                                        | |
| | | ##.......             | | counter: 4 / 9        | | counter: 0 / 10     | | |                                        | |
| | |                       | |                       | |                     | | |                                        | |
| | | counter: 2 / 9        | |                       | |                     | | |                                        | |
| | +-----------------------+ +-----------------------+ +---------------------+ | |                                        | |
| |                                                                             | |                                        | |
| | <CardsRow>  data: extraCards (projectCards.ts)                              | |                                        | |
| | +-----------------------+ +-----------------------+ +---------------------+ | |                                        | |
| | | (4) ENGLISH EVERY DAY | | (5) GOAL NOT SET      | | (6) GOAL NOT SET    | | |                                        | |
| | | 11 SECTIONS  ~10h     | | 5 TASKS  ~3 hours     | | COMING SOON         | | |                                        | |
| | | Don't miss a single   | | Track and organize    | | Not active yet -    | | |                                        | |
| | | day without           | | code tasks            | | Get comfortable     | | |                                        | |
| | | practicing english    | | efficiently           | | with the            | | |                                        | |
| | | pronunciation         | | inactive: gray        | | Composition API and | | |                                        | |
| | |                       | | accent, opacity 50%   | | reactivity          | | |                                        | |
| | | ####......            | |                       | | inactive: gray      | | |                                        | |
| | |                       | | ####......            | | accent, opacity 50% | | |                                        | |
| | | counter: 4 / 10       | |                       | |                     | | |                                        | |
| | |                       | | counter: 0 / 0        | | ......              | | |                                        | |
| | |                       | |                       | |                     | | |                                        | |
| | |                       | |                       | | counter: 0 / 0      | | |                                        | |
| | +-----------------------+ +-----------------------+ +---------------------+ | |                                        | |
| +-----------------------------------------------------------------------------+ +----------------------------------------+ |
|                                                                                                                            |
| +-- <FooterStats> full width, h-100 -------------------------------------------------------------------------------------+ |
| | SECTIONS  9 / 10     PROJECTS  5 / 6     LECTURES  84     LEARNING TIME  ~12h 30m          "One more step. Every day." | |
| +------------------------------------------------------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------------------------------------------------------+

                                                                                                +-- <DisplaySwitch> ---------+
                                                                                                | [ STANDARD DISPLAY ]       |
                                                                                                +----------------------------+
```

Legend: `#` filled square, `.` empty square, `*` active lecture, `o` upcoming lecture. Cards 5 and 6 are inactive: 50% opacity and a 0 / 0 counter. Card 5 uses the green accent and card 6 uses gray. The switch is fixed to the bottom-right of the screen. Each todo-list section header is a toggle: its arrow collapses or expands the rows below it.

## Component map

| Component | Used in | Data file | Renders |
|-----------|---------|-----------|---------|
| `display-switch/` (`DisplaySwitch`) | `index.astro`, `wide-display.astro` | none (props) | Fixed bottom-right link to the other page |
| `board-frame/` (`BoardFrame`) | `index.astro`, `wide-display.astro` | none | Outer frame around `<main>` (slot) |
| `Header` | `index.astro`, `wide-display.astro` | none | Editable title, subtitle, tagline, framework label, card menu |
| `MainCard` | `index.astro`, `wide-display.astro` | `lectures.ts` | Main card, lecture columns, progress ring |
| `project-card/CardsRow.astro` | `index.astro`, `wide-display.astro` | `projectCards.ts` | Two rows of project cards |
| `project-card/index.astro` | inside `CardsRow` | `projectCards.ts` | One project card (inactive when its tone is gray); parts in `Hexagon.astro`, `Squares.astro`, `Counter.astro`; colour popup is the reusable `color-palette/index.astro` |
| `index.astro` | `todoList.ts` | Panel root: pinned title, scrolling list of groups |
| `Group.astro` | inside `index.astro` | One group: header (title, "+", counter, arrow), its rows, new-task input |
| `Item.astro` | inside `Group.astro` | One todo row (drag handle, `[v]`/`[ ]` checkbox, label with hover pencil, trash icon) |
| `FooterStats` | `index.astro`, `wide-display.astro` | `footerStats.ts` | Four stats and the quote |

The wide layout is documented in [WIDE_WIREFRAME.md](./WIDE_WIREFRAME.md).
