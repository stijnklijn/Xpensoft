import { EnvironmentProviders, inject, provideEnvironmentInitializer } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';

/**
 * Loads `<mat-icon svgIcon="name">` from `public/icons/`. That folder only contains the Material Symbols
 * (rounded, weight 400) that are used, because the complete icon font is several megabytes.
 */
export function provideIcons(): EnvironmentProviders {
  return provideEnvironmentInitializer(() => {
    const sanitizer = inject(DomSanitizer);

    inject(MatIconRegistry).addSvgIconResolver((name) =>
      sanitizer.bypassSecurityTrustResourceUrl(`icons/${name}.svg`),
    );
  });
}
