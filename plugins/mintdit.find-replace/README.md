# Find & Replace

Find & Replace works on the words in text clips. It searches literally: punctuation, brackets
and other symbols have no special meaning. **Preview replacements** counts the matches and
shows what would change; **Replace in text** writes the change.

It never changes font, size, colour, outline, placement, animation or timing.

## Use it

1. Open a film with text layers.
2. Run **Preview replacements** with a phrase and an optional replacement.
3. Check the count and samples.
4. Run **Replace in text** with the same values.

Leaving **Replace with** blank removes the match. Every literal match on every text layer is
replaced, not only the first one.

## Options

- **Match case** treats "Take" and "take" as different. It is off by default.
- **Whole words only** stops "art" from matching inside "start". It is off by default.

Locked tracks are skipped and listed in the result. If a replacement would push a text layer
past 1,500 characters, that layer is skipped and reported instead of failing the whole run.

## Result

The preview returns the match count, the number of affected layers, up to twenty samples and
any skipped layers. The write action returns the same totals plus the new project revision.

## Access

Find & Replace asks for **project.read** and **project.write**. It only reads text values and
writes text values. It does not use the network, read files or send messages.

## License

MIT
