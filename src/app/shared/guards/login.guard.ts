import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

@Injectable({
  providedIn: 'root',
})
export class LoginGuard implements CanActivate {
  constructor(
    private authService: AuthenticationService,
    private router: Router
  ) {}

  canActivate(): boolean {
    if (this.authService.isRoutingFromInterceptor) {
      this.authService.isRoutingFromInterceptor = false;
      return true;
    }
    if (this.authService.isLoggedIn()) {
      this.router.navigateByUrl(this.authService.loginRedirect());
      return false;
    } else {
      return true;
    }
  }
}
