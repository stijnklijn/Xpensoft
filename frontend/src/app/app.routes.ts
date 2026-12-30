import { Routes } from '@angular/router';
import { GuestLayout } from './core/layout/guest-layout';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'register' },
  {
    path: '',
    component: GuestLayout,
    children: [
      {
        path: 'register',
        title: 'users.register.title',
        loadComponent: () => import('./features/users/register/register').then((m) => m.Register),
      },
    ],
  },
];
