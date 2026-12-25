import {
  createEnvironmentInjector,
  EnvironmentInjector,
  signal,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { injectMediaQuery } from './inject-media-query';

type ChangeHandler = (event: MediaQueryListEvent) => void;

function createFakeWindow(initialMatches: Record<string, boolean>) {
  const state = { ...initialMatches };
  const handlers = new Map<string, Set<ChangeHandler>>();

  const matchMedia = jest.fn((query: string) => {
    const queryHandlers = handlers.get(query) ?? new Set<ChangeHandler>();
    handlers.set(query, queryHandlers);
    return {
      matches: state[query] ?? false,
      addEventListener: (_: string, handler: ChangeHandler) =>
        queryHandlers.add(handler),
      removeEventListener: (_: string, handler: ChangeHandler) =>
        queryHandlers.delete(handler),
    };
  });

  return {
    window: { matchMedia } as unknown as Window,
    matchMedia,
    listenerCount: (query: string) => handlers.get(query)?.size ?? 0,
    emit(query: string, matches: boolean) {
      state[query] = matches;
      handlers
        .get(query)
        ?.forEach(handler => handler({ matches } as MediaQueryListEvent));
    },
  };
}

describe('injectMediaQuery', () => {
  it('should return the initial match synchronously', () => {
    const { window } = createFakeWindow({ a: true });

    const matches = TestBed.runInInjectionContext(() =>
      injectMediaQuery('a', { window })
    );

    expect(matches()).toBe(true);
  });

  it('should update when the media query list changes', () => {
    const fake = createFakeWindow({ a: false });
    const matches = TestBed.runInInjectionContext(() =>
      injectMediaQuery('a', { window: fake.window })
    );

    fake.emit('a', true);

    expect(matches()).toBe(true);
  });

  it.each(['signal', 'getter'])('should follow a query %s', kind => {
    const fake = createFakeWindow({ a: false, b: true });
    const query = signal('a');
    const matches = TestBed.runInInjectionContext(() =>
      injectMediaQuery(kind === 'signal' ? query : () => query(), {
        window: fake.window,
      })
    );
    TestBed.flushEffects();
    expect(matches()).toBe(false);

    query.set('b');
    TestBed.flushEffects();

    expect(matches()).toBe(true);
    expect(fake.listenerCount('a')).toBe(0);
    expect(fake.listenerCount('b')).toBe(1);

    fake.emit('b', false);
    expect(matches()).toBe(false);
  });

  it('should follow a query changed before the first effect run', () => {
    const { window } = createFakeWindow({ a: false, b: true });
    const query = signal('a');
    const matches = TestBed.runInInjectionContext(() =>
      injectMediaQuery(query, { window })
    );

    query.set('b');
    TestBed.flushEffects();

    expect(matches()).toBe(true);
  });

  it('should not subscribe again when the query stays the same', () => {
    const fake = createFakeWindow({ a: true });
    const source = signal(1);
    TestBed.runInInjectionContext(() =>
      injectMediaQuery(() => (source() > 0 ? 'a' : 'b'), {
        window: fake.window,
      })
    );
    TestBed.flushEffects();

    source.set(2);
    TestBed.flushEffects();

    expect(fake.matchMedia).toHaveBeenCalledTimes(1);
    expect(fake.listenerCount('a')).toBe(1);
  });

  it('should stop listening when the injector is destroyed', () => {
    const fake = createFakeWindow({ a: false, b: false });
    const query = signal('a');
    const injector = createEnvironmentInjector(
      [],
      TestBed.inject(EnvironmentInjector)
    );
    injector.runInContext(() =>
      injectMediaQuery(query, { window: fake.window })
    );
    query.set('b');
    TestBed.flushEffects();
    expect(fake.listenerCount('b')).toBe(1);

    injector.destroy();
    query.set('a');
    TestBed.flushEffects();

    expect(fake.listenerCount('a')).toBe(0);
    expect(fake.listenerCount('b')).toBe(0);
  });

  it('should return false when matchMedia is not supported', () => {
    const matches = TestBed.runInInjectionContext(() =>
      injectMediaQuery(signal('a'), { window: {} as Window })
    );

    expect(matches()).toBe(false);
  });
});
