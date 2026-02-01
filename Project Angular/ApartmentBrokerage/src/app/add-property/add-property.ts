// import { Component, OnInit } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormBuilder, FormGroup, Validators, FormArray, FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
// import { DataService } from '../service/data-service'
// @Component({
//   selector: 'app-add-property',
//   standalone: true,
//   imports: [CommonModule, ReactiveFormsModule, FormsModule],
//   templateUrl: './add-property.html',
//   styleUrl: './add-property.css',
// })
// export class AddProperty implements OnInit {
//   propertyForm!: FormGroup;
//   selectedFiles: File[] = [];
//   sortOrder: 'name' | 'commission' = 'name';
//   brokers: any[] = [];
//   propertyTypes: any[] = [];
//   propertyStatuses: any[] = [];
//   airDirections: any[] = [];
//   featuresList: any[] = [];

//  constructor(
//     private fb: FormBuilder,
//     private propertyService: DataService
//   ) {}

//    ngOnInit(): void {
//     this.initForm();
//     this.loadDataFromDB();
//   }

//     private initForm() {
//     this.propertyForm = this.fb.group({
//       city: ['', [Validators.required, Validators.maxLength(30)]],
//       street: ['', [Validators.required, Validators.maxLength(50)]],
//       house_number: ['', Validators.maxLength(6)],
//       total_floors: [null],
//       number_of_rooms: [null, [Validators.required, Validators.min(1)]],
//       property_size: [null, [Validators.required, Validators.min(1)]],
//       price: [null, [Validators.required, Validators.min(0)]],
//       open_view: [false],
//       propertyTypeId: [null, Validators.required],
//       propertyStatusId: [null, Validators.required],
//       brokerId: [null, Validators.required], // שדה חובה בטופס
//       selectedAirDirections: this.fb.array([]),
//       selectedFeatures: this.fb.array([])
//     });
//   }

//     private loadDataFromDB() {
//     this.propertyService.getBrokers().subscribe((res: any) => { this.brokers = res; this.applySort(); });
//     this.propertyService.getPropertyTypes().subscribe((res: any) => this.propertyTypes = res);
//     this.propertyService.getPropertyStatuses().subscribe((res: any) => this.propertyStatuses = res);
//     this.propertyService.getAirDirections().subscribe((res: any) => this.airDirections = res);
//     this.propertyService.getFeatures().subscribe((res: any) => this.featuresList = res);
//   }

//     onSortChange(newOrder: 'name' | 'commission') {
//     this.sortOrder = newOrder;
//     this.applySort();
//   }
//     applySort() {
//     if (this.sortOrder === 'name') {
//       this.brokers.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'he'));
//     } else {
//       this.brokers.sort((a, b) => (a.BrokeragePercentages || 0) - (b.BrokeragePercentages || 0));
//     }
//   }
//     selectBroker(id: number) {
//     this.propertyForm.get('brokerId')?.setValue(id);
//     this.propertyForm.get('brokerId')?.markAsDirty();
//   }
//     onCheckboxChange(e: any, arrayName: string) {
//     const checkArray: FormArray = this.propertyForm.get(arrayName) as FormArray;
//     const value = Number(e.target.value);
//     if (e.target.checked) {
//       checkArray.push(new FormControl(value));
//     } else {
//       let i: number = 0;
//       checkArray.controls.forEach((item: any) => {
//         if (item.value === value) {
//           checkArray.removeAt(i);
//           return;
//         }
//         i++;
//       });
//     }
//   }

//    onFileSelected(event: any) {
//     const files = event.target.files;
//     if (files) this.selectedFiles = Array.from(files);
//   }
  
//  private markFormGroupTouched(formGroup: FormGroup) {
//     Object.values(formGroup.controls).forEach(control => {
//       control.markAsTouched();
//       if ((control as any).controls) {
//         this.markFormGroupTouched(control as FormGroup);
//       }
//     });
//   }

//     onSubmit() {
//     if (this.propertyForm.invalid) {
//       this.markFormGroupTouched(this.propertyForm);
//       alert('נא למלא את כל שדות החובה');
//       return;
//     }

//     const rawData = this.propertyForm.value;
//     const formData = new FormData();

//     // מבנה האובייקט בדיוק לפי ה-SQL שלך
//     const spRequest = {
//       procedureName: 'CreateFullProperty', 
//       parameters: {
//         city: rawData.city,
//         street: rawData.street,
//         house_number: rawData.house_number || '',
//         total_floors: rawData.total_floors || 0,
//         open_view: rawData.open_view ? 1 : 0,
//         number_of_rooms: rawData.number_of_rooms,
//         property_size: rawData.property_size,
//         price: rawData.price,
//         photos_and_videos: '', // מנוהל בשרת
//         date_up_to_sale: new Date().toISOString().split('T')[0],

//         brokerId: Number(rawData.brokerId), // וודאי שזה תואם לשם ב-SQL

        
//         // התאמה לפרמטרים ב-SP
//         PropertyTypeId: Number(rawData.propertyTypeId),
//         PropertyStatusId: Number(rawData.propertyStatusId),
//         AirDirectionId: rawData.selectedAirDirections[0] || null,
//         FeatureIds: rawData.selectedFeatures.join(',') // ה-SP שלך יודעת לקבל NVARCHAR(MAX) מופרד בפסיקים



//       }
      
//     };

//     formData.append('request', JSON.stringify(spRequest));

//     // שליחת התמונות תחת השם 'images' (כמו שראינו בקוד הישן שלך)
//     this.selectedFiles.forEach((file) => {
//       formData.append('images', file, file.name);
//     });

//     this.propertyService.addProperty(formData).subscribe({
//       next: (res) => {
//         alert('הנכס נשמר בהצלחה בבסיס הנתונים!');
//         this.propertyForm.reset();
//         this.selectedFiles = [];
//       },
//       error: (err) => {
//         console.error('Submission Error:', err);
//         alert('שגיאה בשמירה. וודאי שה-URL ב-Service תקין ושמות השדות תואמים ל-SP.');
//       }
//     });
//   }
 
// }





import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, FormArray, FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { DataService } from '../service/data-service'
@Component({
  selector: 'app-add-property',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './add-property.html',
  styleUrl: './add-property.css',
})
export class AddProperty implements OnInit {
  propertyForm!: FormGroup;
  selectedFiles: File[] = [];
  sortOrder: 'name' | 'commission' = 'name';
  brokers: any[] = [];
  propertyTypes: any[] = [];
  propertyStatuses: any[] = [];
  airDirections: any[] = [];
  featuresList: any[] = [];

 constructor(
    private fb: FormBuilder,
    private propertyService: DataService,
    private route: ActivatedRoute
  ) {}

  propertyId: string | null = null;
  isEditMode = false;

   ngOnInit(): void {
    this.initForm();
    this.loadDataFromDB();
    this.propertyId= this.route.snapshot.paramMap.get('id')
    if(this.propertyId){
      this.isEditMode = true;
      this.loadPropertyForEdit(this.propertyId);
    }
    
  }

    private initForm() {
    this.propertyForm = this.fb.group({
      city: ['', [Validators.required, Validators.maxLength(30)]],
      street: ['', [Validators.required, Validators.maxLength(50)]],
      house_number: ['', Validators.maxLength(6)],
      total_floors: [null],
      number_of_rooms: [null, [Validators.required, Validators.min(1)]],
      property_size: [null, [Validators.required, Validators.min(1)]],
      price: [null, [Validators.required, Validators.min(0)]],
      open_view: [false],
      propertyTypeId: [null, Validators.required],
      propertyStatusId: [null, Validators.required],
      brokerId: [null, Validators.required], // שדה חובה בטופס
      selectedAirDirections: this.fb.array([]),
      selectedFeatures: this.fb.array([])
    });
  }

    private loadDataFromDB() {
    this.propertyService.getBrokers().subscribe((res: any) => { this.brokers = res; this.applySort(); });
    this.propertyService.getPropertyTypes().subscribe((res: any) => this.propertyTypes = res);
    this.propertyService.getPropertyStatuses().subscribe((res: any) => this.propertyStatuses = res);
    this.propertyService.getAirDirections().subscribe((res: any) => this.airDirections = res);
    this.propertyService.getFeatures().subscribe((res: any) => this.featuresList = res);
  }

  private loadPropertyForEdit(id: string) {
  this.propertyService.loadPropertyData(id).subscribe({
    next: (res: any) => {
      if (res && res.length > 0) {
        const p = res[0]; 

      this.propertyForm.patchValue({
          city: p.city,
          street: p.street,
          house_number: p.house_number,
          total_floors: p.total_floors,
          number_of_rooms: p.number_of_rooms,
          property_size: p.property_size,
          price: p.price,
          open_view: p.open_view === 1 || p.open_view === true,
          propertyTypeId: p.PropertyTypeId,
          propertyStatusId: p.PropertyStatusId,
          brokerId: p.broker_id
        });
      this.fillFormArrays(p);
      }
    },
    error: (err) => console.error('שגיאה בטעינת נכס לעריכה', err)
  });
}

private fillFormArrays(p: any) {
  // מילוי כיווני אוויר
  if (p.AirDirectionId) {
    const airArray = this.propertyForm.get('selectedAirDirections') as FormArray;
    airArray.clear(); // ניקוי שאריות אם היו
    airArray.push(new FormControl(Number(p.AirDirectionId)));
  }

  // מילוי תוספות (Features) - בהנחה שהן מגיעות כרשימה מופרדת בפסיקים מה-SP
  if (p.FeatureIds) {
    const featureArray = this.propertyForm.get('selectedFeatures') as FormArray;
    featureArray.clear();
    const ids = p.FeatureIds.split(',').map((id: string) => Number(id.trim()));
    ids.forEach((id: number) => featureArray.push(new FormControl(id)));
  }
}

    onSortChange(newOrder: 'name' | 'commission') {
    this.sortOrder = newOrder;
    this.applySort();
  }
    applySort() {
    if (this.sortOrder === 'name') {
      this.brokers.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'he'));
    } else {
      this.brokers.sort((a, b) => (a.BrokeragePercentages || 0) - (b.BrokeragePercentages || 0));
    }
  }
    selectBroker(id: number) {
    this.propertyForm.get('brokerId')?.setValue(id);
    this.propertyForm.get('brokerId')?.markAsDirty();
  }
    onCheckboxChange(e: any, arrayName: string) {
    const checkArray: FormArray = this.propertyForm.get(arrayName) as FormArray;
    const value = Number(e.target.value);
    if (e.target.checked) {
      checkArray.push(new FormControl(value));
    } else {
      let i: number = 0;
      checkArray.controls.forEach((item: any) => {
        if (item.value === value) {
          checkArray.removeAt(i);
          return;
        }
        i++;
      });
    }
  }

   onFileSelected(event: any) {
    const files = event.target.files;
    if (files) this.selectedFiles = Array.from(files);
  }
  
 private markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();
      if ((control as any).controls) {
        this.markFormGroupTouched(control as FormGroup);
      }
    });
  }
onSubmit() {
  if (this.propertyForm.invalid) {
    this.markFormGroupTouched(this.propertyForm);
    return;
  }

  const rawData = this.propertyForm.value;
  
  // יצירת אובייקט פרמטרים נקי - רק מה שקיים ב-Stored Procedure
  const sqlParams: any = {
    city: rawData.city,
    street: rawData.street,
    house_number: rawData.house_number || '',
    total_floors: Number(rawData.total_floors) || 0,
    open_view: rawData.open_view ? 1 : 0,
    number_of_rooms: Number(rawData.number_of_rooms),
    property_size: Number(rawData.property_size),
    price: Number(rawData.price),
    photos_and_videos: '', // חובה להשאיר ריק, ה-C# ימלא זאת
    date_up_to_sale: new Date().toISOString().split('T')[0],
    PropertyTypeId: Number(rawData.propertyTypeId),
    PropertyStatusId: Number(rawData.propertyStatusId),
    AirDirectionId: rawData.selectedAirDirections[0] ? Number(rawData.selectedAirDirections[0]) : null,
    FeatureIds: rawData.selectedFeatures.join(','),
    brokerId: Number(rawData.brokerId)
  };

  // הוספת ה-ID רק אם אנחנו במצב עריכה
  if (this.isEditMode) {
    sqlParams.PropertyID = Number(this.propertyId);
  }

  const spRequest = {
    ProcedureName: this.isEditMode ? 'UpdatePropertyFull' : 'CreateFullProperty',
    Parameters: sqlParams
  };

  const formData = new FormData();
  formData.append('request', JSON.stringify(spRequest));

  if (this.selectedFiles.length > 0) {
    this.selectedFiles.forEach((file) => {
      formData.append('images', file, file.name);
    });
  }

this.propertyService.addProperty(formData, this.isEditMode).subscribe({    next: (res) => {
      alert(this.isEditMode ? 'הנכס עודכן בהצלחה!' : 'הנכס נוסף בהצלחה!');
    },
    error: (err) => {
      console.error('Full Error Object:', err);
      // השגיאה שראית בתמונה 3 מגיעה לכאן
      const errorMsg = err.error?.Details || err.error?.Error || 'שגיאה ב-SQL';
      alert('שגיאה בשמירה: ' + errorMsg);
    }
  });
}
}
