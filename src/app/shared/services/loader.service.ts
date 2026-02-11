// src/app/services/loader.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LoaderService {
  private loadingSubject = new BehaviorSubject<boolean>(false);
  isLoading$ = this.loadingSubject.asObservable();

  show() {
    setTimeout(() => {
      this.loadingSubject.next(true);
    });
  }

  hide() {
    setTimeout(() => {
      this.loadingSubject.next(false);
    });
  }
}
