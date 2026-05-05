import { Component, output } from '@angular/core';
import { ButtonDirective, ButtonIcon } from 'primeng/button';

@Component({
  selector: 'app-dialog-header',
  templateUrl: './dialog-header.html',
  styles: ':host { display: contents }',
  imports: [ButtonDirective, ButtonIcon],
})
export class DialogHeader {
  readonly close = output();
}
