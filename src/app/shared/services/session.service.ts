import { Injectable, NgZone } from '@angular/core';
import { Router } from '@angular/router';
import { AuthenticationService } from './authentication.service';
import { ToastService } from '../../components/uielements/toasts/toast.service';
import { MasterService } from './master.service';
@Injectable({ providedIn: 'root' })
export class SessionService {
  private timeout: any;
  // private readonly idleTime = 15 * 60 * 1000; // 15 minutes
  private token: any = localStorage.getItem('AccessToken');
  private user: any;
  constructor(
    private router: Router,
    private ngZone: NgZone,
    private authenticationService: AuthenticationService,
    private toast: ToastService,
    private masterService: MasterService
  ) {
    this.setupListeners();
    this.resetTimer(); // Start the timer
    // this.getUserDetails();
  }

  private setupListeners(): void {
    ['click', 'mousemove', 'keydown', 'scroll'].forEach((event) => {
      document.addEventListener(event, () => this.resetTimer());
    });
  }
  private resetTimer(): void {
    this.user = this.authenticationService.getUserDetails();
    // debugger;
    console.log('User', this.user.time);
    const nowInSeconds = Date.now() / 1000;
    const nowInMinutes = nowInSeconds / 60;
    const timeLeft = this.user?.time - nowInSeconds;
    const tokeninMinutes = this.user?.time / 60;
    if (!this.user || !this.user.time) {
      console.warn('User time not found. Logging out for safety.');
      this.authenticationService.logout();
      return;
    }
    if (timeLeft <= 6 && timeLeft > 0) {
      //this.masterService.post2('extend').subscribe((res) => {});
    }

    // console.log('Time left:', timeLeft);
    // console.log('Token time in minutes:', tokeninMinutes);
    // console.log('Current time in minutes', nowInMinutes);
  }
  // private resetTimer(): void {
  //   this.user = this.authenticationService.getUserDetails();
  //   console.log('User', this.user.time);
  //   const nowInSeconds = Date.now() / 1000;
  //   const nowInMinutes = nowInSeconds / 60;
  //   const timeLeft = (this.user?.time - nowInSeconds) / 100;

  //   // Always clear previous timeout and set a new one for the remaining time
  //   clearTimeout(this.timeout);

  //   if (timeLeft > 0) {
  //     this.timeout = setTimeout(() => {
  //       this.authenticationService.logout();
  //     }, timeLeft * 1000); // Schedule logout after the remaining time
  //     console.log(`Logout scheduled in ${timeLeft} seconds.`);
  //   } else {
  //     // If already expired, logout immediately
  //     this.authenticationService.logout();
  //   }

  //   console.log('Time left:', timeLeft);
  //   console.log('Token expiry time:', this.user?.time);
  //   console.log('Current time:', nowInSeconds);
  // }

  // private resetTimer(): void {
  //   this.user = this.authenticationService.getUserDetails();
  //   const nowInSeconds = Date.now() / 1000;
  //   const tokenExpiry = this.user?.time;

  //   if (!tokenExpiry) {
  //     console.warn('Token expiry not found, logging out for safety.');
  //     this.authenticationService.logout();
  //     return;
  //   }

  //   const timeLeft = tokenExpiry - nowInSeconds;

  //   // If token is expired
  //   if (timeLeft <= 0) {
  //     console.log('Token expired. Logging out...');
  //     this.authenticationService.logout();
  //     return;
  //   }

  //   // If token is about to expire within the next minute
  //   if (timeLeft <= 60) {
  //     console.log('Token is expiring soon. Extending session...');

  //     // Extend the expiry time (e.g., double it)
  //     const newExpiryTime =
  //       nowInSeconds + (tokenExpiry - (tokenExpiry - nowInSeconds)) * 2;

  //     // Update token in user details and localStorage (simulate renewal)
  //     this.user.time = newExpiryTime;
  //     this.token = localStorage.getItem('AccessToken');
  //     localStorage.setItem('user', JSON.stringify(this.user)); // assuming user is stored like this

  //     console.log('New expiry time:', newExpiryTime);
  //   }

  //   // Clear any previous logout timer
  //   clearTimeout(this.timeout);

  //   // Set logout timer for the remaining (updated) time
  //   const updatedTimeLeft = this.user.time - nowInSeconds;
  //   this.timeout = setTimeout(() => {
  //     this.authenticationService.logout();
  //   }, updatedTimeLeft * 1000);

  //   console.log('Logout scheduled in:', updatedTimeLeft, 'seconds');
  // }
  // private resetTimer(): void {
  //   // Clear the previous logout timer if it exists
  //   if (this.timeout) {
  //     clearTimeout(this.timeout);
  //   }

  //   // Get user details (assumes JWT contains an 'exp' field as `user.time`)
  //   this.user = this.authenticationService.getUserDetails();
  //   // console.log(this.user);

  //   if (!this.user || !this.user.time) {
  //     console.warn('User time not found. Logging out for safety.');
  //     this.authenticationService.logout();
  //     return;
  //   }

  //   const currentTime = Math.floor(Date.now() / 1000); // current time in seconds
  //   let tokenExpiryTime = this.user.time;

  //   // If token already expired, log the user out
  //   if (currentTime >= tokenExpiryTime) {
  //     this.authenticationService.logout();
  //     return;
  //   }
  //   // console.log('Current Time', currentTime / 6000);
  //   // console.log('Token Expiry Time', tokenExpiryTime / 6000);
  //   // else{}
  //   // 🟢 Extend session — e.g., add 15 minutes to current time
  //   const sessionExtensionInSeconds = 1 * 60; // 15 minutes
  //   const newExpiryTime = currentTime + sessionExtensionInSeconds;
  //   // console.log('Session Extension', sessionExtensionInSeconds / 60);
  //   const expiryDate = new Date(newExpiryTime * 1000); // Convert to milliseconds
  //   const currentDate = new Date(currentTime * 1000); // Convert to milliseconds
  //   console.log('Current Time:', currentDate.toLocaleString());
  //   console.log('New Expiry Time:', expiryDate.toLocaleString());

  //   // Update this.user.time with new expiry time
  //   this.user.time = newExpiryTime;

  //   // 🔄 Persist updated user object in localStorage if needed
  //   // localStorage.setItem('AccessToken', this.user.time);
  //   // console.log('User', this.user);

  //   // ⏳ Set timeout for logout at new expiry
  //   const remainingTime = (newExpiryTime - currentTime) * 1000; // convert to ms
  //   debugger;
  //   this.timeout = setTimeout(() => {
  //     this.authenticationService.logout();
  //     this.toast.show('Session expired. Please log in again.', 'error');
  //   }, remainingTime);
  // }

  logout(): void {
    // Clear local/session storage or tokens
    sessionStorage.clear();
    localStorage.clear();
    console.log('Logout');

    // Redirect to login
    this.ngZone.run(() => this.router.navigate(['/login']));
  }
}
