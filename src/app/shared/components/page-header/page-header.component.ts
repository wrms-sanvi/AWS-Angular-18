import { Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
@Component({
  selector: 'app-page-header',
  templateUrl: './page-header.component.html',
  styleUrl: './page-header.component.scss',
})
export class PageHeaderComponent {
  routerEvents: any[] = [];
  hideHeader: boolean = false;
  formatTitle(value: string): string {
    if (!value) return '';
    return value
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }
  constructor(private router: Router) {
    this.router.events.subscribe((event: any) => {
      if (event instanceof NavigationEnd) {
        // console.log('routerEvents:', this.routerEvents);
        this.routerEvents = event.url.split('/').filter((e) => e != '');
        // console.log('routerEvents:', this.routerEvents);
      }
    });
  }
}
