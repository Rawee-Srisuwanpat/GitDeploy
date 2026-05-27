/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { DocushareComponent } from './docushare.component';

describe('AnalyzeComponentComponent', () => {
  let component: DocushareComponent;
  let fixture: ComponentFixture<DocushareComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DocushareComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DocushareComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
