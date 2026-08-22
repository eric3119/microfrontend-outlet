import { Routes } from '@angular/router';
import { ShellViewportComponent } from './shell-viewport.component';

export const routes: Routes = [
  { path: '', component: ShellViewportComponent },
  { path: '**', redirectTo: '' }
];
