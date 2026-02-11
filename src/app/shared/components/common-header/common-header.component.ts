import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { NavService } from '../../../core/services/nav';
// import { NavService } from '../../services/navservice';

// Define a type for our breadcrumb links for type safety
export interface Breadcrumb {
  label: string;
  url: string;
}
@Component({
  selector: 'app-common-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './common-header.component.html',
  styleUrl: './common-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommonHeaderComponent {
  constructor(public navService: NavService) {}
  // constructor(private cdr: ChangeDetectorRef,  private activatedRoute: ActivatedRoute,private router: Router,
  //   public elementRef: ElementRef,private appStateService: AppStateService, public navServices: NavService,){
  // }
  // The main title for the page, passed in from the parent
  // @Input({ required: true }) title!: string;
  title = input.required<string>();
  // The breadcrumb trail, also passed in from the parent
  // @Input({ required: true }) breadcrumbs!: Breadcrumb[];
  breadcrumbs = input.required<Breadcrumb[]>();

  //  togglesidebar() {
  //   console.log("hii");
  //     this.navService.toggleSidebar();
  //     console.log(this.navService.isSidebarCollapsed$,"header");

  //   let html = this.elementRef.nativeElement.ownerDocument.documentElement;

  //   if (html?.getAttribute('data-toggled') == 'true') {
  //     document.querySelector('html')?.getAttribute('data-toggled') ==
  //       'icon-overlay-close';
  //   }
  //   else if (html?.getAttribute('data-nav-style') == 'menu-click') {
  //     html?.setAttribute(
  //       'data-toggled',
  //       html?.getAttribute('data-toggled') == 'menu-click-closed'
  //         ? ''
  //         : 'menu-click-closed'
  //     );
  //   } else if (html?.getAttribute('data-nav-style') == 'menu-hover') {
  //     html?.setAttribute(
  //       'data-toggled',
  //       html?.getAttribute('data-toggled') == 'menu-hover-closed'
  //         ? ''
  //         : 'menu-hover-closed'
  //     );
  //   } else if (html?.getAttribute('data-nav-style') == 'icon-click') {
  //     html?.setAttribute(
  //       'data-toggled',
  //       html?.getAttribute('data-toggled') == 'icon-click-closed'
  //         ? ''
  //         : 'icon-click-closed'
  //     );
  //   } else if (html?.getAttribute('data-nav-style') == 'icon-hover') {
  //     html?.setAttribute(
  //       'data-toggled',
  //       html?.getAttribute('data-toggled') == 'icon-hover-closed'
  //         ? ''
  //         : 'icon-hover-closed'
  //     );
  //   }
  //   else if (html?.getAttribute('data-vertical-style') == 'overlay') {
  //     html?.setAttribute(
  //       'data-vertical-style','overlay'
  //     );
  //     html?.setAttribute(
  //       'data-toggled', html?.getAttribute('data-toggled') == 'icon-overlay-close'
  //       ? ''
  //       : 'icon-overlay-close'
  //     );
  //   } else if (html?.getAttribute('data-vertical-style')  == 'overlay') {
  //     document.querySelector('html')?.getAttribute('data-toggled') != null
  //       ? document.querySelector('html')?.removeAttribute('data-toggled')
  //       : document
  //           .querySelector('html')
  //           ?.setAttribute('data-toggled', 'icon-overlay-close');
  //   } else if (html?.getAttribute('data-vertical-style') == 'closed') {
  //     html?.setAttribute(
  //       'data-toggled',
  //       html?.getAttribute('data-toggled') == 'close-menu-close'
  //         ? ''
  //         : 'close-menu-close'
  //     );
  //   } else if (html?.getAttribute('data-vertical-style') == 'icontext') {
  //     html?.setAttribute(
  //       'data-toggled',
  //       html?.getAttribute('data-toggled') == 'icon-text-close'
  //         ? ''
  //         : 'icon-text-close'
  //     );
  //   } else if (html?.getAttribute('data-vertical-style') == 'detached') {
  //     html?.setAttribute(
  //       'data-toggled',
  //       html?.getAttribute('data-toggled') == 'detached-close'
  //         ? ''
  //         : 'detached-close'
  //     );
  //   }else if (html?.getAttribute('data-vertical-style') == 'doublemenu') {
  //     html?.setAttribute('data-toggled', html?.getAttribute('data-toggled') == 'double-menu-close' && document.querySelector(".slide.open")?.classList.contains("has-sub") && document.querySelector('.double-menu-active') ? 'double-menu-open': 'double-menu-close' );
  //   }

  //   if (window.innerWidth <= 992) {
  //     html?.setAttribute('data-toggled', html?.getAttribute('data-toggled') == 'open' ? 'close' : 'open');
  //   }
  // }
  protected toggleSidebar() {
    this.navService.toggleSidebar();
  }
}
