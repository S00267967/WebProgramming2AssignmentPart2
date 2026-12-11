import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'albums', pathMatch: 'full' },
  {
    path: 'albums',
    title: 'Albums',
    loadComponent: () => import('./features/albums/pages/album-list/album-list').then((m) => m.AlbumList),
  },
  {
    path: 'albums/new',
    canActivate: [authGuard],
    title: 'New album',
    loadComponent: () => import('./features/albums/pages/album-form/album-form').then((m) => m.AlbumForm),
  },
  {
    path: 'albums/:id',
    title: 'Album details',
    loadComponent: () => import('./features/albums/pages/album-details/album-details').then((m) => m.AlbumDetails),
  },
  {
    path: 'albums/:id/edit',
    canActivate: [authGuard],
    title: 'Edit album',
    loadComponent: () => import('./features/albums/pages/album-form/album-form').then((m) => m.AlbumForm),
  },
  {
    path: 'artists',
    title: 'Artists',
    loadComponent: () => import('./features/artists/pages/artist-list/artist-list').then((m) => m.ArtistList),
  },
  {
    path: 'artists/new',
    canActivate: [authGuard],
    title: 'New artist',
    loadComponent: () => import('./features/artists/pages/artist-form/artist-form').then((m) => m.ArtistForm),
  },
  {
    path: 'artists/:id',
    title: 'Artist details',
    loadComponent: () => import('./features/artists/pages/artist-details/artist-details').then((m) => m.ArtistDetails),
  },
  {
    path: 'artists/:id/edit',
    canActivate: [authGuard],
    title: 'Edit artist',
    loadComponent: () => import('./features/artists/pages/artist-form/artist-form').then((m) => m.ArtistForm),
  },
  {
    path: 'login',
    title: 'Log in',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/pages/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    title: 'Register',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/pages/register/register').then((m) => m.Register),
  },
  { path: '**', redirectTo: 'albums' },
];
