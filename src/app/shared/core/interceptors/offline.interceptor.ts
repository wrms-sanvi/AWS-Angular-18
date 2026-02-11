import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { throwError } from 'rxjs';
import { LoaderService } from '../../../shared/services/loader.service';
import { inject } from '@angular/core';
export const offlineInterceptor: HttpInterceptorFn = (req, next) => {
  const loaderService = inject(LoaderService);

  if (!navigator.onLine) {
    loaderService.hide(); // hide loader when offline
    return throwError(
      () =>
        new HttpErrorResponse({
          error: 'No Internet Connection',
          status: 0,
          statusText: 'Offline',
        }),
    );
  }

  return next(req);
};
