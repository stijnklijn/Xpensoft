import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

/** The logo with the name and tagline, for use on an indigo background. Its size follows the font size. */
@Component({
  imports: [TranslocoPipe],
  selector: 'app-brand',
  templateUrl: './brand.html',
  styleUrl: './brand.scss',
})
export class Brand {}
