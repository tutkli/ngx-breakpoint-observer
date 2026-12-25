# ngx-breakpoint-observer

This library adds reactive breakpoint and media query methods based on Signals.

The code is directly inspired by [VueUse](https://vueuse.org/).

## Installation

```shell
npm install ngx-breakpoint-observer
```

Requires Angular 20 or later. Every function that returns a signal must be called in an [injection context](https://angular.dev/guide/di/dependency-injection-context), such as a field initializer.

## Usage

```ts
import {
  breakpointsTailwind,
  injectBreakpoints,
} from 'ngx-breakpoint-observer';

@Component({})
export class AppComponent {
  breakpoints = injectBreakpoints(breakpointsTailwind);

  reactiveStuff = signal<keyof typeof breakpointsTailwind>('sm');
  isGreaterThanSignal = this.breakpoints.greaterOrEqual(this.reactiveStuff); // use signal without calling it!

  smAndLarger = this.breakpoints.greaterOrEqual('sm'); // sm and larger
  largerThanSm = this.breakpoints.greater('sm'); // only larger than sm
  lgAndSmaller = this.breakpoints.smallerOrEqual('lg'); // lg and smaller
  smallerThanLg = this.breakpoints.smaller('lg'); // only smaller than lg
}
```

```ts
import { injectBreakpoints } from 'ngx-breakpoint-observer';

@Component({})
export class AppComponent {
  breakpoints = injectBreakpoints({
    mobile: 0, // optional
    tablet: 640,
    laptop: 1024,
    desktop: 1280,
  });

  // Can be 'mobile' or 'tablet' or 'laptop' or 'desktop'
  activeBreakpoint = this.breakpoints.active();

  // true or false
  laptop = this.breakpoints.between('laptop', 'desktop');
}
```

### Media queries

```ts
import { injectMediaQuery } from 'ngx-breakpoint-observer';

@Component({})
export class AppComponent {
  prefersDark = injectMediaQuery('(prefers-color-scheme: dark)');
}
```

### Options

| Option     | Default       | Description                                                                                                |
| ---------- | ------------- | ---------------------------------------------------------------------------------------------------------- |
| `strategy` | `'min-width'` | Direction of `current()`, `active()` and shortcuts such as `.lg`: from `lg` up, or down with `'max-width'` |
| `ssrWidth` | -             | Viewport width in pixels to assume on the server                                                           |
| `window`   | `window`      | Window to observe, e.g. that of an iframe                                                                  |

`injectMediaQuery` accepts `ssrWidth` and `window`.

### Reactive breakpoints

Breakpoint values can be signals or getters.

```ts
sidebarWidth = signal(1024);
breakpoints = injectBreakpoints({ sidebar: this.sidebarWidth });
```

### Server-side rendering

There is no viewport on the server, so every result is `false` by default. Set `ssrWidth` to render for a given width instead.

```ts
breakpoints = injectBreakpoints(breakpointsTailwind, { ssrWidth: 1280 });
```

The browser also starts from that width, so hydration finds the content rendered by the server, and switches to the real viewport after the first render. Only `min-width` and `max-width` are evaluated against it.

## Migrating to v4

Version 4 requires Angular 20 or later. `observeBreakpoints` and `observeMediaQuery` have been removed. Replace them with `injectBreakpoints` and `injectMediaQuery`, which take the same arguments. The type `ObserveBreakpointsOptions` is now `InjectBreakpointsOptions`.

With `strategy: 'max-width'`, `current()` and `active()` now follow the strategy: at 800px with the Tailwind breakpoints, `active()` is `'lg'` instead of `'md'`.

See the [changelog](https://github.com/tutkli/ngx-breakpoint-observer/blob/master/CHANGELOG.md) for the full list of changes.

## License

[MIT License](https://github.com/tutkli/ngx-breakpoint-observer/blob/master/LICENSE)
