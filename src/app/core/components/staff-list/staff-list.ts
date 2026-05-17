import { Component, inject, OnInit, signal } from '@angular/core';
import { Button } from 'primeng/button';
import { DialogService } from 'primeng/dynamicdialog';
import { TableModule } from 'primeng/table';
import { finalize } from 'rxjs';
import { StaffCollegeHttpService } from '../../http-services/staff-college.http-service';
import { IStaffCollege } from '../../interfaces/staff-college.interface';
import { ConfirmService } from '../../services/confirm.service';
import { ToastService } from '../../services/toast.service';
import { AssignStaffForm } from '../assign-staff-form/assign-staff-form';

@Component({
  selector: 'app-staff',
  templateUrl: './staff-list.html',
  imports: [Button, TableModule],
  styles: ':host { display: contents; }',
})
export class StaffList implements OnInit {
  readonly #confirmService = inject(ConfirmService);
  readonly #dialogService = inject(DialogService);
  readonly #staffCollegeHttpService = inject(StaffCollegeHttpService);
  readonly #toastService = inject(ToastService);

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
    this.#confirmService.confirm(evt, `هل تود ازالة المشرف ${staffCollege.staffName}؟`).then(() => {
      this.#staffCollegeHttpService
        .delete$(staffCollege.collegeId, staffCollege.staffId)
        .subscribe(() => {
          this.fetch();

          this.#toastService.success(
            `تمت ازالة المشرف ${staffCollege.staffName} من الاشراف على كلية ${staffCollege.collegeName}`,
          );
        });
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
