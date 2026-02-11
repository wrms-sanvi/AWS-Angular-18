import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { MasterService } from './master.service';
import { BehaviorSubject } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class ManagerService {
  // routingurl=environment.routingurl;

  private dashboardCurrencydata = new BehaviorSubject<any>(null);
  dashboardData$ = this.dashboardCurrencydata.asObservable();
  constructor(private http: HttpClient,public masterService: MasterService) { }
  post(sync:any){
    return this.http.post(environment.claimurl,  sync, this.masterService.requestOptionsforLevel);
  }
  DashboardClaim(sync:any) {
    return this.http.post(environment.claimurl,sync);
  }
  setDashboardData(data: any) {
    this.dashboardCurrencydata.next(data); 
  }
  
}
