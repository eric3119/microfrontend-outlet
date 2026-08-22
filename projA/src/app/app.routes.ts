import { Routes } from '@angular/router';
import { isDevMode } from '@angular/core';
import { MeuModuloComponent } from './features/meu-modulo.component';

export const routes: Routes = [
  { path: 'meuiframe2', component: MeuModuloComponent },
  {
    path: '',
    pathMatch: 'full',
    canActivate: [
      () => {
        const isInsideIframe = window.self !== window.top;
        if (!isInsideIframe && isDevMode()) {
          const shellUrl = 'https://app-staging.empresa.com';
          const targetMfe = encodeURIComponent(`${window.location.origin}/meuiframe2`);
          window.location.href = `${shellUrl}?dev_mfe_url=${targetMfe}`;
          return false;
        }
        return true;
      }
    ],
    children: []
  }
];
