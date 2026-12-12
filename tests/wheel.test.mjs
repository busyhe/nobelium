import test from 'node:test'
import assert from 'node:assert/strict'
import { gsap } from 'gsap'
import { createWheelPulse } from '../lib/gallery/wheel.js'

for (const count of [100, 1000, 10000]) {
  test(`wheel pulse reuses two tweens and one timer across ${count} events`, () => {
    const state = { power: 0, bend: 0 }
    const timers = new Map()
    let nextId = 0, wakes = 0, pulse
    const clock = {
      setTimeout (callback, delay) {
        assert.equal(delay, 30)
        timers.set(++nextId, callback)
        return nextId
      },
      clearTimeout (id) { timers.delete(id) }
    }
    const context = gsap.context(() => {
      pulse = createWheelPulse(gsap, state, () => wakes++, clock)
    })
    try {
      const initial = context.getTweens()
      assert.equal(initial.length, 2)
      context.add(() => {
        for (let i = 0; i < count; i++) pulse.push(90)
      })
      assert.deepEqual(context.getTweens(), initial)
      assert.equal(timers.size, 1)
      initial.forEach(tween => tween.progress(1))
      assert.equal(state.power, 0.5)
      assert.equal(state.bend, 0.5)
      timers.get(nextId)()
      timers.clear()
      initial.forEach(tween => tween.progress(1))
      assert.equal(state.power, 0)
      assert.equal(state.bend, 0)
      assert.equal(wakes, 1)
      pulse.push(120)
      pulse.destroy()
      assert.equal(timers.size, 0)
      assert.equal(gsap.getTweensOf(state).length, 0)
    } finally {
      context.revert()
      gsap.ticker.sleep()
    }
  })
}
