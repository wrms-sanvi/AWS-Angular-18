import {
  ApplicationConfig,
  importProvidersFrom,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter, RouterOutlet } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { routes } from './app.routes';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { CalendarModule, DateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import { FlatpickrModule } from 'angularx-flatpickr';
import { MaterialModuleModule } from './material-module/material-module.module';
import { ToastrModule } from 'ngx-toastr';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './shared/core/interceptors/auth.interceptor';
import { provideAnimations } from '@angular/platform-browser/animations';
import { sessionExpireInterceptor } from './shared/core/interceptors/SessionExpireInterceptor.interceptor';
import { offlineInterceptor } from './shared/core/interceptors/offline.interceptor';
export const appConfig: ApplicationConfig = {
  providers: [
    provideAnimations(),
    provideCharts(withDefaultRegisterables()), // ✅ needed for Chart.js v4
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    RouterOutlet,
    provideHttpClient(
      withInterceptors([
        offlineInterceptor,
        authInterceptor,
        sessionExpireInterceptor,
      ]),
    ),
    provideCharts(withDefaultRegisterables()),
    MaterialModuleModule,
    // test
    importProvidersFrom(
      BrowserAnimationsModule,
      FlatpickrModule.forRoot(),
      CalendarModule.forRoot({
        provide: DateAdapter,
        useFactory: adapterFactory,
      }),

      ToastrModule.forRoot({
        timeOut: 15000, // 15 seconds
        closeButton: true,
        progressBar: true,
      }),
    ),
  ],
};
