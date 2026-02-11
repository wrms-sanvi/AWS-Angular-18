import {
  Component,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  OnDestroy,
  inject,
  input,
  signal,
  effect,
  forwardRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { SafeUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-file-upload',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="upload-container">
    <input
      #fileInput
      type="file"
      [disabled]="this.disabled()"
      [accept]="accept()"
      [multiple]="multiple()"
      (change)="onFileSelect($event)"
      hidden
    />

    @if (uploadMode() === 'image') {
    <div
      class="preview-wrapper"
      role="button"
      tabindex="0"
      (click)="fileInput.click()"
      (keydown.enter)="fileInput.click()"
      (keydown.space)="fileInput.click()"
    >
      @if (previewUrl(); as url) {
      <img [src]="url" class="preview-image" alt="Preview" />
      <button
        class="view-file-btn"
        type="button"
        aria-label="View image"
        (click)="$event.stopPropagation(); openFilePreview(selectedFiles()[0])"
      >
        <i class="material-icons">visibility</i>
      </button>
      } @else {
      <div class="placeholder">
        <i class="material-icons">{{ getPlaceholderIcon() }}</i>
        <span>{{ uploadText() }}</span>
      </div>
      } @if (previewUrl()&&!this.disabled()) {
      <div class="overlay">
        <button class="btn-change" type="button" aria-label="Change file">
          <i class="material-icons">photo_camera</i>
        </button>
      </div>
      }
    </div>
    } @else {
    <div
      class="file-select-box position-relative"
      role="button"
      tabindex="0"
      (click)="fileInput.click()"
      (keydown.enter)="fileInput.click()"
      (keydown.space)="fileInput.click()"
      style="min-height: 30px;"
    >
      <!-- <div class="d-flex gap-3 align-items-center placeholder"> -->
      @if (selectedFiles().length == 0) {
      <i class="material-icons">{{ getPlaceholderIcon() }}</i>
      <span style="font-size: 10px;">{{ uploadText() }}</span>
      <!-- </div> -->} @if (selectedFiles().length == 1) {
      <div
        class="file-list position-absolute"
        style="background: transparent;width:60%"
      >
        @for (file of selectedFiles(); track file.name) {
        <div class="file-item d-flex" style="background-color: transparent;">
          <div class="d-flex align-items-center" style="width: 60%;">
            <i class="material-icons">{{ getIconForFile(file.name) }}</i>
            <span style="overflow: hidden;;white-space:nowrap">{{
              file.name
            }}</span>
          </div>
          @if (uploadProgress() < 100) {
          <div class="progress-container">
            <div class="progress-bar" [style.width.%]="uploadProgress()"></div>
            <span>{{ uploadProgress() }}%</span>
          </div>
          } @else {
          <div class="success-msg">
            <i class="material-icons">check_circle</i> Uploaded
          </div>
          }
        </div>
        <button
          style="bottom: 3px;right:-60px;color:#769ce0"
          class="btn-view-file position-absolute"
          type="button"
          aria-label="View file"
          (click)="openFilePreview(file)"
        >
          <i class="material-icons">visibility</i>
        </button>
        }
      </div>
      }
    </div>

    @if (selectedFiles().length > 1) {
    <div class="file-list">
      @for (file of selectedFiles(); track file.name) {
      <div class="file-item">
        <i class="material-icons">{{ getIconForFile(file.name) }}</i>
        <span>{{ file.name }}</span>

        @if (uploadProgress() < 100) {
        <div class="progress-container">
          <div class="progress-bar" [style.width.%]="uploadProgress()"></div>
          <span>{{ uploadProgress() }}%</span>
        </div>
        } @else {
        <div class="success-msg">
          <i class="material-icons">check_circle</i> Uploaded
        </div>
        }
      </div>
      }
    </div>
    } } @if (errorMessage(); as msg) {
    <div class="error-message">
      <small class="text-danger">{{ msg }}</small>
    </div>
    }
  </div> `,
  styleUrl: './file-upload.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FileUploadComponent),
      multi: true,
    },
  ],
})
export class FileUploadComponent implements ControlValueAccessor, OnDestroy {
  // Inputs
  accept = input<string>('image/*');
  multiple = input<boolean>(false);
  uploadText = input<string>('Add Photo');
  maxFileSize = input<number>(5242880);
  uploadMode = input<'image' | 'file' | any>('image');
  initialUrl = input<string | undefined>();
  disabled = input<boolean>(false);
  @Output() readonly uploadError = new EventEmitter<string>();
  @Output() readonly fileChange = new EventEmitter<File | File[] | null>();
  // State
  previewUrl = signal<string | null>(null);
  errorMessage = signal<string | null>(null);
  selectedFiles = signal<File[]>([]);
  uploadProgress = signal(0);
  isDisabled = signal(false);
  private objectUrlMap = new Map<File, string>();
  // CVA handlers
  private onChange: (value: File | File[] | null) => void = (value) => {
    console.log(value);
    this.fileChange.emit(value);
  };
  private onTouched: () => void = () => {};

  constructor() {
    effect(
      () => {
        console.log(this.disabled(), 'effect');
        this.isDisabled.set(this.disabled());
      },
      { allowSignalWrites: true }
    );
    effect(
      () => {
        const url = this.initialUrl();
        if (url && !this.selectedFiles().length) {
          this.previewUrl.set(url);
        }
      },
      { allowSignalWrites: true }
    ); // Enable writes here
  }

  ngOnDestroy(): void {
    // Revoke all URLs to avoid memory leaks
    this.objectUrlMap.forEach((url) => URL.revokeObjectURL(url));
    this.objectUrlMap.clear();
  }

  onFileSelect(event: Event): void {
    if (this.disabled()) return;
    const inputEl = event.target as HTMLInputElement;
    if (!inputEl.files?.length) return;

    this.errorMessage.set(null);
    const files = Array.from(inputEl.files);
    console.log(files, 'file-uplaoad');

    this.selectedFiles.set(files);
    this.onTouched();

    if (this.validateFiles(files)) {
      if (this.multiple()) {
        this.previewUrl.set(null);
        this.onChange(files);
      } else {
        const file = files[0];
        if (this.uploadMode() === 'image') this.generateImagePreview(file);
        if (this.uploadMode() === 'file') this.startFileProgress();
        this.onChange(file);
      }
    }

    inputEl.value = '';
  }

  private validateFiles(files: File[]): boolean {
    for (const file of files) {
      if (file.size > this.maxFileSize()) {
        this.setError(
          `File size must be ≤ ${this.formatFileSize(this.maxFileSize())}`
        );
        return false;
      }
      if (!this.isAcceptedType(file)) {
        const isImage = this.accept().includes('image/*');
        this.setError(
          isImage ? 'Please select a valid image file' : 'File type not allowed'
        );
        return false;
      }
    }
    return true;
  }

  private isAcceptedType(file: File): boolean {
    const accepted = this.accept()
      .split(',')
      .map((a) => a.trim().toLowerCase());
    if (accepted.includes('*/*')) return true;
    if (accepted.includes('image/*') && file.type.startsWith('image/'))
      return true;
    const ext = '.' + (file.name.split('.').pop() || '').toLowerCase();
    return accepted.some(
      (entry) => file.type.toLowerCase() === entry || ext === entry
    );
  }

  private generateImagePreview(file: File): void {
    if (!file.type.startsWith('image/')) {
      this.previewUrl.set(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => this.previewUrl.set(e.target?.result as string);
    reader.onerror = () => this.setError('Failed to read file');
    reader.readAsDataURL(file);
  }

  private startFileProgress(): void {
    this.uploadProgress.set(0);
    const interval = setInterval(() => {
      this.uploadProgress.update((cur) => {
        const newer = Math.min(100, cur + 20);
        if (newer >= 100) clearInterval(interval);
        return newer;
      });
    }, 180);
  }

  private setError(message: string): void {
    this.errorMessage.set(message);
    this.uploadError.emit(message);
  }

  getPlaceholderIcon(): string {
    return this.accept().includes('image/*') ? 'add_a_photo' : 'upload_file';
  }

  getIconForFile(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase() || '';
    switch (ext) {
      case 'pdf':
        return 'picture_as_pdf';
      case 'doc':
      case 'docx':
        return 'description';
      case 'xls':
      case 'xlsx':
        return 'table_chart';
      case 'jpg':
      case 'jpeg':
      case 'png':
        return 'image';
      default:
        return 'insert_drive_file';
    }
  }

  private formatFileSize(bytes: number): string {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  }
  openFilePreview(file: File): void {
    let url = this.objectUrlMap.get(file);
    if (!url) {
      url = URL.createObjectURL(file);
      this.objectUrlMap.set(file, url);
    }
    window.open(url, '_blank');
  }
  // CVA
  writeValue(value: string | File | null): void {
    if (typeof value === 'string' && value) {
      this.previewUrl.set(value);
    } else {
      this.previewUrl.set(null);
    }
  }
  registerOnChange(fn: any): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.isDisabled.set(isDisabled);
  }
}
