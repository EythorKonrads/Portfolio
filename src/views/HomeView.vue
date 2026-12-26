<script setup>
import { ref } from 'vue';
import Hero from '../components/Hero.vue';
import Ask from '../components/Ask.vue';
import Experience from '../components/Experience.vue';
import Education from '../components/Education.vue';
import Projects from '../components/Projects.vue';
import TagFilter from '../components/TagFilter.vue';
import SectionNav from '../components/SectionNav.vue';
import ThemeToggle from '../components/ThemeToggle.vue';
import HeroAurora from '../components/HeroAurora.vue';
import { useTheme } from '@/composables/useTheme';
import { useLargeLayout } from '@/composables/useLargeLayout';

const { theme } = useTheme();

const hero = ref(null);
const { isLarge, step, progress, hasSwitched } = useLargeLayout(
  // What the panel needs to show everything: the intro and the links row
  () =>
    [...(hero.value?.$el.children ?? [])].reduce(
      (height, child) => height + child.offsetHeight,
      0
    )
);
</script>

<template>
  <div
    class="home"
    :class="{
      'home--large': isLarge,
      'home--switched': hasSwitched,
    }"
    :style="progress"
    :data-layout="isLarge ? 'large' : 'side'"
    :data-step="step"
    data-cy="home"
  >
    <!-- Moved above the sections, not rendered twice, so it keeps its state -->
    <Teleport to=".home__hero-slot" :disabled="!isLarge" defer>
      <Hero ref="hero" class="home__hero" :large="isLarge" :moving="!!step" />
    </Teleport>
    <div class="home__wrapper" data-cy="homeWrapper">
      <!-- Real auroras only show against a dark sky -->
      <HeroAurora v-if="theme === 'dark'" class="home__aurora" />
      <header class="home__header" data-cy="homeHeader">
        <SectionNav />
        <div class="home__actions">
          <ThemeToggle />
          <TagFilter class="home__filter" />
        </div>
      </header>
      <div class="home__hero-slot"></div>
      <Ask class="home__ask" />
      <Experience class="home__experience" />
      <Education class="home__education" />
      <Projects class="home__projects" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.home {
  /* Its own stacking context, so the Aurora's z-index: -1 stays inside it */
  position: relative;
  isolation: isolate;
  background-color: var(--color-background);
  min-height: 100vh;
  height: 100%;
  width: 100%;
  max-height: 100vh;
  max-width: 100vw;
  display: flex;
  align-items: center;
  justify-content: space-between;
  overflow: hidden;
  /* What's left of the Hero between the two halves of a layout switch */
  --strip: 4px;

  .home__hero {
    z-index: 2;
  }
  /* The Hero's entrance is for page load; moving it would play it again */
  &.home--switched .home__hero :deep(.anim-fade-up) {
    animation: none;
  }
  .home__wrapper {
    /* Holds the Aurora, which scrolls away with the content */
    position: relative;
    /* Fill the space beside the hero regardless of content width */
    flex: 1 1 0;
    min-width: 0;
    /* Full height even when filtered short, so it can't be centred */
    align-self: stretch;
    max-height: 100vh;
    overflow: auto;
    padding: 0 2em 2em;
    box-sizing: border-box;
  }
  /* Sticks to the top of the content column, which is what scrolls here */
  .home__header {
    position: sticky;
    top: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    height: var(--header-height);
    padding: 0 2rem;
    margin-bottom: 1.5rem;
    box-sizing: border-box;
  }
  /* See-through so the Aurora shows, blurred so content scrolling under it
     doesn't. On a pseudo-element: a backdrop-filter on the header itself
     would break the filter popup's fixed backdrop. */
  .home__header::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background-color: var(--color-header-background);
    backdrop-filter: blur(12px);
  }
  .home__actions {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    gap: 0.5rem;
  }
  /* Keep a section's heading clear of the header when jumped to */
  .home__ask,
  .home__experience,
  .home__education,
  .home__projects {
    scroll-margin-top: var(--header-height);
  }
  .home__experience,
  .home__education {
    margin-top: 2em;
  }

  /* The Large layout (useLargeLayout.js): the Hero above the sections, all
     centered at the Reading width. --grow goes from 0 to 1 as a switch takes
     them from where they sat beside the Hero to the middle. */
  &.home--large {
    /* How far the content still is from the left edge of the old Hero */
    --side-gap: calc(var(--hero-width) * (1 - var(--grow)));
    /* Each side of a centered section, which pads its text by 2rem itself */
    --center-gap: max(0px, (100% - var(--reading-width) - 4rem) / 2);

    /* The bar stays full width; its contents line up with the text */
    .home__header {
      margin-left: var(--side-gap);
      padding: 0 calc(2rem + var(--center-gap) * var(--grow));
    }
    .home__aurora {
      left: var(--side-gap);
    }
    .home__hero-slot,
    .home__ask,
    .home__experience,
    .home__education,
    .home__projects {
      margin-left: calc(var(--side-gap) + var(--center-gap) * var(--grow));
      margin-right: calc(var(--center-gap) * var(--grow));
    }
    /* No gap above Ask until the Hero opens into it */
    .home__hero-slot {
      padding: 0 2rem;
      margin-bottom: calc(2em * var(--open));
    }
  }

  @media screen and (max-width: 900px) {
    .home__wrapper {
      padding: 0 0 2em;
    }
  }
  /* Small sideways phones too: below 740px the nav doesn't fit beside the hero */
  @media screen and (max-width: 600px),
    screen and (orientation: landscape) and (max-width: 739px) and (max-height: 500px) {
    align-items: center;
    /* Short filtered content stays under the hero */
    justify-content: flex-start;
    flex-direction: column;
    max-height: none;
    /* Room for the fixed header above the hero */
    padding-top: var(--header-height);
    box-sizing: border-box;

    .home__wrapper {
      flex: none;
      width: 100%;
      max-height: none;
      overflow: visible;
    }
    /* The page scrolls here, so pin the header above everything, hero too */
    .home__header {
      position: fixed;
      left: 0;
      right: 0;
      padding: 0 1rem;
      box-shadow: 0 1px 0 var(--color-accent-soft);
    }
    /* The header no longer spaces it from the hero, so match .home__education */
    .home__ask {
      margin-top: 2em;
    }
  }
  /* Room for the nav, theme toggle and filter on the smallest phones */
  @media screen and (max-width: 360px) {
    .home__header {
      gap: 0.75rem;
      padding: 0 0.75rem;
    }
    .home__actions {
      gap: 0.375rem;
    }
  }
}
</style>
