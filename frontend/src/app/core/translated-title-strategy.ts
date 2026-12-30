import { inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { of, Subject, switchMap } from 'rxjs';

const APPLICATION_NAME = 'Xpensoft';

/** Uses the title of a route as a translation key, and updates the browser tab when the language changes. */
@Injectable({ providedIn: 'root' })
export class TranslatedTitleStrategy extends TitleStrategy {
  private readonly titleKey = new Subject<string | undefined>();

  constructor() {
    super();
    const title = inject(Title);
    const transloco = inject(TranslocoService);

    this.titleKey
      .pipe(
        switchMap((key) => (key ? transloco.selectTranslate<string>(key) : of(null))),
        takeUntilDestroyed(),
      )
      .subscribe((text) =>
        title.setTitle(text ? `${text} | ${APPLICATION_NAME}` : APPLICATION_NAME),
      );
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.titleKey.next(this.buildTitle(snapshot));
  }
}
