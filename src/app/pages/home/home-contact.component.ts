import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { HOME_COPY } from './home-content';

type HomeCopy = (typeof HOME_COPY)[keyof typeof HOME_COPY];

@Component({
  selector: 'section[appHomeContact]',
  standalone: true,
  templateUrl: './home-contact.component.html',
  styleUrl: './home-contact.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeContactComponent {
  readonly text = input.required<HomeCopy>();
}
