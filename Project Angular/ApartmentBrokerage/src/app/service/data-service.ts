import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';



export interface Property {
  PropertyID: number;               
  city: string;             
  street: string;
  house_number?: string;  
  total_floors?: number;   
  open_view: boolean;       
  number_of_rooms: number;
  property_size: number;
  price: number;            
  photos_and_videos?: string;
  date_up_to_sale?: Date | string; 
}
@Injectable({
  providedIn: 'root',
})
export class DataService {
  private apiUrl='https://localhost:7057/api/Exec';
  constructor(private http:HttpClient){}

 private execute(procedureName: string, parameters: any = {}): Observable<any> {
    const body = {
      ProcedureName: procedureName,
      Parameters: parameters
    };
    return this.http.post(this.apiUrl, body);
  }

  getBrokers() { 
    console.log("no מתווך")
    return this.execute('GetAllBrokers'); 
  }

  getPropertyTypes() { 
    return this.execute('GetAllPropertyTypes'); 
  }
   getPropertyStatuses() { 
    return this.execute('GetAllPropertyStatus'); 
  }

   getAirDirections() { 
    return this.execute('GetAllAirDirections'); 
  }
   getFeatures() { 
    return this.execute('GetAllFeatures'); 
  }

  addProperty(formData: FormData, isEdit: boolean) {
    if(isEdit){
       return this.http.post(`${this.apiUrl}/UpdatePropertyWithImages`, formData);
    }
   return this.http.post(`${this.apiUrl}/AddPropertyWithImages`, formData);
  } 
   getAllProperties(){
return this.execute('GetAllProperties'); 
}
   SearchProperties(filters: any){
  return this.execute('SearchProperties',filters)
}
loadPropertyData(propertyId: string){
   return this.execute('GetPropertyById', { PropertyId: propertyId })
}

getBrokersBId(brokerID:string){
  return this.execute('GetBrokerById', { BrokerID: brokerID })
}

}




