// From 1440px wide the Hero moves above the sections, all centered at the
// Reading width. Crossing that width animates between the two layouts.
const LARGE_QUERY = '(min-width: 1440px)';
const READING_WIDTH = 768;
// The Hero's padding, which the links row keeps to
const PADDING = 24;
const sections = ['ask', 'experience', 'education', 'projects'];

const find = (id) => Cypress.$(`[data-cy="${id}"]`)[0];
const rect = (id) => find(id).getBoundingClientRect();
const home = () => cy.get('[data-cy="home"]', { timeout: 10000 });

// The text box: the section without its side padding
const textBox = (id) => {
  const { paddingLeft, paddingRight } = getComputedStyle(find(id));
  const { left, right } = rect(id);
  return {
    left: left + parseFloat(paddingLeft),
    right: right - parseFloat(paddingRight),
  };
};

// The page-load fades move things, so measure after them
const entranceDone = () =>
  ['heroLinks', 'filterButton'].forEach((id) =>
    cy.get(`[data-cy="${id}"]`).should('have.css', 'opacity', '1')
  );

const load = (width, options) => {
  cy.viewport(width, 900);
  cy.visitHome(options);
  entranceDone();
};

// Resize across the breakpoint, and wait for the page to hear about it
const resize = (width, height = 900) => {
  let crossed;
  cy.window().then((win) => {
    const query = win.matchMedia(LARGE_QUERY);
    crossed = new Promise((resolve) =>
      query.addEventListener('change', () => resolve(), { once: true })
    );
  });
  cy.viewport(width, height);
  cy.then(() => crossed);
};

const expectSettled = (layout) =>
  home().should(($home) => {
    expect($home.attr('data-layout')).to.eq(layout);
    expect($home.attr('data-step'), 'step under way').to.eq(undefined);
  });

// Hold the animation still, to move it on by hand with cy.tick()
const freezeFrames = () =>
  cy.clock(Date.now(), ['requestAnimationFrame', 'cancelAnimationFrame']);

const tickTo = (ms, step) => {
  cy.tick(ms);
  home().should('have.attr', 'data-step', step);
};

// Ask's three suggestions side by side: below its card's width of 640px they
// would stack in three rows
const expectChipsInRow = () => {
  const chips = Cypress.$('[data-cy="askChip"]');
  expect(chips.length, 'suggestions').to.eq(3);
  const [first, ...rest] = [...chips].map(
    (chip) => chip.getBoundingClientRect().top
  );
  rest.forEach((top) => expect(top).to.be.closeTo(first, 1));
};

// Every step the animation goes through, in order
const recordSteps = () => {
  const steps = [];
  home().then(($home) => {
    const el = $home[0];
    new el.ownerDocument.defaultView.MutationObserver(() => {
      const { step } = el.dataset;
      if (step && step !== steps.at(-1)) steps.push(step);
    }).observe(el, { attributeFilter: ['data-step'] });
  });
  return steps;
};

const measured = [
  'hero',
  'heroLinks',
  'homeHeader',
  'filterButton',
  ...sections,
];
const geometry = () =>
  Object.fromEntries(
    measured.map((id) => {
      const { left, top, width, height } = rect(id);
      return [id, [left, top, width, height]];
    })
  );
const expectGeometry = (expected) =>
  cy.wrap(null).should(() => {
    Object.entries(geometry()).forEach(([id, box]) =>
      box.forEach((value, i) =>
        expect(value, `${id} ${i}`).to.be.closeTo(expected[id][i], 1)
      )
    );
  });

describe('Large layout', () => {
  context('on a large screen (1600x900)', () => {
    beforeEach(() => load(1600));

    it('puts the Hero under the Header and above Ask', () => {
      cy.wrap(null).should(() => {
        expect(rect('hero').top).to.be.at.least(rect('homeHeader').bottom);
        expect(rect('ask').top).to.be.at.least(rect('hero').bottom);
      });
    });

    it('makes the Hero as wide as the content, both centered', () => {
      cy.wrap(null).should(() => {
        const column = find('homeWrapper');
        const middle = rect('homeWrapper').left + column.clientWidth / 2;
        const boxes = {
          hero: rect('hero'),
          ...Object.fromEntries(sections.map((id) => [id, textBox(id)])),
        };
        Object.entries(boxes).forEach(([id, { left, right }]) => {
          expect(right - left, `${id} width`).to.be.closeTo(READING_WIDTH, 1);
          expect((left + right) / 2, `${id} middle`).to.be.closeTo(middle, 1);
        });
      });
    });

    it('puts the photo left of the text, vertically centered', () => {
      cy.wrap(null).should(() => {
        const photo = rect('heroImage');
        ['heroName', 'heroRole', 'heroText'].forEach((id) =>
          expect(rect(id).left, id).to.be.at.least(photo.right)
        );
        // Centered in the intro, above the row of links
        const { top, bottom } =
          find('hero').firstElementChild.getBoundingClientRect();
        expect((photo.top + photo.bottom) / 2).to.be.closeTo(
          (top + bottom) / 2,
          2
        );
      });
    });

    it("keeps the Hero's color, opaque over the Aurora", () => {
      cy.get('[data-cy="hero"]').should(($hero) => {
        const { backgroundImage } = getComputedStyle($hero[0]);
        // The usual tint, over the page color
        expect(backgroundImage).to.contain('rgba(255, 255, 255, 0.25)');
        expect(backgroundImage).to.contain('rgb(15, 23, 42)');
      });
    });

    it("puts the social links and Let's talk in a row at the bottom of the Hero", () => {
      cy.wrap(null).should(() => {
        const hero = rect('hero');
        const links = rect('heroLinks');
        expect(links.top, 'below the text').to.be.at.least(
          rect('heroText').bottom
        );
        // The row ends with the panel, its padding inside it
        expect(links.bottom, 'row bottom').to.be.closeTo(hero.bottom, 1);
        expect(rect('socialGithub').bottom, 'bottom padding').to.be.closeTo(
          hero.bottom - PADDING,
          1
        );
        // The icons at the left, "Let's talk" at the right
        expect(rect('socialGithub').left).to.be.closeTo(hero.left + PADDING, 1);
        expect(rect('heroMail').right).to.be.closeTo(hero.right - PADDING, 1);
        ['socialGithub', 'socialLinkedin', 'heroMail'].forEach((id) => {
          const { top, bottom } = rect(id);
          expect(top, id).to.be.at.least(links.top);
          expect(bottom, id).to.be.at.most(links.bottom);
        });
        // Part of the panel's flow, not fixed to the screen
        expect(getComputedStyle(find('heroLinks')).position).to.eq('static');
      });
    });

    it('scrolls the Hero away with its links, leaving the Header', () => {
      cy.then(() => {
        const before = geometry();
        cy.get('[data-cy="homeWrapper"]').scrollTo(0, 400);
        cy.wrap(null).should(() => {
          expect(rect('hero').top).to.be.closeTo(before.hero[1] - 400, 1);
          expect(rect('heroLinks').top).to.be.closeTo(
            before.heroLinks[1] - 400,
            1
          );
          expect(rect('homeHeader').top).to.eq(0);
        });
      });
    });

    it("keeps Ask's suggestions on one row", () => {
      cy.wrap(null).should(expectChipsInRow);
    });

    it('lines the Header up with the content, its bar still full width', () => {
      cy.wrap(null).should(() => {
        const text = textBox('experience');
        expect(rect('sectionNav').left).to.be.closeTo(text.left, 1);
        expect(rect('filterButton').right).to.be.closeTo(text.right, 1);
        const column = find('homeWrapper');
        const { paddingLeft, paddingRight } = getComputedStyle(column);
        expect(rect('homeHeader').width).to.be.closeTo(
          column.clientWidth -
            parseFloat(paddingLeft) -
            parseFloat(paddingRight),
          1
        );
      });
    });

    it('has no horizontal overflow', () => {
      cy.assertNoHorizontalOverflow();
    });
  });

  it('fits at exactly 1440px, at the full reading width', () => {
    load(1440);
    home().should('have.attr', 'data-layout', 'large');
    cy.wrap(null).should(() => {
      const screen = find('homeWrapper').clientWidth;
      ['hero', 'ask', 'experience', 'education', 'projects'].forEach((id) => {
        const { left, right } = rect(id);
        expect(left, `${id} left`).to.be.at.least(0);
        expect(right, `${id} right`).to.be.at.most(screen);
      });
      const { left, right } = textBox('experience');
      expect(right - left).to.be.closeTo(READING_WIDTH, 1);
      // Room to spare either side, so the Hero's links don't touch the edge
      expect(left).to.be.greaterThan(100);
      expect(rect('heroMail').right).to.be.at.most(rect('hero').right);
    });
    cy.assertNoHorizontalOverflow();
    cy.wrap(null).should(expectChipsInRow);
  });

  it('leaves the Hero beside the content at 1439px', () => {
    load(1439);
    home().should('have.attr', 'data-layout', 'side');
    cy.wrap(null).should(() => {
      expect(rect('ask').left).to.be.at.least(rect('hero').right - 1);
      const { left, right } = textBox('ask');
      expect(right - left).to.be.greaterThan(READING_WIDTH);
      // Its links are the bottom row of the Hero, as ever
      expect(rect('heroLinks').left).to.be.closeTo(PADDING, 1);
      expect(rect('heroLinks').bottom).to.be.closeTo(900 - PADDING, 1);
    });
  });

  it('loads straight into the Large layout, without animating', () => {
    const steps = [];
    cy.on('window:before:load', (win) => {
      new win.MutationObserver(() => {
        const moving = win.document.querySelector('[data-step]');
        if (moving) steps.push(moving.dataset.step);
      }).observe(win.document, {
        subtree: true,
        childList: true,
        attributes: true,
      });
    });
    load(1600);
    expectSettled('large');
    cy.wrap(steps).should('be.empty');
  });

  context('switching', () => {
    it('plays the four steps in order, the links riding with the panel', () => {
      load(1280);
      freezeFrames();
      resize(1600);
      let start;
      let grown;
      cy.then(() => (start = geometry()));
      const expectStep = (step, layout) => {
        home()
          .should('have.attr', 'data-step', step)
          .and('have.attr', 'data-layout', layout);
        // Ask's suggestions never reflow into three rows on the way
        cy.wrap(null).should(expectChipsInRow);
      };
      // The row stays on the panel's lower edge as it opens
      const expectLinksAtPanelBottom = () => {
        expect(rect('heroLinks').bottom).to.be.closeTo(rect('hero').bottom, 1);
      };

      // The background is painted at a size that shrinks toward the top right
      const expectBackground = () => {
        const style = getComputedStyle(find('hero'));
        expect(style.backgroundImage).to.contain('linear-gradient');
        expect(style.backgroundPosition).to.eq('100% 0%');
        expect(style.backgroundSize).to.contain('calc');
      };

      // The Hero moves up, with the content where it was
      cy.tick(300);
      expectStep('lift', 'side');
      cy.wrap(null).should(() => {
        expectBackground();
        expect(rect('heroName').top).to.be.lessThan(450);
        expect(rect('heroLinks').top).to.be.lessThan(start.heroLinks[1]);
        expect(rect('ask').left).to.be.closeTo(start.ask[0], 1);
      });

      // Only a strip is left, shrinking
      cy.tick(500);
      expectStep('shrink', 'side');
      cy.wrap(null).should(() => {
        expectBackground();
        expect(rect('heroName').bottom).to.be.lessThan(0);
        expect(rect('heroLinks').bottom).to.be.lessThan(0);
      });

      // A strip grows above Ask while the content heads for the middle. The
      // panel's height is measured once the layout has swapped, so let the
      // page show the swap before the next frames.
      cy.tick(300);
      home().should('have.attr', 'data-layout', 'large');
      cy.tick(250);
      expectStep('grow', 'large');
      cy.wrap(null).should(() => {
        expect(rect('hero').height).to.be.closeTo(4, 0.5);
        expect(rect('hero').bottom).to.be.closeTo(rect('ask').top, 1);
        // Out of sight above the strip. The panel's height is measured from
        // the last frame, and its text re-wraps as it narrows (differently
        // per font), so the row's exact place is only checked once it opens.
        expect(rect('heroLinks').top).to.be.lessThan(rect('hero').top);
        const centered = (1600 - rect('ask').width) / 2;
        expect(rect('ask').left).to.be.lessThan(start.ask[0]);
        expect(rect('ask').left).to.be.greaterThan(centered);
        grown = rect('ask').top;
      });

      // The strip opens into the Hero, pushing Ask down. Its text has stopped
      // re-wrapping by now, so its height is measured on the second burst.
      cy.tick(400);
      expectStep('open', 'large');
      cy.tick(300);
      cy.wrap(null).should(() => {
        expect(rect('hero').height).to.be.greaterThan(4);
        expect(rect('ask').top).to.be.greaterThan(grown);
        expectLinksAtPanelBottom();
      });

      cy.tick(1000);
      expectSettled('large');
      cy.wrap(null).should(expectLinksAtPanelBottom);
      cy.assertNoHorizontalOverflow();
    });

    it('animates into the Large layout, ending as a fresh load would', () => {
      load(1600);
      cy.then(() => {
        const fresh = geometry();
        load(1280);
        freezeFrames();
        resize(1600);
        tickTo(300, 'lift');
        tickTo(500, 'shrink');
        tickTo(550, 'grow');
        tickTo(400, 'open');
        cy.tick(1000);
        expectSettled('large');
        expectGeometry(fresh);
      });
    });

    it('plays it in reverse on the way back', () => {
      load(1280);
      cy.then(() => {
        const fresh = geometry();
        load(1600);
        freezeFrames();
        resize(1280);
        tickTo(300, 'open');
        tickTo(700, 'grow');
        tickTo(550, 'shrink');
        tickTo(500, 'lift');
        cy.tick(1000);
        expectSettled('side');
        expectGeometry(fresh);
      });
    });

    it('turns back when resized again partway there', () => {
      load(1280);
      cy.then(() => {
        const fresh = geometry();
        freezeFrames();
        resize(1600);
        tickTo(300, 'lift');
        tickTo(500, 'shrink');
        tickTo(550, 'grow');
        resize(1280);
        // Back the way it came, from where it had got to
        tickTo(450, 'shrink');
        tickTo(500, 'lift');
        cy.tick(1000);
        expectSettled('side');
        expectGeometry(fresh);
      });
    });

    it('turns back when resized again partway back', () => {
      load(1600);
      cy.then(() => {
        const fresh = geometry();
        freezeFrames();
        resize(1280);
        tickTo(300, 'open');
        tickTo(700, 'grow');
        tickTo(550, 'shrink');
        resize(1600);
        tickTo(400, 'grow');
        tickTo(700, 'open');
        cy.tick(1000);
        expectSettled('large');
        expectGeometry(fresh);
      });
    });

    it('switches at once to the phone layout', () => {
      load(1600);
      const steps = recordSteps();
      resize(375, 812);
      home().should('have.attr', 'data-layout', 'side');
      cy.wrap(steps).should('be.empty');
      cy.wrap(null).should(() => {
        expect(rect('ask').top).to.be.at.least(rect('hero').bottom - 1);
      });
    });

    it('switches at once with prefers-reduced-motion', () => {
      load(1280, { reducedMotion: true });
      const steps = recordSteps();
      resize(1600);
      // No retrying: it must already be there
      home().then(($home) => {
        expect($home.attr('data-layout')).to.eq('large');
        expect(rect('ask').top).to.be.at.least(rect('hero').bottom);
      });
      resize(1280);
      home().then(($home) => {
        expect($home.attr('data-layout')).to.eq('side');
        expect(rect('ask').left).to.be.at.least(rect('hero').right - 1);
      });
      cy.wrap(steps).should('be.empty');
    });
  });
});
