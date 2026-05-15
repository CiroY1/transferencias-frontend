import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Extracto } from './extracto';

describe('Extracto', () => {
  let component: Extracto;
  let fixture: ComponentFixture<Extracto>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Extracto]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Extracto);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
