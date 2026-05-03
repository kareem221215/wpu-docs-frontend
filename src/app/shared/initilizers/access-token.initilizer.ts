import { inject, provideAppInitializer } from '@angular/core';
import { AuthService } from '../services/auth.service';

const takeoutParam = (searchParams: URLSearchParams, param: string) => {
  searchParams.delete(param);

  const url = new URL(window.location.href.replace(/\?.+/, ''));

  if (searchParams.size) {
    url.search += `?${searchParams.toString()}`;
  }

  return window.location.replace(url.toString());
};

export const accessTokenInitilizer = provideAppInitializer(() => {
  const authService = inject(AuthService);

  const queryParams = URL.parse(window.location.href)!.searchParams;

  authService.restoreAccessToken();

  if (authService.accessToken) {
    return;
  }

  const accessToken = queryParams.get('access_token');

  if (!accessToken) {
    return;
  }

  authService.storeAccessToken(accessToken);

  takeoutParam(queryParams, 'access_token');
});
