import { Component, inject } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { TranslocoDirective } from '@jsverse/transloco';
import { LANGUAGES, LanguageService } from './language-service';

@Component({
  imports: [MatIcon, MatMenu, MatMenuItem, MatMenuTrigger, TranslocoDirective],
  selector: 'app-language-menu',
  templateUrl: './language-menu.html',
  styleUrl: './language-menu.scss',
})
export class LanguageMenu {
  protected readonly languageService = inject(LanguageService);
  protected readonly languages = LANGUAGES;
}
