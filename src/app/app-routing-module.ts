import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HeroesList } from './heroes/heroes-list/heroes-list';

const routes: Routes = [
  { path: '', component: HeroesList, title: 'Héroes de Dragon Ball' },
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
