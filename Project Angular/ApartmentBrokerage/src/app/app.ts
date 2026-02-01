import { Component, signal } from '@angular/core';
import { RouterOutlet,RouterModule } from '@angular/router';
import {Home} from './home/home'
import {FilterBar } from '../app/filter-bar/filter-bar'


@Component({
  selector: 'app-root',
  imports: [RouterOutlet,Home,FilterBar,RouterModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('ApartmentBrokerage');
}
