import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SingleBrokerage } from './single-brokerage';

describe('SingleBrokerage', () => {
  let component: SingleBrokerage;
  let fixture: ComponentFixture<SingleBrokerage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SingleBrokerage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SingleBrokerage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
