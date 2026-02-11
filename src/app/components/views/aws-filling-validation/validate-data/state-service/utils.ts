import { ToastrService } from 'ngx-toastr';
import { GridConfig } from '../../../../../shared/components/ag-grid/ag-grid/ag-grid.component';
import { FieldConfig } from '../../../../../shared/components/filter-form/filter-form.component';
import { MasterService } from '../../../../../shared/services/master.service';
import { StorageService } from '../../../../../shared/services/storage.service';
import {
  GridModalComponent,
  userId,
} from '../../../../../shared/utils/shared-utility';
import { firstValueFrom } from 'rxjs';

export const filterFields: FieldConfig[] = [
  {
    name: 'project',
    label: 'Project/User',
    type: 'select',
    placeholder: 'Select project/user',
    class: 'col-md-2',
    options: [],
    required: true,
    emitValueChanges: true,
  },
  {
    name: 'station',
    label: 'Station Type',
    type: 'select',
    placeholder: 'Select station type',
    class: 'col-md-2',
    options: [],
    required: true,
  },
  {
    name: 'data',
    label: 'Data Status',
    type: 'select',
    placeholder: 'Select data status',
    class: 'col-md-2',
    options: [],
    required: true,
    multiple: true,
  },
  {
    name: 'state',
    label: 'State',
    type: 'select',
    placeholder: 'Select state',
    class: 'col-md-2',
    options: [],
    required: true,
    emitValueChanges: true,
  },
  {
    name: 'district',
    label: 'District',
    type: 'select',
    placeholder: 'Select District',
    class: 'col-md-2',
    options: [],
    emitValueChanges: true,
    multiple: true,
  },
  {
    name: 'block',
    label: 'Block',
    type: 'select',
    placeholder: 'Select block',
    class: 'col-md-2',
    options: [],
    emitValueChanges: true,
    multiple: true,
  },
  {
    name: 'location',
    label: 'Location',
    type: 'select',
    placeholder: 'Select location',
    class: 'col-md-2',
    options: [],
    emitValueChanges: true,
    multiple: true,
  },
  {
    name: 'from',
    label: 'From',
    type: 'date',
    class: 'col-md-2',
    placeholder: 'Select start date',
    maxDate: -1,
    required: true,
  },
  {
    name: 'to',
    label: 'To',
    type: 'date',
    class: 'col-md-2',
    placeholder: 'Select end date',
    maxDate: -1,
    required: true,
  },
];
export function formatFormDataForAPI(formData: any): any {
  const payload: any = {
    user_id: userId,
    role: 'Maker',
    project_id: formData.project?.id,
    from_date: formData.from,
    to_date: formData.to,
    station_type: formData.station?.id,
    data_type: formData.data?.map((item: any) => parseInt(item.id)),
  };

  // Handle level1_id (state) - convert to array of integers
  if (formData.state?.id) {
    payload.level1_id = [parseInt(formData.state.id)];
  }

  // Handle data_type array - extract ids as integers
  if (formData.data && Array.isArray(formData.data)) {
    payload.data_type = formData.data.map((item: any) => parseInt(item.id));
  }

  // Handle level2_id (district) - extract ids as integers
  if (
    formData.district &&
    Array.isArray(formData.district) &&
    formData.district.length > 0
  ) {
    payload.level2_id = formData.district.map((item: any) => parseInt(item.id));
  }

  // Handle level3_id (block) - extract ids as integers
  if (
    formData.block &&
    Array.isArray(formData.block) &&
    formData.block.length > 0
  ) {
    payload.level3_id = formData.block.map((item: any) => parseInt(item.id));
  }

  // Handle location_id - keep as strings
  if (
    formData.location &&
    Array.isArray(formData.location) &&
    formData.location.length > 0
  ) {
    payload.location_id = formData.location.map((item: any) => String(item.id));
  }

  return payload;
}
export const AWSrequiredPointFields = [
  'DeviceDate',
  'IMEINo',
  'Rain',
  'Temp',
  'MinTemp',
  'MaxTemp',
  'Moisture',
  'MinMoisture',
  'MaxMoisture',
  'WindSpeed',
  'WindDirection',
  'PanelVoltage',
  // 'BatteryVoltage',
  'Gust',
  'MWDG',
  'MWTG',
  'SWS',
  'SWD',
  // 'SngSt',
];
export const ARGTemprequiredPointFields = [
  'DeviceDate',
  'IMEINo',
  'Rain',
  'Temp',
  'MinTemp',
  'MaxTemp',
  'WindDirection',
  'PanelVoltage',
  // 'BatteryVoltage',
  // 'SngSt',
];
export const ARGrequiredPointFields = [
  'DeviceDate',
  'IMEINo',
  'Rain',
  'PanelVoltage',
  // 'BatteryVoltage',
  // 'SngSt',
];

/**
 * Builds a date-to-backup-IDs map from selected rows
 * @param selectedRows Array of selected backup rows
 * @returns Map of date (YYYY-MM-DD) to array of backup location_obj_ids
 */
export function buildDateToBackupMap(
  selectedRows: any[]
): Record<string, string[]> {
  const dateToBackupMap: Record<string, string[]> = {};

  selectedRows.forEach((row: any) => {
    const dateKey = new Date(row.date).toISOString().split('T')[0];
    if (!dateToBackupMap[dateKey]) {
      dateToBackupMap[dateKey] = [];
    }
    if (!dateToBackupMap[dateKey].includes(row.location_obj_id)) {
      dateToBackupMap[dateKey].push(row.location_obj_id);
    }
  });

  return dateToBackupMap;
}

/**
 * Syncs backup selections from modal to checkedBackupIds based on FID dates
 * @param allFids Array of all FIDs being processed
 * @param reportData Report data containing FID and date information
 * @param dateToBackupMap Map of dates to backup IDs
 * @param checkedBackupIds Reference to the checkedBackupIds object (will be mutated)
 */
export function syncBackupSelectionsToFids(
  allFids: string[],
  reportData: any[],
  dateToBackupMap: Record<string, string[]>,
  checkedBackupIds: Record<string, string[]>
): void {
  allFids.forEach((fid: string) => {
    const row = reportData.find((r: any) => r.fid === fid);
    if (!row || !row.date) return;

    const fidDate = new Date(row.date).toISOString().split('T')[0];
    const backupIdsForDate = dateToBackupMap[fidDate] || [];

    if (!checkedBackupIds[fid]) {
      checkedBackupIds[fid] = [];
    }

    const existing = checkedBackupIds[fid];

    // Compute additions: in backupIdsForDate but not in existing
    const toAdd = backupIdsForDate.filter(
      (id: string) => !existing.includes(id)
    );
    // Compute removals: in existing but not in backupIdsForDate
    const toRemove = existing.filter(
      (id: string) => !backupIdsForDate.includes(id)
    );

    // Apply additions
    toAdd.forEach((id: string) => existing.push(id));
    // Apply removals
    toRemove.forEach((id: string) => {
      const idx = existing.indexOf(id);
      if (idx > -1) existing.splice(idx, 1);
    });

    // Deduplicate to be safe
    checkedBackupIds[fid] = Array.from(new Set(checkedBackupIds[fid]));
  });
}

/**
 * Handles the complete backup selection save callback logic
 * @param data Modal data containing selectedRows
 * @param allFids Array of all FIDs
 * @param reportData Report data for FID lookup
 * @param checkedBackupIds Reference to checkedBackupIds (will be mutated)
 * @param location_obj_id Location object ID
 * @returns Success response object
 */
export function handleBackupSelectionSave(
  data: any,
  allFids: string[],
  reportData: any[],
  checkedBackupIds: Record<string, string[]>,
  location_obj_id: string
): { success: boolean; message: string; data: any } {
  const selectedRows = data?.selectedRows || [];
  const backupIds = selectedRows.map((row: any) => row.location_obj_id);

  // Build date-to-backup map
  const dateToBackupMap = buildDateToBackupMap(selectedRows);

  // Sync selections to FIDs
  syncBackupSelectionsToFids(
    allFids,
    reportData,
    dateToBackupMap,
    checkedBackupIds
  );

  return {
    success: true,
    message: 'Backup records selected successfully for all FIDs',
    data: {
      location_obj_id,
      fids: allFids,
      backupIds: backupIds,
    },
  };
}
