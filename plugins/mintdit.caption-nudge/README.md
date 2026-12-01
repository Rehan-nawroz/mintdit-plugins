# Caption Nudge

Caption Nudge slides a group of text clips along the timeline by the same amount. Use it when
captions arrive slightly early or late, or when a set of titles needs to move with a new
picture cut. Because every selected clip moves by the same number of seconds, their spacing
and relative timing stay intact. On caption tracks, empty timing blocks move too, so the
whole caption group keeps its shape.

It does not change the words, style, duration or track of any clip.

## Use it

1. Open a film with captions or text layers.
2. Run **Nudge text timing**.
3. Enter a positive number to move later, or a negative number to move earlier.
4. Choose **Captions only** or **All text layers**.
5. Optionally enter a track name or track id to limit the move.

The action refuses to move a selection before zero seconds and explains the earliest start in
the error. Locked tracks are skipped and listed in the result.

## Result

The result reports the shift, how many clips moved, the first and last time before and after,
the affected track ids and any skipped layers. Moving by zero is a no-op.

## Access

Caption Nudge asks for **project.read** and **project.write**. It reads clip timing and moves
clips. It does not use the network, read files or send messages.

## License

MIT
