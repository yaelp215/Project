import { Component,OnInit } from '@angular/core';
import {RouterLink, ActivatedRoute ,Router} from '@angular/router';
import {DataService} from '../service/data-service'
import { FormsModule } from '@angular/forms';


@Component({
  selector: 'app-single-brokerage',
  imports: [RouterLink,FormsModule],
  templateUrl: './single-brokerage.html',
  styleUrl: './single-brokerage.css',
})
export class SingleBrokerage implements OnInit {
  showModal: boolean = false;
appointmentName: string = '';
appointmentDate: string = '';
   broker: any;
   constructor(
     private routes: Router,
    private route: ActivatedRoute,
    private dataService: DataService
  ) {}
  ngOnInit() {
  const id = this.route.snapshot.paramMap.get('id');

  if (id) {
    this.dataService.getBrokersBId(id).subscribe({
      next: (res) => {
        if (res && res.length > 0) {
          this.broker = res[0];
          console.log('פרטי המתווך התקבלו:', this.broker);
        }
      },
      error: (err) => console.error('שגיאה בשליפה:', err)
    });

}
}



confirmAppointment() {
  if (this.appointmentName && this.appointmentDate) {
    console.log('פגישה נקבעה ל:', this.appointmentName, 'בתאריך:', this.appointmentDate);
    alert('הפגישה נקבעה בהצלחה!');
    this.routes.navigate(['/Home']);
    this.showModal = false;
  } else {
    alert('אנא מלא את כל הפרטים');
  }
}
}
