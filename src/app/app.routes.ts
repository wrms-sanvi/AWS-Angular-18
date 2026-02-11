import { Routes } from '@angular/router';
import { MainLayoutComponent } from './shared/layouts/main-layout/main-layout.component';
import { AuthenticationLayoutComponent } from './shared/layouts/authentication-layout/authentication-layout.component';
import { authen } from './shared/routes/auth.routes';
import { full_content } from './shared/routes/full-content-router.route';
import { LoginComponent } from './authentication/login/login.component';
import { LoginGuard } from './shared/guards/login.guard';
import { UnauthorizedComponent } from './authentication/unauthorized/unauthorized.component';
import { AuthGuard } from './shared/services/auth.guard';
export const routes: Routes = [
  { path: '', component: LoginComponent, canActivate: [LoginGuard] },
  {
    path: 'auth/login',
    component: LoginComponent, // Direct component instead of redirect
    pathMatch: 'full',
    // canActivate: [LoginGuard],
    redirectTo: '',
  },
  {
    path: '',
    component: MainLayoutComponent,
    children: full_content,
    // canActivate: [AuthGuard],
  },
  {
    path: 'home',
    loadComponent: () =>
      import('../app/authentication/login/login.component').then(
        (m) => m.LoginComponent
      ),
  },
  {
    path: 'unauthorized',
    component: UnauthorizedComponent,
  },
  { path: '', component: AuthenticationLayoutComponent, children: authen },
  { path: '**', redirectTo: '/error/error404', pathMatch: 'full' },
];
