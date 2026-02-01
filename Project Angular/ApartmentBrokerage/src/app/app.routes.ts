import { Routes } from '@angular/router';
import { SingleProperty } from './single-property/single-property';
import { Home } from './home/home';
import {AddProperty} from '../app/add-property/add-property'
import {SingleBrokerage} from '../app/single-brokerage/single-brokerage'
import {OpenPage} from '../app/open-page/open-page'
export const routes: Routes = [
{ 
    path: '', 
    component: OpenPage 

  },
  { 
    path: 'property-details/:id', 
    component: SingleProperty 

  },
      { 
    path: 'add-property', 
    component: AddProperty 
  },
      { 
    path: 'Brokerage-details/:id', 
    component: SingleBrokerage 
  },
  { 
    path: 'add-property/:id',
    component: AddProperty
   },
    { 
    path: 'Home',
    component: Home
   },
  
  
  {
    
    path: '**', 
    redirectTo: '' 
 
  },

];
