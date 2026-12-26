import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

const LARGE_QUERY = '(min-width: 1440px)';
// Where the page itself scrolls; matches the media query in HomeView.vue
const STACKED_QUERY =
  '(max-width: 600px), (orientation: landscape) and (max-width: 739px) and (max-height: 500px)';

// The switch to the Large layout, one step after another, in ms
const STEPS = [
  { name: 'lift', duration: 600 },
  { name: 'shrink', duration: 400 },
  { name: 'grow', duration: 700 },
  { name: 'open', duration: 700 },
];
const startOf = (index) =>
  STEPS.slice(0, index).reduce((sum, { duration }) => sum + duration, 0);
// The Hero moves in the DOM here, while neither strip is showing
const MOVE_AT = startOf(2);
const END = startOf(STEPS.length);
// Resizing can stall a frame; the animation waits rather than skip ahead
const MAX_FRAME_MS = 50;

const easeInOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2);

// Which layout the home page is in, and how far it is through switching.
// Crossing back mid-switch just runs the same timeline the other way.
export function useLargeLayout(measureHeroHeight) {
  const large = window.matchMedia(LARGE_QUERY);
  const stacked = window.matchMedia(STACKED_QUERY);
  const target = () => (large.matches ? END : 0);

  // 0 is the side layout, END the Large layout. Loading starts at either end.
  const time = ref(target());
  const heroHeight = ref(0);
  const hasSwitched = ref(false);
  let frame = null;
  let last = 0;

  function tick(now) {
    const elapsed = Math.min(MAX_FRAME_MS, Math.max(0, now - last));
    last = now;
    const to = target();
    time.value =
      to > time.value
        ? Math.min(to, time.value + elapsed)
        : Math.max(to, time.value - elapsed);
    heroHeight.value = measureHeroHeight();
    frame = time.value === to ? null : requestAnimationFrame(tick);
  }

  function onChange() {
    if (time.value === target() && frame === null) return;
    hasSwitched.value = true;
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reducedMotion || stacked.matches) {
      cancelAnimationFrame(frame);
      frame = null;
      time.value = target();
    } else if (frame === null) {
      heroHeight.value = measureHeroHeight();
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  onMounted(() => {
    large.addEventListener('change', onChange);
    stacked.addEventListener('change', onChange);
  });
  onBeforeUnmount(() => {
    large.removeEventListener('change', onChange);
    stacked.removeEventListener('change', onChange);
    cancelAnimationFrame(frame);
  });

  const isLarge = computed(() => time.value > MOVE_AT);
  // The step under way, or null when settled
  const step = computed(() => {
    if (time.value <= 0 || time.value >= END) return null;
    return STEPS.find((_, i) => time.value < startOf(i + 1)).name;
  });
  // How far through each step we are, for the styles: --lift, --shrink,
  // --grow and --open, each from 0 to 1
  const progress = computed(() => {
    const vars = { '--hero-height': `${heroHeight.value}px` };
    STEPS.forEach(({ name, duration }, i) => {
      const x = (time.value - startOf(i)) / duration;
      vars[`--${name}`] = easeInOut(Math.min(1, Math.max(0, x)));
    });
    return vars;
  });

  return { isLarge, step, progress, hasSwitched };
}
