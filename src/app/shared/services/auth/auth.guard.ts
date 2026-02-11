import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  debugger;
  const router = inject(Router);
  const loggedUserData = localStorage.getItem('loginUser');
  if (loggedUserData !== null) {
    return true;
  } else {
    router.navigateByUrl('auth/login');
    return false;
  }
};
