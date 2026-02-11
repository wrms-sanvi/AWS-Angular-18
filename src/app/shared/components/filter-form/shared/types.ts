import { Observable } from 'rxjs';

export interface Option {
  id: string | number;
  name: string;
  isAction?: boolean; // Add this optional property
  [key: string]: any;
}

export type FieldType =
  | 'search-select'
  | 'text'
  | 'date'
  | 'select'
  | 'checkbox'
  | 'radio'
  | 'number'
  | 'textarea'
  | 'password'
  | 'file-upload'
  | 'email'
  | 'date-spk'
  | 'time'
  | 'datetime';

export interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
  options?: Option[];
  placeholder?: string;
  searchFn?: (query: string) => Observable<Option[]>;
  loading?: boolean;
  class?: string;
  required?: boolean;
  showError?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  checkboxLabel?: string;
  rows?: number;
  multiple?: boolean;
  disabled?: boolean;
  emitValueChanges?: boolean;
  accept?: string;
  maxFileSize?: number;
  maxFiles?: number;
  uploadText?: string;
  allowedExtensions?: string[];
  uploadMode?: 'image' | 'file' | 'any';
  dateRole?: 'start' | 'end';
  inputFormatting?: any;
  spkOptions?: SpkOptions;
  minDate?: number;
  maxDate?: number;
  isOpen?: boolean;
  bindLabel?: string;
  bindValue?: string;
  optional?: boolean;
}

export interface SpkOptions {
  altInput?: boolean;
  convertModelValue?: boolean;
  enableTime?: boolean;
  dateFormat?: string;
  minDate?: any;
  maxDate?: any;
  mode?: 'single' | 'multiple' | 'range';
  placeholder?: string;
}
