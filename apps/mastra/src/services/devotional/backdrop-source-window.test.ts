import { describe, expect, it } from "vitest"

import { backdropSourceWindow } from "./devotional-render"

describe("backdropSourceWindow", () => {
  it("unscoped chapter run draws from the whole usable film", () => {
    expect(backdropSourceWindow({ scoped: false, usableDur: 300 })).toEqual({
      bgStart: 0,
      bgWindowLen: 300,
    })
  })
  it("--bg-from alone only moves a scoped window earlier", () => {
    expect(
      backdropSourceWindow({
        scoped: true,
        clipStartSec: 100,
        clipLengthSec: 40,
        usableDur: 300,
        fromSec: 150,
      }),
    ).toEqual({ bgStart: 100, bgWindowLen: 40 })
    expect(
      backdropSourceWindow({
        scoped: true,
        clipStartSec: 100,
        clipLengthSec: 40,
        usableDur: 300,
        fromSec: 90,
      }),
    ).toEqual({ bgStart: 90, bgWindowLen: 50 })
  })
  it("--bg-from with --bg-to sets the range exactly, even on an unscoped run", () => {
    // The Shepherds (ch. 2): backdrop only from the stable and shepherds, never the Annunciation at 0 s.
    expect(
      backdropSourceWindow({
        scoped: false,
        usableDur: 300,
        fromSec: 152,
        toSec: 214,
      }),
    ).toEqual({
      bgStart: 152,
      bgWindowLen: 62,
    })
  })
  it("clamps --bg-to to the usable film", () => {
    expect(
      backdropSourceWindow({
        scoped: false,
        usableDur: 200,
        fromSec: 152,
        toSec: 214,
      }),
    ).toEqual({
      bgStart: 152,
      bgWindowLen: 48,
    })
  })
})
