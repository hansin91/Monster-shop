// Monster Shop — level configuration.
// Every level is data only: adding a level never touches game code.
//
// solution: list of groups. A group matches when the basket's total count of
// items whose id is in `ids` equals `count`. Items not in any group must be 0.
// stock: how many copies of the item appear on the shelf (must cover the
// largest possible solution, plus distractors).

const LEVELS = [
  {
    level: 1,
    order: "I want 3 apples!",
    items: [
      { id: "apple_red", label: "red apple", glyph: "🍎", price: 1, stock: 5 },
      { id: "apple_green", label: "green apple", glyph: "🍏", price: 1, stock: 5 },
      { id: "cake", label: "cake", glyph: "🎂", price: 2, stock: 5 },
    ],
    solution: [{ ids: ["apple_red", "apple_green"], count: 3 }],
  },
  {
    level: 2,
    order: "I want 3 red apples!",
    items: [
      { id: "apple_red", label: "red apple", glyph: "🍎", price: 1, stock: 5 },
      { id: "apple_green", label: "green apple", glyph: "🍏", price: 1, stock: 5 },
      { id: "cake", label: "cake", glyph: "🎂", price: 2, stock: 5 },
    ],
    solution: [{ ids: ["apple_red"], count: 3 }],
  },
  {
    level: 3,
    order: "I want 3 red apples and 2 cakes!",
    items: [
      { id: "apple_red", label: "red apple", glyph: "🍎", price: 1, stock: 5 },
      { id: "apple_green", label: "green apple", glyph: "🍏", price: 1, stock: 5 },
      { id: "cake_big", label: "big cake", glyph: "🎂", price: 2, stock: 5 },
      { id: "cake_small", label: "small cake", glyph: "🧁", price: 1, stock: 5 },
    ],
    solution: [
      { ids: ["apple_red"], count: 3 },
      { ids: ["cake_big"], count: 2 },
    ],
  },
  {
    level: 4,
    order: "I want 3 red apples and 1 cake. Here are 5 coins!",
    items: [
      { id: "apple_red", label: "red apple", glyph: "🍎", price: 1, stock: 5 },
      { id: "apple_green", label: "green apple", glyph: "🍏", price: 1, stock: 5 },
      { id: "cake_big", label: "big cake", glyph: "🎂", price: 2, stock: 5 },
    ],
    solution: [
      { ids: ["apple_red"], count: 3 },
      { ids: ["cake_big"], count: 1 },
    ],
    coinBudget: 5,
  },
  {
    level: 5,
    order: "I want 5 apples in all! Red or green, 5 apples!",
    items: [
      { id: "apple_red", label: "red apple", glyph: "🍎", price: 1, stock: 5 },
      { id: "apple_green", label: "green apple", glyph: "🍏", price: 1, stock: 5 },
      { id: "cake_big", label: "big cake", glyph: "🎂", price: 2, stock: 5 },
    ],
    solution: [{ ids: ["apple_red", "apple_green"], count: 5 }],
  },
];
