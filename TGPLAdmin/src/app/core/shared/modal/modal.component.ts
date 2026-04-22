import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  NgZone,
  Output,
  ViewChild,
} from '@angular/core';
import { MapCommandService } from '../location-picker/MapCommandService';
declare var $: any;
@Component({
  selector: 'app-modal',
  imports: [],
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.css',
})
export class ModalComponent implements AfterViewInit {
  constructor(
    private zone: NgZone,
    private mapCmd: MapCommandService,
  ) {}
  @ViewChild('modalRoot', { static: false })
  modalRoot!: ElementRef;
  ngAfterViewInit(): void {
    $(this.modalRoot.nativeElement).on('shown.bs.modal', () => {
      // Ensure Angular zone is triggered
      this.zone.run(() => {
        this.mapCmd.invalidateMap();
        this.opened.emit();
      });
    });
  }
  @Input() modalId = 'genericModal';
  @Input() title = 'Modal Title';
  @Output() onConfirm = new EventEmitter<void>();
  @Output() opened = new EventEmitter<void>();

  confirm() {
    this.onConfirm.emit();
  }
}
