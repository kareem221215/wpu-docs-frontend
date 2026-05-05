import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./core/components/home/home').then((c) => c.Home),
  },
  {
    path: 'staff',
    loadComponent: () => import('./core/components/staff/staff').then((c) => c.Staff),
  },
  {
    path: '**',
    pathMatch: 'full',
    redirectTo: '/',
  },
];
