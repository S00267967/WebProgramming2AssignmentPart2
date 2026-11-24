import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'albums', pathMatch: 'full' },
  {
    path: 'albums',
    title: 'Albums',
    loadComponent: () => import('./features/albums/pages/album-list/album-list').then((m) => m.AlbumList),
  },
  {
    path: 'albums/new',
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
    title: 'Edit artist',
    loadComponent: () => import('./features/artists/pages/artist-form/artist-form').then((m) => m.ArtistForm),
  },
  { path: '**', redirectTo: 'albums' },
];
