import { Component, OnInit, signal } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import $ from 'jquery';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../shared/shared.module';
import {
  AuthenticationService,
  TokenPayload,
} from '../../shared/services/authentication.service';
import { ApiConstant } from '../../shared/ApiConstant';
import { NavService } from '../../shared/services/navservice';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    CommonModule,
    SharedModule,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent implements OnInit {
  isLoading = signal<boolean>(false);
  loginForm!: FormGroup;
  showPassword = false;
  toggleClass = 'fa fa-eye';
  error = '';
  constructor(
    private fb: FormBuilder,
    private auth: AuthenticationService,
    private router: Router,
    public toast: ToastrService,
    private navService: NavService
  ) {
    this.loginForm = this.fb.group({
      ID: ['wrms-001'],
      username: ['sanvi', Validators.required],
      password: ['sanvi@2025', Validators.required],
    });
  }
  toggleVisibility() {
    this.showPassword = !this.showPassword;
    this.toggleClass = this.showPassword ? 'fa fa-eye-slash' : 'fa fa-eye';
  }

  ngOnInit(): void {}
  Login() {
    debugger;
    this.isLoading.set(true);
    if (this.auth.isLoggedIn()) {
      this.auth.logout();
    }
    const payload: TokenPayload = {
      user_id: this.loginForm.value.username,
      password: this.loginForm.value.password,
      ID: this.loginForm.value.ID,
      sync: ApiConstant.Login,
    };
    this.auth.login(payload).subscribe(
      (resp: any) => {
        // console.log(resp);
        if (resp.status == 'success') {
          localStorage.setItem('UserType', resp.loginRes[0]?.usertype_id);
          localStorage.setItem('AccessToken', resp.loginRes[0]?.token);
          localStorage.setItem('UserName', resp.loginRes[0]?.name);
          localStorage.setItem('userId', resp.loginRes[0]?.user_id);
          localStorage.setItem(
            'menu_array',
            JSON.stringify(resp.loginRes[0]?.module)
          );
          this.navService.refreshMenuItems();
          this.router.navigateByUrl(this.auth.loginRedirect());
        } else {
          this.error = resp.message + '! Invalid email and password.';
          this.toast.error(resp.message);
        }
        this.isLoading.set(false);
      },
      (err) => {
        console.error(err);
        this.toast.warning(err?.error?.message || 'Network Issues!!');
        this.isLoading.set(false);
      }
    );
  }
}
