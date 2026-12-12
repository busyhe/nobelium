// High-frequency wheel events retarget the same two tweens for the lifetime
// of the wall. Keeping the timeout here also bounds a long burst to one timer.
export function createWheelPulse (gsap, state, wake, clock = globalThis) {
  const power = gsap.quickTo(state, 'power', { duration: 0.9, ease: 'power1.out' })
  const bend = gsap.quickTo(state, 'bend', { duration: 1, ease: 'power1.out' })
  let timer, previous = 0, samples = 0

  function settle () {
    timer = undefined
    power(0)
    bend(0)
    wake()
  }

  function reset () {
    clock.clearTimeout(timer)
    timer = undefined
    power.tween.pause()
    bend.tween.pause()
    state.power = state.bend = previous = samples = 0
  }

  return {
    push (amount) {
      const distance = Math.abs(amount) / 120
      // The difference of the first and last cumulative distances in the
      // original three-sample history is just the last two wheel deltas.
      if (samples === 3) {
        const strength = Math.min((distance + previous) / 3, 1)
        power(strength)
        bend(strength)
      } else samples++
      previous = distance
      clock.clearTimeout(timer)
      timer = clock.setTimeout(settle, 30)
    },
    reset,
    destroy () {
      reset()
      power.tween.kill()
      bend.tween.kill()
    }
  }
}
