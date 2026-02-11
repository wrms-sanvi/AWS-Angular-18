import {
  Component,
  viewChild,
  ChangeDetectionStrategy,
  signal,
  computed,
  inject,
  TemplateRef,
  Signal,
  input,
  effect,
} from '@angular/core';

import { NgTemplateOutlet } from '@angular/common';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import {
  FieldConfig,
  FilterFormComponent,
} from '../../../filter-form/filter-form.component';
import { ReusableModalComponent } from '../../reusable-modal.component';
// import { CopyUrlComponent } from '../../../copy-url/copy-url.component';
import { AlertService } from '../../../../services/alert.service';
import {
  AdvancedGridComponent,
  GridConfig,
} from '../../../ag-grid/ag-grid/ag-grid.component';
export interface FormModalConfig {
  title: string;
  subtitle?: string;
  fields?: Signal<FieldConfig[]> | FieldConfig[];
  initialData?: any;
  buttonName?: string;
  mode: 'form' | 'link' | 'table';
  fetchFn?: (data: any) => Promise<any>; // Optional async function to fetch data
  fetchKey?: string; // Key to store the fetched result under (e.g., 'linkToCopy', 'dropdownOptions')
  linkToCopy?: string;
  onSave?: (formData: any, fetchedData?: any) => Promise<any>;
  onFieldChange?: (
    event: { controlName: string; value: any },
    allFormData?: any,
  ) => void;
  size?: 'sm' | 'md' | 'lg';
  showValidationSummary?: boolean;
  dependentDataMap?: any;
  dependentDataPair?: any;
  resetOnSuccess?: boolean;
  staticContentTpl?: Signal<TemplateRef<any> | undefined>;
  layout?:
    | 'form-only'
    | 'static-left'
    | 'static-right'
    | 'static-top'
    | 'static-bottom';
  // ✅ ADD GRID SPECIFIC CONFIG
  gridConfig?: GridConfig;
  rowData?: any[]; // Use this if data is static, otherwise use fetchFn
  filterButtonClass?: string;
  showFooter?: boolean;
}

@Component({
  selector: 'app-form-modal',
  standalone: true,
  imports: [
    ReusableModalComponent,
    FilterFormComponent,
    // CopyUrlComponent,
    NgTemplateOutlet,
    AdvancedGridComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-base-modal
      [title]="config()?.title || 'Loading...'"
      [subtitle]="config()?.subtitle || ''"
      [showSaveButton]="true"
      [saveDisabled]="saveDisabled()"
      [showFooter]="config()?.showFooter"
      [isSaving]="isSaving()"
      [saveText]="config()?.buttonName || 'submit'"
      [onSaveAction]="handleSave.bind(this)"
      bodyClass="form-modal-body"
      bodyHeight="fit-content"
      (keydown.escape)="activeModal.dismiss()"
      (keydown.enter)="config()?.mode === 'link' && handleSave()"
    >
      @defer (on immediate) {
        @if (config()) {
          <div class="modal-layout-wrapper" [class]="layoutClass()">
            @if (config()!.staticContentTpl) {
              <div class="static-content">
                <ng-container
                  [ngTemplateOutlet]="config()!.staticContentTpl!() ?? null"
                >
                </ng-container>
              </div>
            }
            <div class="dynamic-content">
              @if (config()!.mode === 'form') {
                <filter-form
                  #dynamicForm
                  [dynamicFields]="resolvedFields()"
                  [initialData]="config()!.initialData || {}"
                  [containerClass]="'col-lg-12 col-12'"
                  [buttonName]="config()!.buttonName || 'Submit'"
                  (formSubmit)="onFormSubmit($event)"
                  (controlValueChange)="onControlValueChange($event)"
                  [dependentDataMap]="config()?.dependentDataMap"
                  [dependentPairs]="config()?.dependentDataPair"
                  [btnClass]="config()?.filterButtonClass ?? 'mt-2'"
                >
                </filter-form>
              } @else if (config()!.mode === 'link') {
                @if (isLoading()) {
                  <div class="link-loading py-3">
                    <div
                      class="spinner-border spinner-border-sm"
                      role="status"
                    ></div>
                    <span> Fetching link...</span>
                  </div>
                } @else {
                  <!-- <app-copy-url
            [url]="config()!.linkToCopy ||fetchedData()?.[config()!.fetchKey || 'data'] || ''"
          ></app-copy-url> -->
                }
              } @else if (config()!.mode === 'table') {
                @if (isLoading()) {
                  <div
                    class="d-flex justify-content-center align-items-center p-5"
                  >
                    <div
                      class="spinner-border text-primary"
                      role="status"
                    ></div>
                    <span class="ms-2">Loading data...</span>
                  </div>
                } @else {
                  <app-advanced-grid
                    [rowData]="
                      fetchedData()?.[config()!.fetchKey || 'data'] ||
                      config()!.rowData ||
                      []
                    "
                    [config]="config()!.gridConfig!"
                  >
                  </app-advanced-grid>
                }
              }
            </div>
          </div>
        }
      } @placeholder {
        <div class="form-skeleton p-3">
          <div class="skeleton-line mb-2"></div>
          <div class="skeleton-line mb-3"></div>
          <div class="skeleton-line"></div>
        </div>
      } @error {
        <div class="alert alert-danger">Failed to load form content.</div>
      }
      @if (error()) {
        <div
          class="alert alert-danger mt-3 p-2"
          role="alert"
          aria-live="assertive"
        >
          <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ error() }}
        </div>
      }
      @if (isSaving()) {
        <div class="saving-overlay" aria-busy="true">
          <div class="spinner-border text-light" role="status"></div>
        </div>
      }
    </app-base-modal>
  `,
  styles: [
    `
      .form-modal-body {
        max-height: 60vh;
        overflow-y: auto;
        position: relative;
        @media (max-width: 576px) {
          padding: 1rem;
        }
      }
      .modal-layout-wrapper {
        display: flex;
        flex-wrap: wrap; /* Wraps on small screens */
        gap: 0.5rem;
        width: 100%;
        /* Apply padding here */

        @media (max-width: 576px) {
          padding: 1rem;
          gap: 1rem;
        }
      }
      /* --- Layout direction classes --- */
      .layout-row,
      .layout-row-reverse {
        flex-direction: row;
        flex-wrap: wrap; /* Wrap on small screens for side-by-side */
      }
      .layout-row-reverse {
        flex-direction: row-reverse;
      }
      .layout-column {
        flex-direction: column;
        flex-wrap: nowrap; /* Don't wrap when stacked */
      }
      .layout-column-reverse {
        flex-direction: column-reverse; /* Form upar, Template neeche */
        flex-wrap: nowrap;
      }

      /* Sizing bhi column jaisa hi rahega */
      .layout-column-reverse .static-content,
      .layout-column-reverse .dynamic-content {
        flex-basis: auto;
        width: 100%;
      }
      /* --- Children sizing for side-by-side --- */
      .layout-row .static-content,
      .layout-row-reverse .static-content {
        flex: 1; /* grow, shrink, basis */
        padding: 12px;
      }
      .layout-row .dynamic-content,
      .layout-row-reverse .dynamic-content {
        flex: 1;
        max-width: 46%;
      }

      /* --- Children sizing for stacked --- */
      .layout-column .static-content,
      .layout-column .dynamic-content {
        flex-basis: auto; /* Reset flex-basis */
        width: 100%;
      }

      /* --- Form-only layout --- */
      .layout-form-only .dynamic-content {
        width: 100%;
      }

      .form-skeleton .skeleton-line {
        height: 40px;
        background: linear-gradient(
          90deg,
          #f0f0f0 25%,
          #e0e0e0 50%,
          #f0f0f0 75%
        );
        background-size: 200% 100%;
        animation: shimmer 1.5s infinite;
        border-radius: 4px;
        margin-bottom: 1rem;
      }

      @keyframes shimmer {
        0% {
          background-position: -200% 0;
        }
        100% {
          background-position: 200% 0;
        }
      }

      .saving-overlay {
        position: absolute;
        inset: 0;
        background: rgba(0, 0, 0, 0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        backdrop-filter: blur(2px);
      }

      .alert ul {
        padding-left: 1.25rem;
      }
    `,
  ],
})
export class FormModalComponent {
  layoutClass = computed(() => {
    const layout = this.config()?.layout ?? 'form-only';

    // If no static content is passed, always default to form-only
    if (!this.config()?.staticContentTpl) {
      return 'layout-form-only';
    }

    switch (layout) {
      case 'static-left':
        return 'layout-row';
      case 'static-right':
        return 'layout-row-reverse';
      case 'static-top':
        return 'layout-column';
      case 'static-bottom':
        return 'layout-column-reverse';
      default:
        return 'layout-form-only';
    }
  });

  // ✅ New handler: Forwards to config callback (runs in parent's scope)
  onControlValueChange(event: { controlName: string; value: any }): void {
    // 1. Data nikalein
    const fullFormData = this.dynamicForm()?.form.getRawValue() || {};

    // 2. Call karein (Purane users 'fullFormData' ko ignore karenge, Naye use karenge)
    this.config()?.onFieldChange?.(event, fullFormData);
  }

  // Writable signal for dynamic modal injection
  config = signal<FormModalConfig | null>(null);

  // Signal-based ViewChild
  dynamicForm = viewChild<FilterFormComponent>('dynamicForm');

  // Reactive state (no more private writable signals for derived state)
  protected error = signal<string | null>(null);
  private saving = signal(false);

  // ✅ State for Lazy Fetching
  protected fetchState = signal<'idle' | 'loading' | 'success' | 'error'>(
    'idle',
  );
  protected fetchedData = signal<any>(null); // Stores the result of fetchFn
  isLoading = computed(() => this.fetchState() === 'loading'); // Computed loading state

  // ✅ Computed: Safely unwrap fields (handles both Signal and array)
  resolvedFields = computed(() => {
    const fields = this.config()?.fields;
    if (!fields) return [];
    // Check if it's a Signal by checking for a function call
    return typeof fields === 'function' ? fields() : fields;
  });

  // ✅ Computed: Pure derivation of validity (memoized, no writes needed)
  formValid = computed(() => {
    const form = this.dynamicForm();
    const cfg = this.config();
    // Fallback to form.form.valid if isFormValid isn't exposed; adjust as needed
    return !!(form && cfg && (form.isFormValid ?? form.form?.valid));
  });

  // Computed values (memoized)
  saveDisabled = computed(
    () => !this.formValid() || this.saving() || !this.config(),
  );
  isSaving = computed(() => this.saving());

  private alert = inject(AlertService);

  constructor(public activeModal: NgbActiveModal) {
    // ✅ Effect to trigger lazy fetch when config is ready
    effect(
      () => {
        const currentConfig = this.config();
        console.log('Config changed:', currentConfig);
        if (currentConfig?.fetchFn && currentConfig.fetchKey) {
          // Use initialData as the payload for the fetch function
          this.lazyFetch(
            currentConfig.fetchFn,
            currentConfig.initialData,
            currentConfig.fetchKey,
          );
        }
      },
      { allowSignalWrites: true },
    );
  }

  // ✅ Method to perform the lazy fetch
  private async lazyFetch(
    fetchFn: (data: any) => Promise<any>,
    payload: any,
    key: string,
  ): Promise<void> {
    this.fetchState.set('loading');
    this.fetchedData.set(null); // Clear previous data
    this.error.set(null);
    console.log(`Lazy fetching data for key: ${key} with payload:`, payload);

    try {
      const result = await fetchFn(payload);
      this.fetchedData.set({ [key]: result }); // Store result under the specified key
      this.fetchState.set('success');
      console.log(`Lazy fetch successful for key: ${key}`, result);
    } catch (err: any) {
      const msg = err?.message || 'Failed to load data. Please retry.';
      console.error(`❌ Lazy fetch error for key ${key}:`, err);
      this.error.set(msg);
      this.fetchState.set('error');
    }
  }
  // Public API: For runtime config updates
  updateConfig(newConfig: FormModalConfig): void {
    this.config.set(newConfig);
    this.error.set(null);
  }

  async handleSave(): Promise<void> {
    const cfg = this.config();
    if (this.dynamicForm()?.form.invalid) {
      this.dynamicForm()?.form.markAllAsTouched();
      return;
    }
    if (!cfg) {
      this.error.set('Please fix validation errors before saving.');
      return;
    }
    console.log(cfg);

    this.saving.set(true);
    this.error.set(null);

    try {
      const formData =
        cfg.mode === 'form' ? this.dynamicForm()?.form.getRawValue() || {} : {};
      console.log(formData, 'formData');
      if (!cfg.onSave) {
        return;
      }
      const result = await cfg.onSave(formData);

      this.alert.success(
        result?.Message || result?.Remarks || 'Saved successfully!',
      );

      if (cfg.resetOnSuccess && this.dynamicForm()) {
        this.dynamicForm()!.form.reset();
      }

      this.activeModal.close(result);
    } catch (err: any) {
      console.log(err, this.config());

      const msg =
        err?.error?.Message || err.message || 'Save failed. Please retry.';
      console.error('❌ Save error:', err);
      this.error.set(msg);
      // this.alert.error(msg);
    } finally {
      this.saving.set(false);
    }
  }

  onFormSubmit(formData: any): void {
    console.log('formData');

    this.handleSave();
  }

  // Public API for programmatic control
  resetForm(): void {
    this.dynamicForm()?.form.reset();
    this.error.set(null);
    // No need to set validationErrors—computed auto-updates
  }

  closeModal(): void {
    this.activeModal.dismiss('cancelled');
  }
}
