import { AuthenticationService } from '../../services/authentication.service';
import { LoaderService } from '../../services/loader.service';

import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError, finalize, EMPTY } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const loaderService = inject(LoaderService);
  const toast = inject(ToastrService);
  const router = inject(Router);
  const authService = inject(AuthenticationService);

  let sessionExpiredHandled = false;

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 403 && !sessionExpiredHandled) {
        sessionExpiredHandled = true;
        loaderService.hide();
        toast.info('Session expired. Please login again.');
        authService.isRoutingFromInterceptor = true;
        router.navigateByUrl('');
        window.localStorage.clear();

        return EMPTY;
      }
      // For 403, suppress further error toasts by returning EMPTY
      if (error.status === 403) {
        return throwError(() => null); // or return EMPTY;
      }
      return throwError(() => error);
    }),
    finalize(() => {
      loaderService.hide();
    }),
  );
};
