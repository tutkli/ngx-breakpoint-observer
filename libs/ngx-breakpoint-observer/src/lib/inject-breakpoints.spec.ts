import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { injectBreakpoints } from './inject-breakpoints';

const breakpoints = { sm: 640, md: 768, lg: 1024 };

function createFakeWindow(width: number): Window {
  return {
    matchMedia: (query: string) => {
      const min = /min-width: ([\d.]+)px/.exec(query)?.[1] ?? 0;
      const max = /max-width: ([\d.]+)px/.exec(query)?.[1] ?? Infinity;
      return {
        matches: width >= Number(min) && width <= Number(max),
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      };
    },
  } as unknown as Window;
}

describe('injectBreakpoints', () => {
  it.each([
    ['greaterOrEqual', false],
    ['greater', false],
    ['smallerOrEqual', true],
    ['smaller', true],
  ] as const)('should follow a signal passed to %s', (method, expected) => {
    const key = signal<keyof typeof breakpoints>('sm');
    const matches = TestBed.runInInjectionContext(() =>
      injectBreakpoints(breakpoints, { window: createFakeWindow(800) })[method](
        key
      )
    );
    expect(matches()).toBe(!expected);

    key.set('lg');
    TestBed.tick();

    expect(matches()).toBe(expected);
  });

  it('should follow signals passed to between', () => {
    const from = signal<keyof typeof breakpoints>('sm');
    const to = signal<keyof typeof breakpoints>('md');
    const matches = TestBed.runInInjectionContext(() =>
      injectBreakpoints(breakpoints, {
        window: createFakeWindow(800),
      }).between(from, to)
    );
    expect(matches()).toBe(false);

    from.set('md');
    to.set('lg');
    TestBed.tick();

    expect(matches()).toBe(true);
  });

  describe('at an exact breakpoint', () => {
    const at = (width: number) =>
      TestBed.runInInjectionContext(() =>
        injectBreakpoints(breakpoints, { window: createFakeWindow(width) })
      );

    it.each([
      [767, [false, false, true, true]],
      [768, [false, true, false, true]],
      [769, [true, true, false, false]],
    ])('should compare %spx with md', (width, expected) => {
      const { isGreater, isGreaterOrEqual, isSmaller, isSmallerOrEqual } =
        at(width);
      expect([
        isGreater('md'),
        isGreaterOrEqual('md'),
        isSmaller('md'),
        isSmallerOrEqual('md'),
      ]).toEqual(expected);
    });

    it('should include only the lower bound of a range', () => {
      expect(at(768).isInBetween('md', 'lg')).toBe(true);
      expect(at(1024).isInBetween('md', 'lg')).toBe(false);
    });
  });

  it.each([
    ['min-width', true],
    ['max-width', false],
  ] as const)('should apply the %s strategy to shortcuts', (strategy, sm) => {
    const window = createFakeWindow(800);
    const signals = TestBed.runInInjectionContext(() => {
      const observed = injectBreakpoints(breakpoints, { window, strategy });
      return { sm: observed.sm, lg: observed.lg };
    });

    expect(signals.sm()).toBe(sm);
    expect(signals.lg()).toBe(!sm);
  });

  it.each([
    [320, [], ''],
    [800, ['sm', 'md'], 'md'],
    [1200, ['sm', 'md', 'lg'], 'lg'],
  ])('should list the breakpoints reached at %spx', (width, all, last) => {
    const window = createFakeWindow(width);
    const [current, active] = TestBed.runInInjectionContext(() => {
      const observed = injectBreakpoints(breakpoints, { window });
      return [observed.current(), observed.active()] as const;
    });

    expect(current()).toEqual(all);
    expect(active()).toBe(last);
  });

  it('should find the active breakpoint in an unsorted map', () => {
    const active = TestBed.runInInjectionContext(() =>
      injectBreakpoints(
        { lg: 1024, sm: '640px', md: 768 },
        { window: createFakeWindow(800) }
      ).active()
    );

    expect(active()).toBe('md');
  });

  it.each([
    [600, ['sm', 'md', 'lg'], 'sm'],
    [800, ['lg'], 'lg'],
    [1200, [], ''],
  ])('should use the max-width strategy at %spx', (width, all, closest) => {
    const window = createFakeWindow(width);
    const [current, active] = TestBed.runInInjectionContext(() => {
      const observed = injectBreakpoints(breakpoints, {
        window,
        strategy: 'max-width',
      });
      return [observed.current(), observed.active()] as const;
    });

    expect(current()).toEqual(all);
    expect(active()).toBe(closest);
  });

  it('should follow breakpoint values that change', () => {
    const md = signal<number | string>(768);
    const [matches, current] = TestBed.runInInjectionContext(() => {
      const observed = injectBreakpoints(
        { sm: () => 640, md },
        { window: createFakeWindow(800) }
      );
      return [observed.md, observed.current()] as const;
    });
    expect(matches()).toBe(true);
    expect(current()).toEqual(['sm', 'md']);

    md.set('600px');
    TestBed.tick();
    expect(current()).toEqual(['md', 'sm']);

    md.set(900);
    TestBed.tick();
    expect(matches()).toBe(false);
    expect(current()).toEqual(['sm']);
  });

  it('should return false when matchMedia is not supported', () => {
    const observed = TestBed.runInInjectionContext(() =>
      injectBreakpoints(breakpoints, { window: {} as Window })
    );

    expect(observed.isGreaterOrEqual('sm')).toBe(false);
    expect(observed.isInBetween('sm', 'md')).toBe(false);
  });
});
