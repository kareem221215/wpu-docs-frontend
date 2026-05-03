import { Injectable } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
import { BehaviorSubject, map } from 'rxjs';
import { IAccessTokenPayload } from '../interfaces/access-token-payload.interface';

const accessTokenStorageToken = '$_WPU_ACCESS_TOKEN_$';

@Injectable({ providedIn: 'root' })
export class AuthService {
  #accessToken$ = new BehaviorSubject<string | null>(null);
  #accessTokenPayload$ = new BehaviorSubject<IAccessTokenPayload | null>(null);

  get accessToken() {
    return this.#accessToken$.value;
  }

  get accessTokenPayload$() {
    return this.#accessTokenPayload$;
  }

  get isAuthenticated() {
    return !!this.#accessToken$.value;
  }

  get isAuthenticated$() {
    return this.#accessToken$.pipe(map((accessToken) => !!accessToken));
  }

  setAccessToken(accessToken: string) {
    this.#accessToken$.next(accessToken);

    this.#accessTokenPayload$.next(jwtDecode<IAccessTokenPayload>(accessToken));
  }

  restoreAccessToken() {
    const storedAccessToken = window.sessionStorage.getItem(accessTokenStorageToken);

    if (storedAccessToken) {
      this.setAccessToken(storedAccessToken);
    }
  }

  storeAccessToken(accessToken: string) {
    window.sessionStorage.setItem(accessTokenStorageToken, accessToken);

    this.setAccessToken(accessToken);
  }

  resetAccessToken() {
    window.sessionStorage.removeItem(accessTokenStorageToken);

    this.#accessToken$.next(null);
    this.#accessTokenPayload$.next(null);
  }
}
