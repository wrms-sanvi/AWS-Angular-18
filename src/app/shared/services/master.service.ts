import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../src/environments/environment';
declare var $: any;
@Injectable({
  providedIn: 'root',
})
export class MasterService {
  requestOptions: any;
  access_token: any;

  constructor(private http: HttpClient) {}
  Getheader() {
    var access_token = localStorage.getItem('AccessToken');
    if (access_token !== '') {
      const headers_str = {
        Authorization: `Bearer ${access_token}`,
      };
      const headers = new HttpHeaders(headers_str);
      this.requestOptions = { headers: headers };
    }
  }
  post(endpoint: string, payload: any) {
    return this.http.post(endpoint, payload, this.requestOptions);
  }
  private prepareHeaders(): void {
    const access_token = localStorage.getItem('AccessToken') || '';
    const headersObj: any = {};
    if (access_token) {
      headersObj.Authorization = `Bearer ${access_token}`;
    }
    // add other default headers if you need (content-type usually handled by Angular)
    this.requestOptions = { headers: new HttpHeaders(headersObj) };
  }
  apiPost(pathOrUrl: string, payload: any) {
    this.prepareHeaders();
    const url = pathOrUrl.startsWith('http')
      ? pathOrUrl
      : `${environment.awsApiUrl}/${pathOrUrl.replace(/^\/+/, '')}`;
    return this.http.post(url, payload, this.requestOptions);
  }
  apiPostWeb(pathOrUrl: string, payload: any) {
    this.prepareHeaders();
    const url = pathOrUrl.startsWith('http')
      ? pathOrUrl
      : `${environment.awsApiUrlWeb}/${pathOrUrl.replace(/^\/+/, '')}`;
    return this.http.post(url, payload, this.requestOptions);
  }
  apiPostAIMgmt(payload: any) {
    this.prepareHeaders();
    const url = environment.loginURL.replace(/\/$/, ''); // Remove trailing slash
    return this.http.post(url, payload, this.requestOptions);
  }
}
