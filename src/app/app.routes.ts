import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/welcome/welcome.component').then((m) => m.WelcomeComponent),
  },
  {
    path: 'play',
    loadComponent: () => import('./pages/play/play.component').then((m) => m.PlayComponent),
  },
  { path: '**', redirectTo: '' },
];
