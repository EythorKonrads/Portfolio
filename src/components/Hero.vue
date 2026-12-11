<script setup>
import Icon from './Icon.vue';
import Social from './Social.vue';
import MiniEarth from './MiniEarth.vue';

defineProps({
  // Above the content, in the Large layout, rather than beside it
  large: Boolean,
  // Partway through switching between the two
  moving: Boolean,
});
</script>

<template>
  <div
    class="hero"
    :class="{ 'hero--large': large, 'hero--moving': moving }"
    data-cy="hero"
  >
    <div class="hero__wrapper">
      <div class="hero__card">
        <MiniEarth class="hero__photo anim-fade-up" style="--anim-delay: 0ms">
          <div class="hero__image" data-cy="heroImage"></div>
        </MiniEarth>
        <div class="hero__texts">
          <h1
            class="hero__hdln anim-fade-up"
            data-cy="heroName"
            style="--anim-delay: 80ms"
          >
            Eythor Konradsson
          </h1>
          <h2
            class="hero__secondary-hdln anim-fade-up"
            data-cy="heroRole"
            style="--anim-delay: 160ms"
          >
            Senior front-end developer
          </h2>
        </div>
      </div>
      <div class="hero__info">
        <p
          class="hero__text anim-fade-up"
          style="--anim-delay: 240ms"
          data-cy="heroText"
        >
          Experienced front-end developer and technical lead with 7+ years of
          experience working primarily with Vue.js and JavaScript, and
          additional experience in React. Strong focus on front-end
          architecture, performance, and building well-structured, scalable
          applications. <br />My experience also includes product ownership and
          technical leadership, including planning and prioritizing work,
          coordinating developers and designers, and delegating tasks to support
          effective team delivery.
        </p>
      </div>
    </div>
    <div
      class="hero__links anim-fade-up"
      style="--anim-delay: 320ms"
      data-cy="heroLinks"
    >
      <Social />
      <a
        href="mailto:hello@eythorkonrads.com"
        class="hero__mail"
        data-cy="heroMail"
      >
        Let's talk
        <Icon name="promotion" :icon="false" class="hero__mail-icon" />
      </a>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.hero {
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  flex-direction: column;
  height: 100vh;
  /* Scrolls when the screen is too short for it, as on a phone held sideways */
  overflow-y: auto;
  /* Sized by the viewport only, so filtering the content can't resize it */
  flex-shrink: 0;
  width: var(--hero-width);
  box-sizing: border-box;
  background-color: var(--color-background-overlay);
  padding: 1.5rem;

  .hero__wrapper {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    /* Fills the free height, but never shrinks over the links below it */
    flex: 1 0 auto;
  }
  .hero__card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-direction: column;
  }
  .hero__image {
    height: 100px;
    width: 100px;
    border-radius: 50%;
    background: url('../assets/profile_1.jpg') center no-repeat;
    background-size: cover;
    box-shadow: var(--color-box-shadow) 0px 3px 8px;
  }
  .hero__texts {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    box-sizing: border-box;
  }
  .hero__hdln {
    text-align: center;
    font-size: 2rem;
    color: var(--color-hdln);
  }
  .hero__info {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .hero__secondary-hdln {
    font-size: 1rem;
    color: var(--color-hdln);
  }
  .hero__text {
    font-size: 0.8rem;
    color: var(--color-text);
    text-align: center;
  }
  .hero__text span {
    font-size: 1rem;
    font-weight: 800;
  }
  .hero__links {
    display: flex;
    justify-content: space-between;
    width: 100%;
  }
  .hero__mail {
    display: flex;
    align-items: center;
    align-self: center;
    color: var(--color-link);
    font-size: 1rem;
    transition: 0.25s ease;
  }
  .hero__mail:hover {
    color: var(--color-link-hover);
  }
  .hero__mail-icon {
    flex-shrink: 0;
    width: 20px;
    height: 20px;
    /* 0.5em of the 20px icon wrapper this used to sit in */
    margin-left: 10px;
  }
  @media screen and (max-width: 600px),
    screen and (orientation: landscape) and (max-width: 739px) and (max-height: 500px) {
    height: auto;
    width: 100vw;

    .hero__links {
      justify-content: space-evenly;
      margin-top: 1.5rem;
    }
  }
}

/* Large layout: a panel above the sections, the photo beside the text */
.hero.hero--large {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
  padding: 0;
  border-radius: 12px;
  /* The same color as beside the content, but opaque: the Aurora showing
     through would cost the text its 4.5:1. --grow paints it from the left. */
  background:
    linear-gradient(var(--color-background-overlay) 0 0) left /
      calc(100% * var(--grow)) 100% no-repeat,
    linear-gradient(var(--color-background) 0 0) left / calc(100% * var(--grow))
      100% no-repeat;

  .hero__wrapper {
    display: grid;
    grid-template-columns: auto 1fr;
    column-gap: 0.5rem;
    padding: 1.5rem;
  }
  .hero__card {
    display: contents;
  }
  /* Its margin is the room for Mini Earth's orbit */
  :deep(.hero__photo) {
    grid-column: 1;
    grid-row: 1 / span 2;
    align-self: center;
    margin: 1.75rem;
  }
  .hero__texts {
    grid-column: 2;
    align-self: end;
    align-items: flex-start;
  }
  .hero__info {
    grid-column: 2;
    align-self: start;
    align-items: flex-start;
  }
  .hero__hdln,
  .hero__text {
    text-align: left;
  }
  .hero__text {
    margin-top: 0.5rem;
  }
  /* Not part of the panel: they stay where they are beside the content */
  .hero__links {
    position: fixed;
    left: 1.5rem;
    bottom: 1.5rem;
    z-index: 1;
    width: calc(var(--hero-width) - 3rem);
  }
}
/* On the narrowest large screens, "Let's talk" stops short of the content */
@media screen and (min-width: 1440px) {
  .hero .hero__links {
    max-width: calc(50vw - var(--reading-width) / 2 - 2.5rem);
  }
}

/* Switching layouts, beside the content: the panel lifts away until a strip
   is left, which then shrinks to the right. The background is resized rather
   than the Hero moved, so the links stay put. */
.hero.hero--moving:not(.hero--large) {
  background: linear-gradient(var(--color-background-overlay) 0 0) top right /
    calc(100% * (1 - var(--shrink)))
    calc(100% - (100% - var(--strip)) * var(--lift)) no-repeat;

  .hero__wrapper {
    transform: translateY(calc((var(--strip) - 100vh) * var(--lift)));
  }
}
/* Above the content: the strip sits just over Ask, then opens downward, the
   panel's contents sliding in with its lower edge */
.hero.hero--large.hero--moving {
  height: calc(
    var(--strip) + (var(--hero-height) - var(--strip)) * var(--open)
  );
  margin-top: calc(var(--strip) * (var(--open) - 1));
  overflow: hidden;
  /* The strip is square; the corners round as it opens */
  border-radius: calc(12px * var(--open));

  .hero__wrapper {
    transform: translateY(
      calc((var(--hero-height) - var(--strip)) * (var(--open) - 1))
    );
  }
}
</style>
