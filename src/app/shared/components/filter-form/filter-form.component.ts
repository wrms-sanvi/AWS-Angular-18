import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  ChangeDetectionStrategy,
  signal,
  Signal,
  input,
  effect,
  computed,
  OnDestroy,
} from '@angular/core';

import {
  FormGroup,
  FormBuilder,
  FormControl,
  Validators,
  AbstractControl,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';

import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

// ✅ Import new components
import { SearchSelectFieldComponent } from './shared/search-select-field';
import { CascadingSelectFieldComponent } from './shared/cascading-select-field';

// Import other existing components
import { FileUploadComponent } from '../file-upload/file-upload.component';
import { InputFormatDirective } from '../../directives/input-format.directive';
import { NgSelectModule } from '@ng-select/ng-select';

// ✅ Export types from here for backward compatibility
export type {
  FieldConfig,
  Option,
  SpkOptions,
  FieldType,
} from './shared/types';
import { FieldConfig, Option, SpkOptions } from './shared/types';
import { SpkFlatpickrComponent } from '../../../@spk/spk-flatpickr copy/spk-flatpickr.component';

// Date range validator (same as before)
export function dateRangeValidator(
  fromFieldName: string,
  toFieldName: string
): ValidatorFn {
  return (formGroup: AbstractControl): ValidationErrors | null => {
    const fromDateControl = formGroup.get(fromFieldName);
    const toDateControl = formGroup.get(toFieldName);

    if (
      !fromDateControl ||
      !toDateControl ||
      !fromDateControl.value ||
      !toDateControl.value
    ) {
      return null;
    }

    const fromDate = new Date(fromDateControl.value);
    const toDate = new Date(toDateControl.value);

    return fromDate >= toDate ? { dateRange: true } : null;
  };
}

@Component({
  selector: 'filter-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgSelectModule,
    FileUploadComponent,
    InputFormatDirective,
    SpkFlatpickrComponent,
    SearchSelectFieldComponent, // ✅ New
    CascadingSelectFieldComponent, // ✅ New
  ],
  templateUrl: './filter-form.component.html',
  styleUrls: ['./filter-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterFormComponent implements OnInit, OnDestroy {
  // ✅ Same inputs/outputs - NO BREAKING CHANGES
  @Input() set fields(value: FieldConfig[]) {
    this._fieldsSignal.set(value);
  }
  get fields(): FieldConfig[] {
    return this._fieldsSignal();
  }

  @Input() set dynamicFields(value: FieldConfig[]) {
    this._dynamicFieldsSignal.set(value);
  }
  get dynamicFields(): FieldConfig[] {
    return this._dynamicFieldsSignal();
  }
  @Input() btnClass: string = '';

  @Input() allowAutofill: boolean = false;
  @Input() containerClass: string = 'col-lg-2';
  @Input() dependentDataMap: Record<
    string,
    Record<string, Record<string, string>>
  > = {};
  @Input()
  dependentPairs: Array<{
    categoryField: string;
    typeField: string;
    dataSourceKey: string;
  }> = [];
  @Input() buttonName: string = 'Submit';
  @Input() spkOptions: Signal<SpkOptions> = {} as Signal<SpkOptions>;
  @Output() formSubmit = new EventEmitter<{ [key: string]: any }>();
  @Output() controlValueChange = new EventEmitter<{
    controlName: string;
    value: any;
  }>();

  // Signals
  private _fieldsSignal = signal<FieldConfig[]>([]);
  private _dynamicFieldsSignal = signal<FieldConfig[]>([]);

  effectiveFieldsSignal = computed(() => {
    const dynamic = this._dynamicFieldsSignal();
    const regular = this._fieldsSignal();
    return dynamic.length > 0 ? dynamic : regular;
  });

  get effectiveFields(): FieldConfig[] {
    return this.effectiveFieldsSignal();
  }

  private destroy$ = new Subject<void>();

  initialData = input<any | null>(null);
  formValuesSignal = signal<{ [key: string]: any }>({});

  form!: FormGroup;
  submitted = false;
  passwordVisibility = signal<Record<string, boolean>>({});

  @Input() applyDateRangeValidation: boolean = false;
  private fromDateFieldName?: string;
  private toDateFieldName?: string;

  private fileMap: Map<string, File[]> = new Map();
  private previewMap: Map<File, string> = new Map();

  constructor(private fb: FormBuilder) {
    effect(
      () => {
        const data = this.initialData();
        if (data && this.form) {
          console.log('Patching form with initial data:', data);
          this.formValuesSignal.set(data);
          this.populateForm(data);
        }
      },
      { allowSignalWrites: true }
    );
  }

  ngOnInit() {
    this.buildForm();
    this.setupDependentFields();
    this.setupValueChangeEmitters();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  buildForm() {
    const group: { [key: string]: FormControl } = {};

    if (this.applyDateRangeValidation) {
      this.fromDateFieldName = this.effectiveFields.find(
        (f) => f.dateRole === 'start'
      )?.name;
      this.toDateFieldName = this.effectiveFields.find(
        (f) => f.dateRole === 'end'
      )?.name;
    }

    this.effectiveFields.forEach((field) => {
      const validators = [];
      if (field.required) validators.push(Validators.required);
      if (field.minLength)
        validators.push(Validators.minLength(field.minLength));
      if (field.maxLength)
        validators.push(Validators.maxLength(field.maxLength));
      if (field.pattern) validators.push(Validators.pattern(field.pattern));

      group[field.name] = new FormControl(
        { value: null, disabled: field.disabled ?? false },
        validators
      );
    });

    let formOptions: { validators?: ValidatorFn } = {};

    if (this.fromDateFieldName && this.toDateFieldName) {
      formOptions.validators = dateRangeValidator(
        this.fromDateFieldName,
        this.toDateFieldName
      );
    }

    this.form = this.fb.group(group, formOptions);
  }

  // ✅ Cascading logic ko alag method me
  private setupDependentFields(): void {
    this.dependentPairs?.forEach((pair) => {
      const catCtrl = this.form.get(pair.categoryField);

      if (catCtrl) {
        catCtrl.valueChanges
          .pipe(takeUntil(this.destroy$))
          .subscribe((selectedValue) => {
            this.handleDependentFieldChange(pair, selectedValue);
          });
      }
    });
  }

  private handleDependentFieldChange(
    pair: { categoryField: string; typeField: string; dataSourceKey: string },
    selectedValue: any
  ): void {
    const selectedItems = !selectedValue
      ? []
      : Array.isArray(selectedValue)
      ? selectedValue
      : [selectedValue];

    if (selectedItems.length === 0) {
      this.updateFieldOptions(pair.typeField, []);
    } else {
      const dataset =
        selectedItems[0][pair.dataSourceKey] ||
        this.dependentDataMap[pair.dataSourceKey] ||
        {};

      const combinedRawOptions = Array.isArray(dataset)
        ? dataset
        : selectedItems.reduce((accumulator, currentItem) => {
            const optionsForItem = dataset[currentItem?.id] || {};
            return { ...accumulator, ...optionsForItem };
          }, {});
      console.log(combinedRawOptions);
      const newOptions = this.createOptions(combinedRawOptions);

      this.updateFieldOptions(pair.typeField, newOptions);
    }

    this.form.get(pair.typeField)?.setValue(null);
  }
  createOptions(data: any): Array<{ id: any; name: string }> {
    if (!data) return [];

    // If data is array
    if (Array.isArray(data)) {
      return data.map((item) => ({
        id: item.id ?? item.value ?? '',
        name: item.name ?? item.branchname ?? item.title ?? String(item),
      }));
    }

    // If data is object: {6: 'SFC_Network', ...}
    if (typeof data === 'object') {
      return Object.entries(data).map(([key, value]: [string, any]) => ({
        id: key,
        name:
          typeof value === 'string'
            ? value
            : value?.name ?? value?.branchname ?? value?.title ?? String(value),
      }));
    }

    // If neither, return empty
    return [];
  }

  // private setupValueChangeEmitters(): void {
  //   this.effectiveFields.forEach((field) => {
  //     if (field.emitValueChanges) {
  //       const control = this.form.get(field.name);
  //       if (control) {
  //         control.valueChanges
  //           .pipe(takeUntil(this.destroy$))
  //           .subscribe((value) => {
  //             this.controlValueChange.emit({ controlName: field.name, value });
  //           });
  //       }
  //     }
  //   });
  // }
  private setupValueChangeEmitters(): void {
    this.effectiveFields.forEach((field) => {
      if (field.emitValueChanges) {
        const control = this.form.get(field.name);
        if (control) {
          control.valueChanges
            .pipe(takeUntil(this.destroy$))
            .subscribe((value) => {
              // ✅ DEBUG: Log to confirm emission
              console.log(
                `[FilterForm] ${field.name} value changed to:`,
                value
              );
              this.controlValueChange.emit({ controlName: field.name, value });
              // ✅ DEBUG: Log post-emit
              console.log(
                `[FilterForm] Emitted controlValueChange for ${field.name}`
              );
            });
        } else {
          // ✅ DEBUG: Log if control missing
          console.warn(`[FilterForm] No control found for ${field.name}`);
        }
      }
    });
  }

  private updateFieldOptions(fieldName: string, options: Option[]): void {
    const currentFields = this.effectiveFieldsSignal();
    const updatedFields = currentFields.map((field) => {
      if (field.name === fieldName) {
        return { ...field, options, loading: false };
      }
      return field;
    });

    if (this._dynamicFieldsSignal().length > 0) {
      this._dynamicFieldsSignal.set(updatedFields);
    } else {
      this._fieldsSignal.set(updatedFields);
    }
  }

  // ✅ Utility methods
  control(field: FieldConfig): FormControl {
    return this.form.get(field.name) as FormControl;
  }

  // ✅ Helper to safely get FormControl for templates
  getFormControl(fieldName: string): FormControl {
    return this.form.get(fieldName) as FormControl;
  }

  compareOptions(item: any, selected: any): boolean {
    return item && selected ? item.id === selected.id : item === selected;
  }

  togglePasswordVisibility(fieldName: string): void {
    this.passwordVisibility.update((currentVisibility) => {
      const newVisibility = { ...currentVisibility };
      newVisibility[fieldName] = !newVisibility[fieldName];
      return newVisibility;
    });
  }

  hasError(field: FieldConfig): boolean {
    const ctrl = this.control(field);
    if (!ctrl) return false;
    const hasControlError = ctrl.invalid && (ctrl.touched || this.submitted);

    if (this.toDateFieldName && field.name === this.toDateFieldName) {
      const hasFormError =
        this.form.hasError('dateRange') && (ctrl.touched || this.submitted);
      return hasControlError || hasFormError;
    }
    return hasControlError;
  }

  getErrorMessage(field: FieldConfig): string | null {
    if (
      this.toDateFieldName &&
      field.name === this.toDateFieldName &&
      this.form.hasError('dateRange')
    ) {
      const fromField = this.effectiveFields.find(
        (f) => f.name === this.fromDateFieldName
      );
      const toField = this.effectiveFields.find(
        (f) => f.name === this.toDateFieldName
      );
      return `'${toField?.label}' must be after '${fromField?.label}'.`;
    }

    const ctrl = this.control(field);
    if (ctrl?.errors) {
      if (ctrl.errors['required']) return `${field.label} is required.`;
      if (ctrl.errors['minlength'])
        return `${field.label} Minimum length: ${field.minLength}.`;
      if (ctrl.errors['maxlength'])
        return `${field.label} Maximum length: ${field.maxLength}.`;
      if (ctrl.errors['pattern']) return `${field.label} Invalid format.`;
      return 'Invalid value.';
    }
    return null;
  }

  populateForm(data: any): void {
    if (data) {
      this.form?.patchValue(data);
      console.log(data, 'Populate--filter-form comp');
    }
  }

  resetForm(): void {
    this.form.reset();
    this.submitted = false;
  }

  get isFormValid(): boolean {
    return this.form.valid;
  }

  onSubmit() {
    this.submitted = true;
    if (this.form.invalid) {
      console.log('Form is invalid:', this.form.errors);
      this.form.markAllAsTouched();
      return;
    }
    this.formSubmit.emit(this.form.value);
  }

  // File handling methods (same as before)
  onFileSelected(value: File | File[] | null, field: FieldConfig): void {
    const files: any = Array.isArray(value) ? value : [value];
    this.handleFiles(files, field);
  }

  private handleFiles(files: File[], field: FieldConfig): void {
    const validFiles: File[] = [];
    for (const file of files) {
      if (this.validateFile(file, field)) {
        validFiles.push(file);
      }
    }
    if (validFiles.length === 0) return;

    if (this.getMaxFiles(field) === 1) {
      this.fileMap.set(field.name, []);
      this.previewMap.clear();
    }

    const existingFiles = this.getSelectedFiles(field);
    const maxFiles = this.getMaxFiles(field);
    const availableSlots = maxFiles - existingFiles.length;
    const filesToAdd = validFiles.slice(0, availableSlots);
    const newFiles = [...existingFiles, ...filesToAdd];

    filesToAdd.forEach((file) => {
      if (this.isImageFile(file)) {
        this.generateImagePreview(file);
      }
    });

    this.fileMap.set(field.name, newFiles);
    this.updateFormControl(field, newFiles);
  }

  private validateFile(file: File, field: FieldConfig): boolean {
    const maxSize = this.getMaxFileSize(field);
    if (file.size > maxSize) {
      console.warn(
        `File "${file.name}" is too large. Maximum size: ${this.formatFileSize(
          maxSize
        )}`
      );
      return false;
    }

    const allowedExtensions = field.allowedExtensions;
    if (allowedExtensions && allowedExtensions.length > 0) {
      const fileExtension = this.getFileExtension(file.name);
      if (!allowedExtensions.includes(fileExtension)) {
        console.warn(
          `File type not allowed. Allowed: ${allowedExtensions.join(', ')}`
        );
        return false;
      }
    }

    if (field.uploadMode === 'image' && !this.isImageFile(file)) {
      console.warn('Only image files are allowed for this field.');
      return false;
    }

    return true;
  }

  private generateImagePreview(file: File): void {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        this.previewMap.set(file, e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  }

  private updateFormControl(field: FieldConfig, files: File[]): void {
    const control = this.form.get(field.name);
    if (control) {
      const value = this.getMaxFiles(field) === 1 ? files[0] || null : files;
      control.setValue(value);
      control.markAsTouched();
    }
  }

  getSelectedFiles(field: FieldConfig): File[] {
    return this.fileMap.get(field.name) || [];
  }

  getMaxFiles(field: FieldConfig): number {
    return field.maxFiles || 1;
  }

  getMaxFileSize(field: FieldConfig): number {
    return field.maxFileSize || 5242880;
  }

  isImageFile(file: File): boolean {
    return file.type.startsWith('image/');
  }

  getFileExtension(filename: string): string {
    return filename.split('.').pop()?.toLowerCase() || '';
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  getFormDataWithFiles(): FormData {
    const formData = new FormData();
    const formValue = this.form.value;

    Object.keys(formValue).forEach((key) => {
      const field = this.effectiveFields.find((f) => f.name === key);

      if (field?.type === 'file-upload') {
        const files = this.getSelectedFiles(field);
        if (files.length > 0) {
          if (this.getMaxFiles(field) === 1) {
            formData.append(key, files[0]);
          } else {
            files.forEach((file, index) => {
              formData.append(`${key}[${index}]`, file);
            });
          }
        }
      } else if (formValue[key] !== null && formValue[key] !== undefined) {
        formData.append(key, formValue[key]);
      }
    });

    return formData;
  }

  getProfileUrl(fieldName: string): string {
    const val = this.formValuesSignal()[fieldName];
    return typeof val === 'string' ? val : '';
  }

  computeDateConstraint(offset?: number): string {
    if (offset === undefined || offset === null) return '';
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return date.toISOString().split('T')[0];
  }
}
