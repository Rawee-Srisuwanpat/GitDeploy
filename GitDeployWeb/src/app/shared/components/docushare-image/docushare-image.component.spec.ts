/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { DocushareImageComponent } from './docushare-image.component';

describe('AnalyzeComponentComponent', () => {
  let component: DocushareImageComponent;
  let fixture: ComponentFixture<DocushareImageComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DocushareImageComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DocushareImageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
