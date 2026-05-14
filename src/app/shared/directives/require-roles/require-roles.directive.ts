import {
  Directive,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewContainerRef,
  inject,
  input,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { UserRoleEnum } from '../../enums/user-role.enum';
import { AuthService } from '../../services/auth.service';

@Directive({
  selector: '[requireRoles]',
})
export class RequireRolesDirective implements OnInit, OnDestroy {
  readonly #authService = inject(AuthService);
  readonly #templateRef = inject(TemplateRef);
  readonly #viewContainerRef = inject(ViewContainerRef);

  readonly requireRoles = input.required<readonly UserRoleEnum[]>();

  #subscription!: Subscription;

  async ngOnInit() {
    this.#subscription = this.#authService.accessTokenPayload$.subscribe((payload) => {
      if (payload?.roles.some((role) => this.requireRoles().includes(role))) {
        this.#viewContainerRef.createEmbeddedView(this.#templateRef);
      } else {
        this.#viewContainerRef.clear();
      }
    });
  }

  ngOnDestroy(): void {
    this.#subscription.unsubscribe();
  }
}
