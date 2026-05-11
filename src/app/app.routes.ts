import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./core/components/student-list/student-list').then((c) => c.StudentList),
  },
  {
    path: 'staff',
    loadComponent: () => import('./core/components/staff-list/staff-list').then((c) => c.StaffList),
  },
  {
    path: 'requests',
    loadComponent: () =>
      import('./core/components/request-list/request-list').then((c) => c.RequestList),
  },
  {
    path: '**',
    pathMatch: 'full',
    redirectTo: '/',
  },
];
