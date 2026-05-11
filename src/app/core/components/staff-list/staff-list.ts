import { Component, inject, OnInit, signal } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Button, ButtonDirective, ButtonLabel, ButtonIcon } from 'primeng/button';
import { Card } from 'primeng/card';
import { finalize } from 'rxjs';
import { StaffCollegeHttpService } from '../../http-services/staff-college.http-service';
import { IStaffCollege } from '../../interfaces/staff-college.interface';
import { DialogService } from 'primeng/dynamicdialog';
import { AssignStaffForm } from '../assign-staff-form/assign-staff-form';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-staff',
  templateUrl: './staff-list.html',
  imports: [Button, Card, ButtonDirective, ButtonLabel, ButtonIcon, RouterLink],
})
export class StaffList implements OnInit {
  readonly #confirmationService = inject(ConfirmationService);
  readonly #dialogService = inject(DialogService);
  readonly #messageService = inject(MessageService);
  readonly #staffCollegeHttpService = inject(StaffCollegeHttpService);

  readonly loading = signal(true);
  readonly staffCollegeList = signal<IStaffCollege[]>([]);

  ngOnInit(): void {
    this.fetch();
  }

  fetch() {
    this.loading.set(true);

    this.#staffCollegeHttpService
      .fetch$()
      .pipe(
        finalize(() => {
          this.loading.set(false);
        }),
      )
      .subscribe((staffCollegeList) => {
        this.staffCollegeList.set(staffCollegeList);
      });
  }

  delete(evt: MouseEvent, staffCollege: IStaffCollege) {
    this.#confirmationService.confirm({
      acceptLabel: 'نعم',
      rejectLabel: 'لا',
      message: `هل تود ازالة المشرف ${staffCollege.staffName}؟`,
      icon: 'pi pi-exclamation-circle',
      target: evt.target as EventTarget,
      rejectButtonProps: {
        severity: 'secondary',
      },
      acceptButtonProps: {
        severity: 'danger',
      },
      accept: () => {
        this.#staffCollegeHttpService
          .delete$(staffCollege.collegeId, staffCollege.staffId)
          .subscribe(() => {
            this.fetch();

            this.#messageService.add({
              closable: true,
              detail: `تمت ازالة المشرف ${staffCollege.staffName} من الاشراف على كلية ${staffCollege.collegeName}`,
              severity: 'success',
              summary: 'تمت ازالة المشرف بنجاح',
            });
          });
      },
    });
  }

  openAddStaffDialog() {
    const ref = this.#dialogService.open(AssignStaffForm, {
      closeOnEscape: true,
      dismissableMask: true,
      draggable: false,
      resizable: false,
      showHeader: false,
      width: '48rem',
      closable: false,
    })!;

    ref.onClose.subscribe(() => {
      this.fetch();
    });
  }
}
