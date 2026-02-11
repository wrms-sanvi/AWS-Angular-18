import { Component } from '@angular/core';
import { Route, Router } from '@angular/router';
import { MasterService } from '../../shared/services/master.service';
@Component({
  selector: 'app-commonnavigation',
  standalone: true,
  imports: [],
  templateUrl: './commonnavigation.component.html',
  styleUrl: './commonnavigation.component.scss'
})
export class CommonnavigationComponent {
  userlist: any = [];
  constructor(private router: Router, public masterService: MasterService) {

  }
  ngOnInit(): void {
    this.auto_login();

  }
  auto_login() {
    var string_full: any = window.location.href.split(window.location.host)
    console.log("string_full",string_full);
    var splitmongoid: any = window.location.href.split(window.location.host)[1].split("&data=")[1];
    const decodedmongoid = atob(splitmongoid);
    const queryString = string_full[1].split("?")[1];
    const params = new URLSearchParams(queryString);
    const token: any = params.get("q");
    const source: any = params.get("source");
    console.log("source ====",source);
    const path = decodeURIComponent(params.get("path") || "");
    console.log("path",path);
    var payload = token.split('.')[1];
    var token_data = JSON.parse(atob(payload))
    console.log("token_data ===",token_data);
    localStorage.setItem('path', path)
    localStorage.setItem('source', source)
    localStorage.setItem('Token', token)
    localStorage.setItem('UserType', token_data?.user_type);
    localStorage.setItem('AccessToken', token);
    localStorage.setItem('UserName', token_data?.name);
    localStorage.setItem('userId', token_data?.user_id);
    localStorage.setItem('group_mongo_id', decodedmongoid);
    localStorage.setItem('group_id', token_data?.group_id);
    localStorage.setItem('source', source);
    console.log("token_data.user_type ===",token_data.user_type);
    if(token_data.user_type == '6257ec972981e4dcb05852e3' || token_data.user_type =='64196045c21493f340af267d'){
      var redirect_url = '';
      redirect_url = path;
      console.log("redirect_url======",redirect_url);
      console.log("redirect_url",redirect_url)
      this.router.navigateByUrl(redirect_url);
     }
  }
}
