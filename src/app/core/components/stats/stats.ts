import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { StatsHttpService } from '../../http-services/stats.http-service';

@Component({
  selector: 'app-stats',
  templateUrl: './stats.html',
  styles: 'button { cursor: pointer; }',
})
export class Stats {
  readonly #statsHttpService = inject(StatsHttpService);

  readonly stats = toSignal(this.#statsHttpService.fetch$(), {
    initialValue: {
      archivedRequestCount: 0,
      requestCount: 0,
      staffCount: null,
      studentCount: 0,
    },
  });
}
