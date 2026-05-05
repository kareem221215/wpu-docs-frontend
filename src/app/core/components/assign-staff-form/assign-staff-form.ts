import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Button } from 'primeng/button';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { DialogHeader } from '../../../shared/components/dialog-header/dialog-header';

@Component({
  selector: 'app-assign-staff-form',
  templateUrl: './assign-staff-form.html',
  imports: [DialogHeader, ReactiveFormsModule, Button],
})
export class AssignStaffForm {
  readonly #ref = inject(DynamicDialogRef);
  readonly #fb = inject(NonNullableFormBuilder);

  readonly form = this.#fb.group({});

  close() {
    this.#ref.close();
  }

  submit() {}
}
