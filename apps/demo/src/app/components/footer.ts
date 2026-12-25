import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'demo-footer',
  template: `
    <footer class="border-t py-4">
      <p>Made with ❤️ by Tutkli.</p>
    </footer>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Footer {}
