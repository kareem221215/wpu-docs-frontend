import { Component } from '@angular/core';
import { ButtonDirective, ButtonIcon, ButtonLabel } from 'primeng/button';
import { Card } from 'primeng/card';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  imports: [Card, ButtonDirective, ButtonIcon, ButtonLabel],
})
export class Login {
  getAuthHref() {
    return `http://172.25.3.20/wpu-users?redirect_to=${window.location.href}`;
  }
}
