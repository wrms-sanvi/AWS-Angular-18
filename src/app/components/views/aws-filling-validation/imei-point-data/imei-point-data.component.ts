import { Component } from '@angular/core';
import { NavTabComponent } from '../../../../shared/components/nav-tab/nav-tab.component';
import { SingleImeiComponent } from './single-imei/single-imei.component';
import { MultipleImeiComponent } from './multiple-imei/multiple-imei.component';
import { DayDataComponent } from './day-data/day-data.component';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
ModuleRegistry.registerModules([AllCommunityModule]);
@Component({
  selector: 'app-imei-point-data',
  standalone: true,
  imports: [NavTabComponent],
  templateUrl: './imei-point-data.component.html',
  styleUrl: './imei-point-data.component.scss',
})
export class ImeiPointDataComponent {
  tabList = [
    {
      title: 'Single IMEI',
      component: SingleImeiComponent,
    },
    { title: 'Multiple IMEI', component: MultipleImeiComponent },
    {
      title: 'Day Data',
      component: DayDataComponent,
    },
  ];
}
