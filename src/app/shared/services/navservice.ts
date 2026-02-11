import { Injectable, OnDestroy } from '@angular/core';
import { Subject, BehaviorSubject, fromEvent, Observable } from 'rxjs';
import { takeUntil, debounceTime, skip } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthenticationService } from './authentication.service';
// Menu
export interface Menu {
  headTitle?: string;
  headTitle2?: string;
  path?: string;
  title?: string;
  title1?: string;
  icon?: string;
  type?: string;
  badgeValue?: string;
  badgeClass?: string;
  badgeText?: string;
  bgshadow?: string;
  active?: boolean;
  selected?: boolean;
  bookmark?: boolean;
  children?: Menu[];
  children2?: Menu[];
  Menusub?: boolean;
  target?: boolean;
  menutype?: string;
  dirchange?: boolean;
  nochild?: any;
  items?: unknown;
}

@Injectable({
  providedIn: 'root',
})
export class NavService implements OnDestroy {
  private unsubscriber: Subject<any> = new Subject();
  public screenWidth: BehaviorSubject<number> = new BehaviorSubject(
    window.innerWidth
  );

  // Search Box
  public search = false;

  // Language
  public language = false;

  // Mega Menu
  public megaMenu = false;
  public levelMenu = false;
  public megaMenuColapse: boolean = window.innerWidth < 1199 ? true : false;

  // Collapse Sidebar
  public collapseSidebar: boolean = window.innerWidth < 991 ? true : false;

  // For Horizontal Layout Mobile
  public horizontal: boolean = window.innerWidth < 991 ? false : true;

  // Full screen
  public fullScreen = false;
  active: any;
  menu_items: any = [];
  MENUITEMS = new BehaviorSubject<Menu[]>([]);
  constructor(private router: Router) {
    this.loadMenuItems();
    window.addEventListener('storage', (event) => {
      if (event.key === 'menu_array') {
        this.loadMenuItems();
      }
    });
    this.setScreenWidth(window.innerWidth);
    fromEvent(window, 'resize')
      .pipe(debounceTime(1000), takeUntil(this.unsubscriber))
      .subscribe((evt: any) => {
        this.setScreenWidth(evt.target.innerWidth);
        if (evt.target.innerWidth < 991) {
          this.collapseSidebar = true;
          this.megaMenu = false;
          this.levelMenu = false;
        }
        if (evt.target.innerWidth < 1199) {
          this.megaMenuColapse = true;
        }
      });
    if (window.innerWidth < 991) {
      // Detect Route change sidebar close
      this.router.events.subscribe((event) => {
        this.collapseSidebar = true;
        this.megaMenu = false;
        this.levelMenu = false;
      });
    }
  }
  loadMenuItems(): void {
    const menuArray = localStorage.getItem('menu_array');
    if (menuArray && menuArray !== 'null') {
      this.getMenuList();
    } else {
      this.clearMenuItems();
    }
  }
  ngOnDestroy() {
    this.unsubscriber.next;
    this.unsubscriber.complete();
  }

  private setScreenWidth(width: number): void {
    this.screenWidth.next(width);
  }
  private getMenuList() {
    var menu_array: any = [];
    menu_array = localStorage.getItem('menu_array');
    var menu_array_json = JSON.parse(menu_array);

    const previousMenuStates = this.preserveMenuStates();

    this.menu_items = [];

    if (menu_array != 'null') {
      var final_array: any = [];

      for (var i = 0; i < JSON.parse(menu_array).length; i++) {
        var sub_module_name = menu_array_json[i].sub_module_name;

        if (!final_array.hasOwnProperty(menu_array_json[i].module_name)) {
          final_array[menu_array_json[i].module_name] = [];
        }
        if (
          !final_array[menu_array_json[i].module_name].hasOwnProperty(
            sub_module_name
          )
        ) {
          final_array[menu_array_json[i].module_name][sub_module_name] = [];
        }

        final_array[menu_array_json[i].module_name][sub_module_name].push({
          menu_name: menu_array_json[i].menu_name,
          path: menu_array_json[i].controller_path,
        });
      }

      Object.keys(final_array).forEach((key, idx, arr) => {
        // Check if this module was previously active
        const wasModuleActive = previousMenuStates.modules[key] || false;

        var moduleMenu: any = {
          title: key,
          icon: `<svg xmlns="http://www.w3.org/2000/svg" class="side-menu__icon" viewBox="0 0 256 256"><rect width="256" height="256" fill="none"></rect><path d="M32,56H224a0,0,0,0,1,0,0V192a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V56A0,0,0,0,1,32,56Z" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"></path><line x1="32" y1="104" x2="224" y2="104" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"></line><line x1="32" y1="152" x2="224" y2="152" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"></line><line x1="88" y1="104" x2="88" y2="200" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"></line></svg>`,
          type: 'sub',
          active: wasModuleActive, // Preserve previous state
          children: [],
        };

        Object.keys(final_array[key]).forEach((sub_key) => {
          // Check if this sub-module was previously active
          const wasSubModuleActive =
            previousMenuStates.subModules[`${key}_${sub_key}`] || false;

          var subModuleMenu: any = {
            title: sub_key,
            icon: `<svg xmlns="http://www.w3.org/2000/svg" class="side-menu__icon" viewBox="0 0 256 256"><rect width="256" height="256" fill="none"></rect><path d="M32,56H224a0,0,0,0,1,0,0V192a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V56A0,0,0,0,1,32,56Z" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"></path><line x1="32" y1="104" x2="224" y2="104" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"></line><line x1="32" y1="152" x2="224" y2="152" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"></line><line x1="88" y1="104" x2="88" y2="200" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"></line></svg>`,
            type: 'sub',
            active: wasSubModuleActive, // Preserve previous state
            children: [],
          };

          // menu_name level
          for (let j = 0; j < final_array[key][sub_key].length; j++) {
            const menuPath = final_array[key][sub_key][j].path;
            const wasMenuActive =
              previousMenuStates.menus[menuPath] ||
              this.isCurrentRoute(menuPath);

            subModuleMenu.children.push({
              path: menuPath,
              title: final_array[key][sub_key][j].menu_name,
              type: 'link',
              active: wasMenuActive, // Preserve previous state or check current route
            });
          }

          moduleMenu.children.push(subModuleMenu);
        });

        this.menu_items.push(moduleMenu);
        //console.log('Menu items called', this.menu_items);
      });
      this.MENUITEMS.next(this.menu_items);
    } else {
      this.clearMenuItems();
    }
  }

  // Add these helper methods to your NavService class
  private preserveMenuStates(): any {
    const states: any = {
      modules: {},
      subModules: {},
      menus: {},
    };

    if (this.menu_items && this.menu_items.length > 0) {
      this.menu_items.forEach((module: any) => {
        states.modules[module.title] = module.active;

        if (module.children) {
          module.children.forEach((subModule: any) => {
            states.subModules[`${module.title}_${subModule.title}`] =
              subModule.active;

            if (subModule.children) {
              subModule.children.forEach((menu: any) => {
                states.menus[menu.path] = menu.active;
              });
            }
          });
        }
      });
    }

    return states;
  }

  // Helper method to check if a path is the current route
  private isCurrentRoute(path: string): boolean {
    return this.router.url === path || this.router.url.includes(path);
  }

  // Method to toggle specific menu item without affecting others
  public toggleMenuItem(moduleTitle: string, subModuleTitle?: string): void {
    this.menu_items.forEach((module: any) => {
      if (module.title === moduleTitle) {
        if (subModuleTitle) {
          // Toggle specific sub-module
          const subModule = module.children?.find(
            (sub: any) => sub.title === subModuleTitle
          );
          if (subModule) {
            subModule.active = !subModule.active;
          }
        } else {
          // Toggle main module
          module.active = !module.active;
        }
      }
    });

    this.MENUITEMS.next(this.menu_items);
  }

  // Method to set active menu item without closing others
  public setActiveMenuItem(path: string): void {
    this.menu_items.forEach((module: any) => {
      if (module.children) {
        module.children.forEach((subModule: any) => {
          if (subModule.children) {
            subModule.children.forEach((menu: any) => {
              if (menu.path === path) {
                menu.active = true;
                // Keep parent menus open when child is active
                subModule.active = true;
                module.active = true;
              }
            });
          }
        });
      }
    });

    this.MENUITEMS.next(this.menu_items);
  }
  public clearMenuItems(): void {
    this.menu_items = [];
    this.MENUITEMS.next(this.menu_items);
    // //console.log('Menu items cleared');
  }

  public refreshMenuItems(): void {
    // //console.log('Refreshing menu items...');
    this.loadMenuItems();
  }
}
