import {
  FieldConfig,
  Option,
} from '../../../../../shared/components/filter-form/filter-form.component';
import { userId } from '../../../../../shared/utils/shared-utility';
export const dataTypeList: Option[] = [
  { name: 'All', id: '1' },
  { name: 'Original', id: '2' },
  { name: 'Filled', id: '3' },
];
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
    name: 'imd_source',
    label: 'IMD Source',
    type: 'select',
    placeholder: 'Select IMD source',
    class: 'col-md-2',
    options: [],
    required: true,
  },
  {
    name: 'data_type',
    label: 'Data type',
    type: 'select',
    placeholder: 'Select data type',
    class: 'col-md-2',
    options: [...dataTypeList],
    required: true,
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
    required: true,
  },
  {
    name: 'block',
    label: 'Block',
    type: 'select',
    placeholder: 'Select block',
    class: 'col-md-2',
    options: [],
    multiple: true,
    required: true,
  },
  // {
  //   name: 'location',
  //   label: 'Location',
  //   type: 'select',
  //   placeholder: 'Select location',
  //   class: 'col-md-2',
  //   options: [],
  //   multiple: true,
  // },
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
export function buildPayload(event: any): any {
  const data: any = {
    project_id: event.project?.id,
    user_id: userId,
    IMD_source: event.imd_source?.id,
    data_type: event.data_type?.id,
    from_date: event.from,
    to_date: event.to,
    role: 'Maker',
  };

  if (event.state?.id) {
    data.level1_id = [parseInt(event.state.id)];
  }
  if (
    event.district &&
    Array.isArray(event.district) &&
    event.district.length > 0
  ) {
    data.level2_id = event.district.map((item: any) => parseInt(item.id));
  }
  if (event.block && Array.isArray(event.block) && event.block.length > 0) {
    data.level3_id = event.block.map((item: any) => parseInt(item.id));
  }
  return data;
}
export interface RemarkItem {
  id: string;
  name: string;
}

export interface LocationRemarkPair {
  locationId: string;
  remarkId: string;
}

export interface TabConfig {
  title: string;
  key: string;
}

export interface ReportData {
  report1: any[];
  report2: any[];
  report3: any[];
}
export interface ApiResponse {
  [key: string]: ReportData;
}
export function formatKeyToTitle(key: string): string {
  // Remove spaces and convert to lowercase
  const normalized = key.toLowerCase().trim();

  const titleMap: Record<string, string> = {
    mintemp: 'Min Temp',
    maxtemp: 'Max Temp',
    rain: 'Rain',
    rainevm: 'Rain EVM',
    temperature: 'Temperature',
    humidity: 'Humidity',
    pressure: 'Pressure',
    windspeed: 'Wind Speed',
    sunshine: 'Sunshine',
    evaporation: 'Evaporation',
  };

  if (titleMap[normalized]) {
    return titleMap[normalized];
  }

  // Fallback: capitalize first letter and add spaces before capitals
  return normalized
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}
