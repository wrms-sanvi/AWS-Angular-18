import { Injectable, inject } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptorFn,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

// ✅ Angular 18 Functional Interceptor Approach (Recommended)
export const sessionExpireInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const toastr = inject(ToastrService);
  const modalService = inject(NgbModal);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 403) {
        handleSessionExpiry(router, toastr);
        return throwError(() => error);
      }

      if (error.status === 401) {
        handleUnauthorized(router, toastr);
        return throwError(() => error);
      }

      // Handle other errors
      return throwError(() => error);
    })
  );
};

// Helper function for session expiry
function handleSessionExpiry(router: Router, toastr: ToastrService): void {
  const source = localStorage.getItem('source');
  localStorage.clear();
  sessionStorage.clear();

  toastr.error(
    'Your session has expired. Please login again.',
    'Session Expired',
    {
      timeOut: 5000,
      positionClass: 'toast-top-right',
    }
  );

  setTimeout(() => {
    if (source === 'cropsecure') {
      window.location.href = 'https://secusense.in/users/login';
    } else {
      router.navigate(['auth/login']);
    }
  }, 2000);
}

// Helper function for unauthorized
function handleUnauthorized(router: Router, toastr: ToastrService): void {
  localStorage.clear();
  sessionStorage.clear();

  toastr.error('Unauthorized access. Please login again.', 'Unauthorized', {
    timeOut: 5000,
    positionClass: 'toast-top-right',
  });

  setTimeout(() => {
    router.navigate(['auth/login']);
  }, 2000);
}
