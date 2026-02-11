import { Routes } from '@angular/router';
import { ValidateDataComponent } from '../../components/views/aws-filling-validation/validate-data/validate-data.component';
export const full_content: Routes = [
  {
    path: 'aws-arg',
    children: [
      {
        path: 'aws-dashboard',
        loadComponent: () =>
          import('../../components/views/aws-arg/aws-dashboard/aws-dashboard.component').then(
            (m) => m.AwsDashboardComponent,
          ),
      },
    ],
  },
  {
    path: 'aws_filling_validation',
    children: [
      {
        path: 'validate_data',
        loadComponent: () =>
          import('../../components/views/aws-filling-validation/validate-data/validate-data.component').then(
            (m) => m.ValidateDataComponent,
          ),
      },
      {
        path: 'validate_data_checker',
        loadComponent: () =>
          import('../../components/views/aws-filling-validation/data-validation-checker/data-validation-checker.component').then(
            (m) => m.DataValidationCheckerComponent,
          ),
      },
      {
        path: 'validate_data_authorizer',
        loadComponent: () =>
          import('../../components/views/aws-filling-validation/data-validation-authorizer/data-validation-authorizer.component').then(
            (m) => m.DataValidationAuthorizerComponent,
          ),
      },
      {
        path: 'site_mismatch',
        loadComponent: () =>
          import('../../components/views/aws-filling-validation/site-mismatch/site-mismatch.component').then(
            (m) => m.SiteMismatchComponent,
          ),
      },
      {
        path: 'inactive_location_list',
        loadComponent: () =>
          import('../../components/views/aws-filling-validation/inactive-location-list/inactive-location-list.component').then(
            (m) => m.InactiveLocationListComponent,
          ),
      },
      {
        path: 'upload_dummy_winds_data',
        loadComponent: () =>
          import('../../components/views/aws-filling-validation/upload-dummy-winds-data/upload-dummy-winds-data.component').then(
            (m) => m.UploadDummyWindsDataComponent,
          ),
      },
      {
        path: 'imei_point_data',
        loadComponent: () =>
          import('../../components/views/aws-filling-validation/imei-point-data/imei-point-data.component').then(
            (m) => m.ImeiPointDataComponent,
          ),
      },
      {
        path: 'data_validation_raise_ticket',
        loadComponent: () =>
          import('../../components/views/aws-filling-validation/raise-ticket/raise-ticket.component').then(
            (m) => m.RaiseTicketComponent,
          ),
      },

      {
        path: 'recovery_confirmation',
        loadComponent: () =>
          import('../../components/views/aws-filling-validation/recovery-confirmation/recovery-confirmation.component').then(
            (m) => m.RecoveryConfirmationComponent,
          ),
      },
      {
        path: 'wind_speed_0',
        loadComponent: () =>
          import('../../components/views/aws-filling-validation/wind-speed-0/wind-speed-0.component').then(
            (m) => m.WindSpeed0Component,
          ),
      },
      {
        path: 'location_mappings',
        loadComponent: () =>
          import('../../components/views/aws-filling-validation/location-mappings/location-mappings.component').then(
            (m) => m.LocationMappingsComponent,
          ),
      },
      {
        path: 'client_station_master',
        loadComponent: () =>
          import('../../components/views/aws-filling-validation/client-station-master/client-station-master.component').then(
            (m) => m.ClientStationMasterComponent,
          ),
      },
    ],
  },
  {
    path: 'backoffice',
    children: [
      {
        path: 'addmodel',
        loadComponent: () =>
          import('../../components/views/backoffice/aimodule/addmodel/addmodel.component').then(
            (m) => m.AddmodelComponent,
          ),
      },
      {
        path: 'listmodel',
        loadComponent: () =>
          import('../../components/views/backoffice/aimodule/model-list/model-list.component').then(
            (m) => m.ModelListComponent,
          ),
      },
      {
        path: 'usemodel',
        loadComponent: () =>
          import('../../components/views/backoffice/aimodule/use-model/use-model.component').then(
            (m) => m.UseModelComponent,
          ),
      },
      {
        path: 'listusemodel',
        loadComponent: () =>
          import('../../components/views/backoffice/aimodule/list-use-model/list-use-model.component').then(
            (m) => m.ListUseModelComponent,
          ),
      },
      {
        path: 'bboxdetail/:id',
        loadComponent: () =>
          import('../../components/views/backoffice/aimodule/bbox-detail/bbox-detail.component').then(
            (m) => m.BboxDetailComponent,
          ),
      },
      {
        path: 'bboxaidetail/:id',
        loadComponent: () =>
          import('../../components/views/backoffice/aimodule/bbox-ai-detail/bbox-ai-detail.component').then(
            (m) => m.BboxAiDetailComponent,
          ),
      },
    ],
  },
];
