import { Component,OnInit } from '@angular/core';
import {RouterLink} from '@angular/router'
import {DataService,Property} from '../service/data-service'
import {FilterBar } from '../filter-bar/filter-bar'
import { CommonModule } from '@angular/common'

@Component({
  selector: 'app-home',
  imports: [FilterBar, RouterLink,CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
    constructor(private dataService:DataService){}
    properties: Property[] = [];


//פונקציה של אליש לתמונות
getImageUrl(photoString: string | null | undefined): string {
  if (!photoString || photoString.trim() === '') {
    return 'assets/no-image.png'; 
  }
  let firstPhoto = photoString.split(',')[0].trim();
  if (firstPhoto.includes('http') && firstPhoto.includes('localhost')) {
    const realUrlIndex = firstPhoto.lastIndexOf('http');
    return firstPhoto.substring(realUrlIndex);
  }
  if (firstPhoto.startsWith('http')) {
    return firstPhoto;
  }
  return `https://localhost:7057/uploads/${firstPhoto}`;
}







    ngOnInit(){
       console.log('Home נטען')
       this.dataService.getAllProperties().subscribe({
        next:(date)=>{
          this.properties=date;
          console.log('הנונים הגיעו',date)
        },
       error: (err) => console.error('שגיאה בשליפת הנתונים:', err)
       });
    }
 updateProperties(filters: any) {
  const cleanFilters = Object.fromEntries(
    Object.entries(filters).filter(([_, value]) => value !== null && value !== '')
  );
  console.log('הנתונים שנשלחים לסינון:', filters); 
  this.dataService.SearchProperties(cleanFilters).subscribe({
    next: (data) => {
      this.properties = data; 
      console.log('נתונים חדשים לאחר סינון:', data);
    },
    error: (err) => console.error('הסינון נכשל:', err)
  });
}
   
      
    
}
