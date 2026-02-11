import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  http = inject(HttpClient);
  router = inject(Router);
  constructor() {}

  logIn(userObj: FormGroup<any>) {
    this.http
      .post(
        'https://webapi.securisk.ai/RiskmanagementApiV2/getRiskSync',
        userObj.value
      )
      .subscribe((res: any) => {
        if (res.status === 'success') {
          // Handle the "User Already LoggedIn" case
          if (res.message === 'User Already LoggedIn') {
            alert('You are already logged in');
            // Optionally, redirect to the dashboard or another page if desired
            this.router.navigateByUrl('sales');
            // console.log(res.loginRes[0].group_id);
            localStorage.setItem('loginUser', JSON.stringify(res.loginRes));
          } else if (res.result) {
            alert('Login Success');
            localStorage.setItem('loginUser', JSON.stringify(res.loginRes));
            this.router.navigateByUrl('sales');
          }
        } else {
          alert('Login failed: Invalid status');
        }
        console.log(res);
      });
  }
}
