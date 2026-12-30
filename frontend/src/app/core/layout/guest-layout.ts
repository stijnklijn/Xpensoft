import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { RouterOutlet } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { LanguageMenu } from '../language/language-menu';
import { Brand } from './brand';

/** The layout for visitors who are not logged in: an indigo panel next to, or above, the page itself. */
@Component({
  imports: [Brand, LanguageMenu, MatIcon, RouterOutlet, TranslocoDirective],
  selector: 'app-guest-layout',
  templateUrl: './guest-layout.html',
  styleUrl: './guest-layout.scss',
})
export class GuestLayout {
  protected readonly benefits = [
    { key: 'simplicity', icon: 'add_circle' },
    { key: 'overview', icon: 'dashboard' },
    { key: 'analysis', icon: 'bar_chart_4_bars' },
  ];
}
