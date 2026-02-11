import { Component, OnInit, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import {
  AuthenticationService,
  TokenPayload,
} from '../../shared/services/authentication.service';
import { UsersService } from '../../shared/services/users.service';
import { MasterService } from '../../shared/services/master.service';
import { RouterModule } from '@angular/router';
declare var $: any;
declare const window: any;

@Component({
  selector: 'app-front-footer',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './front-footer.component.html',
  styleUrl: './front-footer.component.scss',
})
export class FrontFooterComponent implements OnInit {
  mail: any;
  message: any;
  errorObject = {
    mail: false,
  };
  constructor(
    private modalService: NgbModal,
    private router: Router,
    private auth: AuthenticationService,
    public toast: ToastrService,
    public userservice: UsersService,
    private service: MasterService
  ) {}

  ngOnInit(): void {}
  @ViewChild('formcontent') formcontentdiv: any;
  ScrollIntoView(formcontentdiv: any) {
    $('.contact_us_btn').click();
    // const elem = formcontentdiv.nativeElement;
    // //alert(elem.value());
    // elem.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  getmail(e: any) {
    this.mail = e.value;
    this.errorObject.mail = !e.value;
    console.log('mail ==', this.mail);
  }
  empty() {
    $('#inputmail').val('');
    this.mail = '';
  }
  getemail() {
    if (!this.mail) {
      this.errorObject.mail = this.mail ? false : true;
    } else {
      debugger;
      var data = {
        email: this.mail,
      };
      const endpoint = 'save_contactus';
      this.service.post(endpoint, data).subscribe((res: any) => {
        if (res.status == 'success') {
          this.message = 'Request Submitted';
          //  this.toast.success(res.message);
        }
        if (this.message != '') {
          setTimeout(() => {
            this.message = '';
          }, 5000);
        }
        console.log('message tfgtfg', this.message);
      });
      this.empty();
    }
  }
}
