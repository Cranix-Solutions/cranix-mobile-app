import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { CranixToolbarComponent } from 'src/app/shared/cranix-toolbar/cranix-toolbar.component';
import { ShellService } from 'src/app/ui/shell/shell.service';

/** Desktop (Angular Material) toolbar. Rendered by CranixToolbarComponent. */
@Component({
  standalone: false,
  selector: 'crx-toolbar-desktop',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './crx-toolbar-desktop.component.html',
  styleUrls: ['./crx-toolbar-desktop.component.scss'],
})
export class CrxToolbarDesktopComponent {
  @Input({ required: true }) host: CranixToolbarComponent;

  constructor(public shellService: ShellService) {}
}
