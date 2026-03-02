import { Routes } from '@angular/router';
import { UserListComponent } from './components/user-list/user-list.component';
import { SmileyComponent } from './components/smiley/smiley.component';

export const routes: Routes = [
  { path: '', component: UserListComponent },
  { path: 'smiley', component: SmileyComponent },
  { path: '**', redirectTo: '' },
];
