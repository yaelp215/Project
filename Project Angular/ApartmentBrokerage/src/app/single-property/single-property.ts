import { Component ,OnInit} from '@angular/core';
import {RouterLink, ActivatedRoute } from '@angular/router';
import {DataService} from '../service/data-service'
import { DatePipe,DecimalPipe,CommonModule } from '@angular/common';
@Component({
  selector: 'app-single-property',
imports: [RouterLink, DatePipe, DecimalPipe, CommonModule],
  templateUrl: './single-property.html',
  styleUrl: './single-property.css',
})
export class SingleProperty implements OnInit{
  property: any;
  galleryImages: string[] = []; 
  selectedImage: string = '';   
  showAgentDetails: boolean = false; 


  constructor(
    private route: ActivatedRoute,
    private dataService: DataService
  ) {}
  ngOnInit() {
   const id = this.route.snapshot.paramMap.get('id');
  if (id) {
    this.dataService.loadPropertyData(id).subscribe({
      next: (res) => {
        if (res && res.length > 0) {
          this.property = res[0];
          console.log('פרטי הנכס התקבלו:', this.property);
           if (this.property.photos_and_videos) {
              this.galleryImages = this.property.photos_and_videos.split(',');
              this.selectedImage = this.galleryImages[0];
            }

        }
      },
      error: (err) => console.error('שגיאה בשליפה:', err)
    });
  }
  }
  changeMainImage(imgName: string) {
    this.selectedImage = imgName;
  }


  //טיפול במתווך
// goToBroker() {
//   const bId = this.property?.idBroker; // השם המדויק מה-SQL
//   if (bId) {
//     this.router.navigate(['/broker-details', bId]);
//   }
// }

//   toggleBrokerDetails() {
//     this.showAgentDetails = !this.showAgentDetails;
//   }

}



