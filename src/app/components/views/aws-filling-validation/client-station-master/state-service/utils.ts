import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  Input,
  signal,
  ViewChild,
  Signal,
  Output,
} from '@angular/core';
import {
  FieldConfig,
  FilterFormComponent,
} from '../../../../../shared/components/filter-form/filter-form.component';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ReusableModalComponent } from '../../../../../shared/components/reusable-modal/reusable-modal.component';

@Component({
  selector: 'app-form-modal',
  standalone: true,
  imports: [ReusableModalComponent, FilterFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-base-modal
      style="overflow: scroll;"
      [title]="title"
      [subtitle]="subtitle"
      [showSaveButton]="true"
      [saveDisabled]="saveDisabled()"
      [isSaving]="isSaving()"
      [onSaveAction]="handleSave.bind(this)"
      bodyClass="form-modal-body"
      bodyHeight="fit-content"
    >
      @if (this.mode === 'form') {
        <filter-form
          #modalForm
          [dynamicFields]="fieldsToDisplay()"
          [initialData]="initialData"
          [containerClass]="'col-lg-12'"
          [buttonName]="buttonName"
          (formSubmit)="onFormSubmit($event)"
          [btnClass]="btnClass"
          (controlValueChange)="onFilterChange($event)"
        >
        </filter-form>
      }
    </app-base-modal>
  `,
  styles: [
    `
      .form-modal-body {
        padding: 1rem !important;
        max-height: 55vh;
        overflow-y: auto;
      }
      .modal-body {
        padding: 0.5rem !important;
      }
      ::ng-deep {
        .modal-body {
          padding: 0.5rem !important;
          min-height: fit-content;
        }
        .mt-cus {
          margin-top: 1.9rem;
        }
      }
    `,
  ],
})
export class FormModalComponent implements AfterViewInit {
  @ViewChild('modalForm') modalForm!: FilterFormComponent;
  @Input() mode: 'form' | 'link' = 'form';
  @Input() linkToCopy: string = '';
  @Input() title: string = 'Form';
  @Input() subtitle: string = '';
  @Input() fields: FieldConfig[] = []; // Keep for backward compatibility
  @Input() fieldsSignal: Signal<FieldConfig[]> | undefined; // New: accept signal
  @Input() initialData: any = {};
  @Input() buttonName: string = 'Add';
  @Input() btnClass: string = 'mt-cus';
  @Input() onSave!: (formData: any) => Promise<any>;
  @Output() onChange: any;

  private formValid = signal(false);
  private saving = signal(false);
  private formInitialized = signal(false);

  saveDisabled = computed(() => !this.formValid());
  isSaving = computed(() => this.saving());

  // Computed that responds to signal changes
  fieldsToDisplay = computed(() => {
    if (this.fieldsSignal) {
      return this.fieldsSignal();
    }
    return this.fields;
  });

  constructor(
    public activeModal: NgbActiveModal,
    private cdr: ChangeDetectorRef,
  ) {
    // Effect to rebuild form when signal fields change
    effect(() => {
      const updatedFields = this.fieldsToDisplay();
      const form = this.modalForm;

      if (form && this.formInitialized() && updatedFields?.length > 0) {
        console.log('🔄 Fields updated, rebuilding form with:', updatedFields);

        // Update form fields
        form.fields = updatedFields;

        // Rebuild form
        if (form.buildForm) {
          form.buildForm();
        }

        // Mark for check to notify OnPush change detection
        this.cdr.markForCheck();
      }
    });
  }

  ngAfterViewInit(): void {
    this.formInitialized.set(true);
    if (this.initialData && this.modalForm) {
      this.modalForm.populateForm(this.initialData);
      this.formValid.set(this.modalForm.isFormValid || false);
    }
    this.cdr.markForCheck();
  }

  get isFormValid(): boolean {
    return this.modalForm?.isFormValid || false;
  }

  async handleSave(): Promise<void> {
    debugger;
    if (!this.modalForm || !this.formValid() || !this.onSave) return;

    const formData = this.modalForm.form.getRawValue();
    this.saving.set(true);
    try {
      const result = await this.onSave(formData);
      this.activeModal.close(result);
    } catch (error) {
      console.error('Save operation failed:', error);
    } finally {
      this.saving.set(false);
    }
  }

  onFormSubmit(formData: any): void {
    this.formValid.set(this.modalForm.isFormValid || false);
    this.handleSave();
  }

  onFilterChange(event: any): void {
    this.formValid.set(this.modalForm.isFormValid || false);
    console.log('Event', event);
    this.onChange({ event, form: this.modalForm });
  }
}
