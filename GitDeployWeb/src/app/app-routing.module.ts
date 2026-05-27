import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AuthGuard } from './core/guards/auth.guard';
import { AuthContactNoteGuard } from './core/guards/auth-contact-note.guard';

const appRoutes: Routes = [
  {
    path: 'home',
    loadChildren: () => import('./features/home/home.module').then(m => m.HomeModule),
    //canActivate: [AuthGuard]
  },
  {
    path: 'login',
    loadChildren: () => import('./features/login/login.module').then(m => m.LoginModule),
    //canActivate: [AuthGuard]
  },
  {
    path: 'deploySp',
    loadChildren: () => import('./features/deploy-sp/deploy-sp.module').then(m => m.DeploySpModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'HistoryPublishedLog',
    loadChildren: () => import('./features/history-published-log/history-published-log.module').then(m => m.HistoryPublishedLogModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'BatchProcess',
    loadChildren: () => import('./features/batch-process/batch-process.module').then(m => m.BatchProcessPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'PathConfig',
    loadChildren: () => import('./features/path-config/path-config.module').then(m => m.PathConfigPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'UserList',
    loadChildren: () => import('./features/user-list/user-list.module').then(m => m.UserListModule),
    canActivate: [AuthGuard]
  },
  // {
  //   path: 'collections',
  //   loadChildren: () => import('./features/collection/collection.module').then(m => m.CollectionModule),
  //   canActivate: [AuthGuard]
  // },
  {
    path: 'dashboard',
    loadChildren: () => import('./features/dashboard/dashboard.module').then(m => m.DashboardModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'infomation',
    loadChildren: () => import('./features/account-infomation/account-infomation.module').then(m => m.AccountInfomationModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'contact-note-information',
    loadChildren: () => import('./features/contact-note-info/contact-note-info.module').then(m => m.ContactNoteInfoModule),
    canActivate: [AuthContactNoteGuard]
  },
  {
    path: 'contact-note-detail',
    loadChildren: () => import('./features/contact-note-detail/contact-note-detail.module').then(m => m.ContactNoteDetailModule),
    canActivate: [AuthContactNoteGuard]
  },
  // {
  //   path: '#closeWebview',
  //   loadChildren: () => import('./features/collection/collection.module').then(m => m.CollectionModule),
  //   canActivate: [AuthGuard]
  // },
  {
    path: '404',
    loadChildren: () => import('./features/page-not-found/page-not-found.module').then(m => m.PageNotFoundModule),
    //canActivate: [AuthGuard]
  },
  {
    path: 'systemClose',
    loadChildren: () => import('./features/page-system-close/page-system-close.module').then(m => m.PageSystemCloseModule),
  },
  //{ path: '', redirectTo: 'collections', pathMatch: 'full' },
  {
      path: '' , 
      redirectTo: 'collections' , 
      pathMatch: 'full' ,
  },
  {
    path: '**',
    redirectTo: '404',
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(appRoutes)
  ],
  exports: [RouterModule],
  providers: []
})
export class AppRoutingModule { }
