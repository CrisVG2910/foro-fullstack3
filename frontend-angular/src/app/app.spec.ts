
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';


describe('App - ForoFullStack3', () => {
  let fixture: ComponentFixture<App>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],

      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting()
      ]

    }).compileComponents();

    fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('debe crear el componente principal', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('debe mostrar el nombre ForoFullStack3', () => {
    const html = fixture.nativeElement as HTMLElement;
    const marca = html.querySelector('.navbar-brand');

    expect(marca).not.toBeNull();
    expect(marca?.textContent).toContain('ForoFullStack3');
  });

  it('debe mostrar las opciones de acceso sin sesión', () => {
    const html = fixture.nativeElement as HTMLElement;

    expect(html.textContent).toContain('Iniciar sesión');
    expect(html.textContent).toContain('Registrarse');
  });

  it('debe abrir y cerrar el menú responsive', () => {
    const boton = fixture.nativeElement.querySelector(
      '.navbar-toggler'
    ) as HTMLButtonElement;

    expect(boton.getAttribute('aria-expanded')).toBe('false');

    boton.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.menuAbierto()).toBe(true);
    expect(boton.getAttribute('aria-expanded')).toBe('true');

    fixture.componentInstance.cerrarMenu();
    fixture.detectChanges();

    expect(fixture.componentInstance.menuAbierto()).toBe(false);
    expect(boton.getAttribute('aria-expanded')).toBe('false');
  });
});
