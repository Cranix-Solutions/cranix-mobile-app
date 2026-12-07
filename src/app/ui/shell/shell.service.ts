import { Injectable, signal } from '@angular/core';
import { MatSidenav } from '@angular/material/sidenav';

/** Lets the desktop page toolbar toggle the application sidenav. */
@Injectable({
  providedIn: 'root'
})
export class ShellService {
  private readonly sidenav = signal<MatSidenav | null>(null);

  register(sidenav: MatSidenav | null): void {
    this.sidenav.set(sidenav);
  }

  toggle(): void {
    this.sidenav()?.toggle();
  }

  close(): void {
    this.sidenav()?.close();
  }
}
