import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../shared/services/auth.service';
import { StatsHttpService } from '../../http-services/stats.http-service';

@Component({
  selector: 'app-stats',
  templateUrl: './stats.html',
  imports: [RouterLink],
  styleUrl: './stats.css',
})
export class Stats {
  readonly #authService = inject(AuthService);
  readonly #statsHttpService = inject(StatsHttpService);

  readonly isAdmin = toSignal(this.#authService.isAdmin$);
  readonly stats = toSignal(this.#statsHttpService.fetch$(), {
    initialValue: {
      archivedRequestCount: 0,
      notNotifiedRequestCount: 0,
      requestCount: 0,
      staffCount: 0,
      studentCount: 0,
    },
  });
}
