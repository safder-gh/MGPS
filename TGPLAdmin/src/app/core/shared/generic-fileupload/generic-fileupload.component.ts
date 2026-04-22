import { CommonModule } from '@angular/common';
import {
  Component,
  forwardRef,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Base } from '../base.model';
import { environment } from '../../../../environments/environment';
import { GenericImageViewComponent } from '../generic-image-view/generic-image-view.component';
import { ToastrService } from 'ngx-toastr';

declare var $: any;

@Component({
  selector: 'app-generic-file-upload',
  templateUrl: './generic-fileupload.component.html',
  styleUrls: ['./generic-fileupload.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => GenericFileuploadComponent),
      multi: true,
    },
  ],
  imports: [CommonModule, GenericImageViewComponent],
})
export class GenericFileuploadComponent
  implements ControlValueAccessor, OnChanges, OnDestroy
{
  @Input() existingImages: Base[] = [];
  @Input() maxFileSizeMB: number = 1; // Default 1MB, can be customized

  @Output() removeExisting = new EventEmitter<number>();

  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;

  files: File[] = [];
  previews: string[] = [];
  private fileDialogOpen = false;
  private modalHideHandler: ((e: any) => boolean) | null = null;
  private blurTimeoutId: any = null;

  constructor(private toastr: ToastrService) {
    // Intercept Bootstrap modal hide events using jQuery to prevent closing when file dialog is cancelled
    if (typeof $ !== 'undefined') {
      // Store handler reference so we can remove it later
      this.modalHideHandler = (e: any) => {
        if (this.fileDialogOpen) {
          // File dialog is open - prevent modal from closing
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          return false;
        }
        return true;
      };
      
      // Use jQuery to listen for modal hide events on all modals
      ($ as any)(document).on('hide.bs.modal', '.modal', this.modalHideHandler);
    }
    
    // Listen for window focus to detect when file dialog closes
    if (typeof window !== 'undefined') {
      window.addEventListener('focus', this.onWindowFocus.bind(this));
    }
  }

  ngOnDestroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('focus', this.onWindowFocus.bind(this));
    }
    if (typeof $ !== 'undefined' && this.modalHideHandler) {
      ($ as any)(document).off('hide.bs.modal', '.modal', this.modalHideHandler);
    }
    if (this.blurTimeoutId) {
      clearTimeout(this.blurTimeoutId);
    }
  }

  private onWindowFocus(): void {
    if (this.fileDialogOpen) {
      // File dialog just closed - reset flag after a short delay
      // This gives time for any blur events to complete
      setTimeout(() => {
        this.fileDialogOpen = false;
      }, 300);
    }
  }

  private onChange: (value: File[]) => void = () => {};
  private onTouched: () => void = () => {};

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['existingImages'] && !changes['existingImages'].firstChange) {
      this.files = [];
      this.onChange(this.files);
      this.previews = [];
    }
  }

  // --- ControlValueAccessor methods ---
  writeValue(value: File[]): void {
    this.files = value || [];
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    // Optionally disable inputs here if needed
  }

  // --- File operations ---
  triggerFileInput(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    
    // Store reference to modal before opening file dialog
    const modal = (event.target as HTMLElement).closest('.modal');
    
    // Programmatically trigger the file input
    if (this.fileInputRef && this.fileInputRef.nativeElement) {
      this.fileInputRef.nativeElement.click();
      
      // After file dialog might close, ensure modal stays open
      setTimeout(() => {
        if (modal && !modal.classList.contains('show')) {
          // Modal was closed - reopen it (this shouldn't happen with static backdrop, but just in case)
          const modalId = modal.getAttribute('id');
          if (modalId) {
            // Don't reopen - just log for debugging
            console.warn('Modal was closed after file dialog');
          }
        }
      }, 500);
    }
  }

  onFileInputClick(event: MouseEvent): void {
    // Allow the file dialog to open, but prevent event bubbling
    event.stopPropagation();
    // Mark that file dialog is opening
    this.fileDialogOpen = true;
    
    // Clear any existing blur timeout
    if (this.blurTimeoutId) {
      clearTimeout(this.blurTimeoutId);
      this.blurTimeoutId = null;
    }
  }

  onFileInputBlur(event: FocusEvent): void {
    // Prevent blur event from bubbling up
    event.stopPropagation();
    
    const target = event.target as HTMLInputElement;
    const modal = target?.closest('.modal');
    
    // If file dialog is open, handle the blur carefully
    if (this.fileDialogOpen && modal) {
      // Clear any existing timeout
      if (this.blurTimeoutId) {
        clearTimeout(this.blurTimeoutId);
      }
      
      // Wait a bit to see if window gets focus (file dialog closed)
      // If file dialog was cancelled, we need to prevent modal from closing
      this.blurTimeoutId = setTimeout(() => {
        // Check if modal is still in the DOM and should stay open
        if (modal && document.body.contains(modal)) {
          // Ensure focus stays within the modal to prevent Bootstrap from closing it
          const focusableElements = modal.querySelectorAll(
            'input:not([type="hidden"]):not([disabled]), button:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]):not([disabled])'
          ) as NodeListOf<HTMLElement>;
          
          if (focusableElements.length > 0) {
            // Focus the first focusable element in the modal
            const firstFocusable = focusableElements[0];
            if (firstFocusable && document.activeElement !== firstFocusable) {
              firstFocusable.focus();
            }
          }
        }
        this.blurTimeoutId = null;
      }, 100);
    }
  }

  // --- File operations ---
  onFileSelected(event: Event): void {
    event.stopPropagation();
    const input = event.target as HTMLInputElement;
    
    // Clear blur timeout since file selection happened
    if (this.blurTimeoutId) {
      clearTimeout(this.blurTimeoutId);
      this.blurTimeoutId = null;
    }
    
    if (!input.files || input.files.length === 0) {
      // User cancelled the file dialog - reset the input and return
      input.value = '';
      // Keep fileDialogOpen flag for a bit longer to prevent modal close
      setTimeout(() => {
        this.fileDialogOpen = false;
      }, 200);
      return;
    }
    
    // Files were selected - reset the flag
    this.fileDialogOpen = false;

    const selectedFiles = Array.from(input.files);
    const maxSizeBytes = this.maxFileSizeMB * 1024 * 1024; // Convert MB to bytes
    const validFiles: File[] = [];
    const invalidFiles: string[] = [];

    // Validate file sizes
    selectedFiles.forEach((file) => {
      if (file.size > maxSizeBytes) {
        invalidFiles.push(file.name);
      } else {
        validFiles.push(file);
      }
    });

    // Show error message for files that exceed the size limit
    if (invalidFiles.length > 0) {
      const fileList = invalidFiles.join(', ');
      this.toastr.error(
        `The following image(s) exceed ${this.maxFileSizeMB}MB and cannot be uploaded: ${fileList}`,
        'File Size Error'
      );
    }

    // Only add valid files
    if (validFiles.length > 0) {
      this.files.push(...validFiles);

      // Generate preview URLs only for valid files
      validFiles.forEach((file) => {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.previews.push(e.target.result);
        };
        reader.readAsDataURL(file);
      });

      this.onChange(this.files);
    }

    // Reset the input so the same file can be selected again if needed
    input.value = '';
  }

  removeFile(index: number): void {
    this.previews.splice(index, 1);
    this.onChange(this.files);
  }

  @Output() imageRemoved = new EventEmitter<number>();

  removeExistingImage(id: number): void {
    this.existingImages = this.existingImages.filter((img) => img.id !== id);
    this.imageRemoved.emit(id);
  }

  fullUrl(url: string): string {
    return environment.appUrl + url;
  }
}
