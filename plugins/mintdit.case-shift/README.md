# Case Shift

Case Shift rewrites the words in text layers without touching their font, size, colour,
outline, placement, animation or timing. It is useful after importing captions that arrive in
mixed capitals, or before adding a set of titles that should share one style.

## Modes

- **Title case** capitalises the first letter of important words and lowers the rest. Short
  joining words stay lowercase unless they are first or last. It also handles each line of a
  multi-line block and preserves line breaks.
- **Sentence case** lowers the block and capitalises the first letter after the start, a full
  stop, a question mark, an exclamation mark or a new line.
- **Upper case** writes every letter as a capital.
- **Lower case** writes every letter as a small letter.

Title case normalises acronyms. A word written as `NASA` becomes `Nasa`; use upper case when
the whole layer should stay in capitals.

## Scope

Choose **All text layers** or **Captions only**. Captions only targets tracks whose kind is
`caption`. Locked tracks are skipped and listed in the result.

## Use it

1. Open a film with text layers.
2. Run **Shift text case**.
3. Pick a case and a scope.
4. The result reports how many layers changed and shows up to ten before-and-after samples.

Only text that actually changes is written. Running the same case twice is a no-op.

## Access

Case Shift asks for **project.read** and **project.write**. It reads the project, rewrites text
values and returns a short result. It does not use the network, read files or send messages.

## License

MIT
