import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./core/components/home/home').then((c) => c.Home),
  },
  {
    path: 'staff',
    loadComponent: () => import('./core/components/staff-list/staff-list').then((c) => c.StaffList),
  },
  {
    path: 'students',
    loadComponent: () =>
      import('./core/components/student-list/student-list').then((c) => c.StudentList),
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
