import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Observable } from 'rxjs';
import { map } from 'rxjs/internal/operators/map';
// import { environment } from 'src/';
// import { ApiConstant } from '../ApiConstant';
import { MasterService } from './master.service';
import { NavService } from './navservice';
import { environment } from '../../../environments/environment';
import { ApiConstant } from '../ApiConstant';

export interface UserDetails {
  UserType: string;
  id: string;
  username: string;
  user_type: string;
  user_id: string;
  user_type_id: string;
  group_code: string;
  expiry: number;
  iat: number;
  time: number;
}
interface TokenResponse {
  token: string;
}
export interface TokenPayload {
  user_id: string;
  password: string;
  // name?: string;
  ID: string;
  sync: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  isSpinner!: boolean;
  private token!: string;
  public users: string | undefined;
  public isRoutingFromInterceptor: boolean = false;
  // public webApiUrl = environment.webApiUrl;
  private loginRedirectUrl = '/';
  usersid: any;
  constructor(
    private http: HttpClient,
    private router: Router,
    public toast: ToastrService,
    public master_service: MasterService,
    private navService: NavService
  ) {}

  private saveToken(token: string): void {
    localStorage.setItem('AccessToken', token);
    this.token = token;
  }
  public currentUserType(): string | undefined {
    const user = this.getUserDetails();
    return user ? user.user_type_id : undefined;
  }

  private getToken(): string {
    if (!this.token) {
      this.token = localStorage.getItem('AccessToken')!;
    }
    return this.token;
  }

  public getUserDetails(): UserDetails | null {
    const token = this.getToken();

    let payload: any = '';
    if (token) {
      payload = token.split('.')[1];

      payload = payload ? window.atob(payload) : '';
      this.master_service.Getheader();

      return payload ? (JSON.parse(payload) as UserDetails) : null;
    } else {
      return null;
    }
  }

  public isLoggedIn(): boolean {
    //debugger;
    const user = this.getUserDetails();
    if (user) {
      if (user.time < Date.now() / 1000) {
        // window.localStorage.removeItem('AccessToken');
        const tokenpast = localStorage.getItem('AccessToken');
        //console.log('CurrToken:', tokenpast);

        window.localStorage.clear();
        // location.reload();
        this.toast.info('Session Expiry. Please Login!!');
        this.router.navigate(['/auth/login']);
        return false;
      } else {
        return user.time > Date.now() / 1000;
      }
    } else {
      return false;
    }
  }

  private request(
    method: 'post' | 'get',
    type: 'login' | 'register' | 'profile',
    user?: TokenPayload
  ): Observable<any> {
    let base;

    if (method === 'post') {
      base = this.http.post(environment.loginURL + `${type}`, user);
    } else {
      base = this.http.get(environment.loginURL + `${type}`, {
        headers: { Authorization: `Bearer ${this.getToken()}` },
      });
    }
    //console.log('base', base);

    const request = base.pipe(
      map((data: any) => {
        //debugger;
        //console.log('Response data:', data);

        if (data.loginRes[0].token) {
          //console.log('Token received:', data.loginRes[0].token);

          this.saveToken(data.loginRes[0].token);
        }
        return data;
      })
    );

    base.pipe();

    return request;
  }

  public login(user: TokenPayload): Observable<any> {
    return this.request('post', 'login', user);
  }

  public loginRedirect() {
    var loginRedirect = 'auth/login';
    const user = this.getUserDetails();
    const modules = localStorage.getItem('menu_array');
    let menuArray: any[] = [];

    try {
      menuArray = modules ? JSON.parse(modules) : [];
    } catch (e) {
      menuArray = [];
    }
    if (!user) {
      this.logout();
      return loginRedirect;
    }
    if (user.user_type == '1') {
      // alert('fgfg')
      loginRedirect = '/aws/aws-dashboard';
    } else if (user.user_type == '3' || user.user_type == '2') {
      const hasAwsArgDashboard = menuArray.some(
        (item) => item.controller_path === '/aws-arg/aws-dashboard'
      );
      loginRedirect = hasAwsArgDashboard
        ? '/aws-arg/aws-dashboard'
        : '/aws/aws-dashboard';
    } else {
      this.logout();
    }
    console.log('loginRedirect:', loginRedirect);
    return loginRedirect;
  }
  public logout(): void {
    this.token = '';
    const userId = localStorage.getItem('userId');
    var objuser = {
      user_id: userId!,
      sync: 'logout',
    };
    // console.log('objuser', objuser);
    const prevToken = localStorage.getItem('AccessToken');
    console.log('prevToken:', prevToken);
    window.localStorage.clear();
    this.master_service
      .post(`${environment.loginURL + ApiConstant.LOGOUT}`, objuser)
      .subscribe({
        next: (res: any) => {
          if (res.status === 'success') {
            this.router.navigateByUrl('/auth/login');
          } else {
            this.router.navigateByUrl('/auth/login');
            this.toast.error('Logout failed. Please try again.');
          }
        },
        error: (err: any) => {
          //console.error('Logout error:', err);
          // this.toast.error(
          //   err.error.message || 'Logout failed. Please try again.'
          // );
        },
      });
  }
}
