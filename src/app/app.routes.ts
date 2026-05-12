import { Routes } from '@angular/router';
import { authGuard } from './shared/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    canActivate: [authGuard(true)],
    loadComponent: () => import('./core/components/shell/shell').then((c) => c.Shell),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./core/components/student-list/student-list').then((c) => c.StudentList),
      },
      {
        path: 'staff',
        loadComponent: () =>
          import('./core/components/staff-list/staff-list').then((c) => c.StaffList),
      },
      {
        path: 'requests',
        loadComponent: () =>
          import('./core/components/request-list/request-list').then((c) => c.RequestList),
      },
      {
        path: 'stats',
        loadComponent: () => import('./core/components/stats/stats').then((c) => c.Stats),
      },
    ],
  },
  {
    path: 'login',
    canActivate: [authGuard(false)],
    loadComponent: () => import('./core/components/login/login').then((c) => c.Login),
  },
  {
    path: '**',
    pathMatch: 'full',
    redirectTo: '/',
  },
];
