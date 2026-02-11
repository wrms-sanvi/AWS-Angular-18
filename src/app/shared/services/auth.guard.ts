import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  CanActivateChild,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';

import { AuthenticationService } from './authentication.service';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate, CanActivateChild {
  constructor(private auth: AuthenticationService, private router: Router) {}
  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    if (!this.auth.isLoggedIn()) {
      this.router.navigateByUrl('/auth/login');
      return false;
    }
    const currentUser = this.auth.getUserDetails();
    if (currentUser?.user_type) {
      if (
        route.data['roles'] &&
        route.data['roles'].indexOf(currentUser.user_type) === -1
      ) {
        this.router.navigateByUrl('/auth/login');
        return false;
      }
    }
    const currentPath = state.url.substring(1);
    const menuArray = localStorage.getItem('menu_array');
    if (currentPath !== 'aws/aws-dashboard' && menuArray) {
      if (!this.hasPermissionForRoute(currentPath)) {
        this.router.navigate(['unauthorized']);

        return false;
      }
    }
    return true;
  }
  private hasPermissionForRoute(routePath: string): boolean {
    try {
      // debugger;
      const menuArray = localStorage.getItem('menu_array');
      if (!menuArray) {
        return false;
      }

      const userPermissions = JSON.parse(menuArray);

      // Check if the route path matches any controller_path in user permissions
      return userPermissions.some((permission: any) => {
        // debugger;
        // Remove leading slash and convert to match route format
        const controllerPath = permission.controller_path.replace(/^\/+/, '');
        const normalizedRoutePath = routePath.replace(/^\/+/, '');

        return (
          controllerPath === normalizedRoutePath ||
          controllerPath.includes(normalizedRoutePath) ||
          normalizedRoutePath.includes(controllerPath)
        );
      });
    } catch (error) {
      console.error('Error checking permissions:', error);
      return false;
    }
  }
  canActivateChild(route: ActivatedRouteSnapshot) {
    console.log('From auth guard', this.auth.isLoggedIn());

    if (!this.auth.isLoggedIn()) {
      this.router.navigateByUrl('/auth/login');
      return false;
    }
    const currentUser = this.auth.currentUserType;
    if (
      route.data['roles'] &&
      route.data['roles'].indexOf(currentUser) === -1
    ) {
      return true;
    }
    this.router.navigateByUrl('/auth/login');
    return false;
  }
}
