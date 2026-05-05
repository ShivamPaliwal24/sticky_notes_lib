import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StickyNotesLib } from './sticky-notes-lib';

describe('StickyNotesLib', () => {
  let component: StickyNotesLib;
  let fixture: ComponentFixture<StickyNotesLib>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StickyNotesLib],
    }).compileComponents();

    fixture = TestBed.createComponent(StickyNotesLib);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
