import { NgTemplateOutlet, NgClass } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../shared/services/auth.service';
import { StatsHttpService } from '../../http-services/stats.http-service';

@Component({
  selector: 'app-stats',
  templateUrl: './stats.html',
  imports: [NgTemplateOutlet, RouterLink, NgClass],
  styleUrl: './stats.css',
})
export class Stats {
  readonly #authService = inject(AuthService);
  readonly #statsHttpService = inject(StatsHttpService);

  readonly #source$ = this.#statsHttpService.fetch$().pipe(
    finalize(() => {
      this.loading.set(false);
    }),
  );

  readonly loading = signal(true);
  readonly isAdmin = toSignal(this.#authService.isAdmin$);
  readonly stats = toSignal(this.#source$, {
    initialValue: {
      archivedRequestCount: 0,
      notNotifiedRequestCount: 0,
      requestCount: 0,
      staffCount: 0,
      studentCount: 0,
    },
  });
}
