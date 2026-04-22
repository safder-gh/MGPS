import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { GenericFormComponent } from '../../../core/shared/generic-form/generic-form.component';
import { GenericFormConfig } from '../../../core/shared/generic-form-config';
import { FormField } from '../../../core/shared/form-field.model';
import { GenericSelectionListComponent } from '../../../core/shared/generic-checkbox-list/generic-checkbox-list.component';
import { Base } from '../../../core/shared/base.model';
import { ToastrService } from 'ngx-toastr';
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { Part } from '../Part.model';
import { VehicleModelsService } from '../../VehicleModel/VehicleModels.service';
import { VehicleModel } from '../../VehicleModel/VehicleModel.model';
import { PartBrandsService } from '../../PartBrand/PartBrands.service';
import { PartCategorysService } from '../../PartCategory/PartCategorys.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-Part-form',
  imports: [GenericFormComponent, GenericSelectionListComponent],
  templateUrl: './Part-form.component.html',
  styleUrl: './Part-form.component.css',
})
export class PartFormComponent
  implements GenericFormConfig<Part>, OnChanges, OnInit
{
  constructor(
    private toastr: ToastrService,
    private vehicleModelService: VehicleModelsService,
    private partBrandsService: PartBrandsService,
    private partCategoriesService: PartCategorysService
  ) {}
  ngOnInit(): void {
    this.loadVehicleModels();
    this.loadPartBrands();
    this.loadPartCategories();
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
      this.selectedVehicleModelIds = (
        this.entity?.compatableModels!.filter(
          (id): id is number => id !== undefined && id !== null
        ) ?? []
      )
        .map((r) => {
          return (r as unknown as Base).id;
        })
        .filter((id): id is number => id !== undefined && id !== null);
      this.fields[
        this.fields.findIndex((item) => item['key'] === 'images')
      ].options = this.entity?.images;
    }
  }
  @ViewChild('genericVehicleModelList')
  genericVehicleModelList!: GenericSelectionListComponent<Part>;

  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<Part>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: Part; // for edit mode
  brands: Base[] = [];
  categories: Base[] = [];
  vehicleModels: VehicleModel[] = [];
  selectedVehicleModelIds: number[] = [];
  fields: FormField<Part>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'Title', type: 'text', required: true },
    {
      key: 'stockQuantity',
      label: 'Stock Quantity',
      type: 'number',
      required: true,
      allowedZero: true,
    },
    { key: 'sku', label: 'Stock Keeping Unit', type: 'text' },
    { key: 'price', label: 'Price', type: 'number', required: true },
    {
      key: 'categoryId',
      label: 'Category',
      type: 'select',
      options: this.categories,
      required: true,
    },
    {
      key: 'brandId',
      label: 'Brand',
      type: 'select',
      options: this.brands,
      required: true,
    },
    {
      key: 'images',
      label: 'Images',
      type: 'fileupload',
      options: [],
    },
    { key: 'available', label: 'Available', type: 'checkbox' },
  ];
  handleSave(model: Part) {
    model.compatableModels = this.genericVehicleModelList.getSelectedIds();
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
  loadVehicleModels() {
    this.vehicleModelService.getAll('vehiclemodel').subscribe({
      next: (res) => {
        this.vehicleModels = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  loadPartBrands() {
    this.partBrandsService.getAll('PartBrands').subscribe({
      next: (res) => {
        this.brands = res.data;
        this.fields[
          this.fields.findIndex((item) => item['key'] === 'brandId')
        ].options = this.brands;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  loadPartCategories() {
    this.partCategoriesService.getAll('PartCategory').subscribe({
      next: (res) => {
        this.categories = res.data;
        this.fields[
          this.fields.findIndex((item) => item['key'] === 'categoryId')
        ].options = this.categories;
      },
      error: (err) => {
        this.toastr.error(err.message);
      },
    });
  }
}
