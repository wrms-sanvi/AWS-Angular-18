import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

import { MasterService } from '../services/master.service';

const EXCEL_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
const EXCEL_EXTENSION = '.xlsx';
declare var $: any;
@Injectable({
  providedIn: 'root',
})
export class UsersService {
  public isSpinner: boolean = false;

  constructor(
    private http: HttpClient,
    private router: Router,
    public masterService: MasterService
  ) {}

  indexTableArr = {
    '61f3bfb10c4cec3efaf2b1d8': {
      indextype: {
        single: ['Max single Day RF (mm)', 'Index/Sum Rainy days (days)'],
        aggregate: ['Index/Sum RF (mm)'],
        'consecutive-aggregate': [
          'Index/Max consecutive-aggregate days RF (mm)',
          'No. of Event ( no. of spells >= strike 1): Excess Rainfall',
        ],
        consecutive: [
          'Max single Day RF (mm)',
          //"Index/Max consecutive Rainy days (days)",
          'No. of Event ( no. of spells >= strike 1): Excess Rainfall',
        ],
      },
    },

    '61f3c05e0c4cec3efaf2b1d9': {
      indextype: {
        single: ['Index/Sum dry days (days)'],
        aggregate: ['Index/Sum RF (mm)'],
        'consecutive-aggregate': [
          'Index/Max consecutive-aggregate days RF (mm)',
          'No. of Event ( no. of spells >= strike 1): Deficit Rainfall',
        ],
        consecutive: [
          'Max single Day RF (mm)',
          // "Index/Max consecutive dry days (days)",
          'No. of Event ( no. of spells >= strike 1): Deficit Rainfall',
        ],
      },
    },
    '61f3c0c30c4cec3efaf2b1da': {
      indextype: {
        '639ac80c364d11972f1a4a69': {
          indexcategory: {
            single: [
              'Max single Day temp (deg celcius)',
              'Index/ Sum Hot days (days)',
            ],
            'deg-days': ['Index/Sum deviation temp'],

            consecutive: [
              'Index/Max consecutive Hot days (days)',
              'Max single Day temp (deg celcius)',
            ],
          },
        },
        '639ac80e364d11972f1a4a6a': {
          indexcategory: {
            single: ['Index/ Sum Cold days (days)'],
            'deg-days': ['Index/Sum deviation temp'],

            consecutive: [
              'Index/Max consecutive Cold days (days)',
              'Max single Day temp (deg celcius)',
            ],
          },
        },
        '63e1ebf3f90f2e439d91256a': {
          indexcategory: {
            single: [
              'Max single Day temp (deg celcius)',
              'Index/ Sum Hot/Cold days (days)',
            ],
            'deg-days': ['Index/Sum deviation temp'],

            consecutive: [
              'Index/Max consecutive Hot/Cold days (days)',
              'Max single Day temp (deg celcius)',
            ],
          },
        },
      },
    },
    //  '61f3c0c30c4cec3efaf2b1da':{
    //   indextype: {
    //     'single': [

    //       "Max single Day temp (deg celcius)",
    //       "Index/ Sum Hot/Cold days (days)",
    //     ],
    //     'deg-days': [
    //       "Index/Sum deviation temp"
    //     ],

    //     'consecutive': [
    //       "Index/Max consecutive Hot/Cold days (days)",
    //       "Max single Day temp (deg celcius) "
    //     ]
    //   },
    // },
    '62ff2f41f9e04d474f01c9f4': {
      indextype: {
        raw: [
          // "Total WindSpeed (km/hr)",
          'Max single Day Wind Speed (km/hr)',
          'No. of Events: Cyclone',
        ],
        'interpolated ': [
          'Max single Day Wind Speed (km/hr)',
          // "Total WindSpeed (km/hr)",
          'No. of Events: Cyclone',
        ],
      },
    },
  };
  post(sync: any) {
    var userid: any = localStorage.getItem('userId');
    if (sync instanceof FormData) {
      sync.append('token', userid);
    } else {
      sync.token = userid;
    }
    return this.http.post(
      environment.webApiUrl,
      sync,
      this.masterService.requestOptions
    );
  }

  lat_lng(sync: any) {
    return this.http.post('http://3.229.113.54/api/gfsapi/getLatLong', sync);
  }

  // list(sync:any){
  //   return this.http.post("http://rp.secutrak.in/api/weightage/", sync);
  // }
}
