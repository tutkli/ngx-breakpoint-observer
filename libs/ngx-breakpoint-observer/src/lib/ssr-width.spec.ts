import {
  ApplicationRef,
  Component,
  InjectionToken,
  PLATFORM_ID,
  inject,
  signal,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  bootstrapApplication,
  provideClientHydration,
  type BootstrapContext,
} from '@angular/platform-browser';
import {
  provideServerRendering,
  renderApplication,
} from '@angular/platform-server';
import { injectBreakpoints } from './inject-breakpoints';
import { injectMediaQuery } from './inject-media-query';

const breakpoints = { sm: 640, md: 768, lg: 1024 };
const WINDOW = new InjectionToken<Window>('window');

function createFakeWindow(width: number): Window {
  return {
    matchMedia: (query: string) => ({
      matches: width >= Number(/min-width: ([\d.]+)px/.exec(query)?.[1] ?? 0),
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }),
  } as unknown as Window;
}

@Component({
  selector: 'test-root',
  template: `
    @if (lg()) {
      <p [attr.data-platform]="platform">desktop</p>
    } @else {
      <span>mobile</span>
    }
  `,
})
class TestRoot {
  platform = inject(PLATFORM_ID);
  lg = injectBreakpoints(breakpoints, {
    window: inject(WINDOW),
    ssrWidth: 1200,
  }).lg;
}

describe('ssrWidth', () => {
  it('should assume the width until the first render', () => {
    const [observed, lg] = TestBed.runInInjectionContext(() => {
      const observed = injectBreakpoints(breakpoints, {
        window: createFakeWindow(700),
        ssrWidth: 1200,
      });
      return [observed, observed.lg] as const;
    });
    expect(lg()).toBe(true);
    expect(observed.isGreaterOrEqual('lg')).toBe(true);

    TestBed.tick();

    expect(lg()).toBe(false);
    expect(observed.isGreaterOrEqual('lg')).toBe(false);
  });

  it('should keep the width when matchMedia is not supported', () => {
    const query = signal('(min-width: 1024px)');
    const matches = TestBed.runInInjectionContext(() =>
      injectMediaQuery(query, { window: {} as Window, ssrWidth: 1200 })
    );
    TestBed.tick();
    expect(matches()).toBe(true);

    query.set('(min-width: 1280px)');
    TestBed.tick();

    expect(matches()).toBe(false);
  });

  it('should hydrate the server content before using the viewport', async () => {
    const html = await renderApplication(
      (context: BootstrapContext) =>
        bootstrapApplication(
          TestRoot,
          {
            providers: [
              provideServerRendering(),
              provideClientHydration(),
              { provide: WINDOW, useValue: {} },
            ],
          },
          context
        ),
      { document: '<html><body><test-root></test-root></body></html>' }
    );
    expect(html).toContain('<p data-platform="server">desktop</p>');

    document.body.innerHTML = new DOMParser().parseFromString(
      html,
      'text/html'
    ).body.innerHTML;
    const serverContent = document.querySelector('p');
    const contentWhenConnected: [Element | null, string | undefined][] = [];
    const matchMedia = createFakeWindow(500).matchMedia;
    const window = {
      matchMedia: (query: string) => {
        const content = document.querySelector('p');
        contentWhenConnected.push([content, content?.dataset['platform']]);
        return matchMedia(query);
      },
    } as unknown as Window;
    const error = vi.spyOn(console, 'error');
    const warn = vi.spyOn(console, 'warn');

    const app = await bootstrapApplication(TestRoot, {
      providers: [
        provideClientHydration(),
        { provide: WINDOW, useValue: window },
      ],
    });
    await app.injector.get(ApplicationRef).whenStable();

    expect(serverContent).not.toBeNull();
    expect(contentWhenConnected).toHaveLength(1);
    expect(contentWhenConnected[0][0]).toBe(serverContent);
    expect(contentWhenConnected[0][1]).toBe('browser');
    expect(document.querySelector('test-root')?.textContent).toContain(
      'mobile'
    );
    expect(document.querySelector('p')).toBeNull();
    expect(error).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    app.destroy();
  });
});
