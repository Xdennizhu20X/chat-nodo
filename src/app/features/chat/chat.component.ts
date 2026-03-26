import { Component, inject, signal, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ChatService } from '../../core/services/chat.service';
import { AuthService } from '../../core/services/auth.service';

interface Contacto {
  nombre: string;
  avatar: string;
  vista: string;
  hora: string;
}

const CONTACTOS_MOCK: Contacto[] = [
  { nombre: 'Carlos Armijos', avatar: 'https://i.pravatar.cc/150?img=11', vista: 'Hola, ¿qué tal, cómo estás?', hora: '12m' },
  { nombre: 'María Fernanda', avatar: 'https://i.pravatar.cc/150?img=47', vista: 'Oye, ¿qué tal?', hora: '1h' },
  { nombre: 'Luis Cabrera', avatar: 'https://i.pravatar.cc/150?img=57', vista: 'Ey, ¿vas a jugar hoy?', hora: '4h' }
];

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="flex h-screen w-full bg-white overflow-hidden font-[Inter] text-[#2d3435]">
      @if (mostrarModal()) {
        <div class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div class="bg-white rounded-xl shadow-lg w-full max-w-sm p-6 relative">
            <h3 class="text-lg font-bold text-[#2d3435] mb-2">Nuevo Chat</h3>
            <p class="text-sm text-[#5a6061] mb-5">Ingresa el nombre del contacto para iniciar una conversación.</p>
            <input type="text" [formControl]="nuevoContactoControl" placeholder="Ej: Pedro, Ana..." class="w-full h-10 px-3 py-2 border border-[#e0e0e0] rounded-lg text-sm mb-5 focus:outline-none focus:ring-1 focus:ring-[#2d3435] transition-all" (keydown.enter)="crearNuevoChat()">
            <div class="flex justify-end gap-3">
              <button (click)="cerrarModal()" class="px-4 py-2 text-sm font-medium text-[#5a6061] hover:bg-[#f2f4f4] rounded-lg transition-colors">Cancelar</button>
              <button (click)="crearNuevoChat()" class="px-4 py-2 text-sm font-medium bg-[#2d3435] text-white rounded-lg hover:bg-[#1a1f20] transition-colors">Empezar</button>
            </div>
          </div>
        </div>
      }

      <aside class="h-full w-72 flex-shrink-0 bg-[#f2f4f4] flex flex-col border-r border-[#e0e0e0]">
        <div class="px-5 pt-6 pb-6 flex items-center gap-3">
          <img src="https://isbensolution.com/images/alies/nodo.png" alt="Nodo Logo" class="h-14 w-auto object-contain" />
          <div>
            <p class="text-lg font-bold text-[#2d3435] leading-tight">Chat Nodo</p>
          </div>
        </div>
        <div class="px-4 pb-4">
          <button (click)="onNuevoChat()" class="w-full py-2 px-4 bg-[#2d3435] text-white rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-all active:scale-95 hover:bg-[#1a1f20]">
            <span class="material-symbols-outlined text-[18px]">add</span>
            Empezar nuevo chat
          </button>
        </div>
        <p class="px-5 pb-2 text-xs font-semibold text-[#5a6061] uppercase tracking-widest">Mensajes recientes</p>
        <div class="flex-grow overflow-y-auto px-3 space-y-1">
          @for (c of listaContactos(); track c.nombre) {
            <button (click)="seleccionarContacto(c)" class="w-full text-left px-3 py-3 rounded-lg transition-colors" [class]="contactoActivo()?.nombre === c.nombre ? 'bg-[#e4e9ea]' : 'hover:bg-[#e8ecec]'">
              <div class="flex gap-3 items-center">
                @if (c.avatar) {
                  <img [src]="c.avatar" [alt]="c.nombre" class="w-10 h-10 rounded-full object-cover flex-shrink-0"/>
                } @else {
                  <div class="w-10 h-10 rounded-full bg-[#dde4e5] flex items-center justify-center flex-shrink-0">
                    <span class="text-[#5f5e61] font-bold text-xs">{{ iniciales(c.nombre) }}</span>
                  </div>
                }
                <div class="flex-1 overflow-hidden">
                  <div class="flex justify-between items-center">
                    <span class="font-semibold text-sm truncate">{{ c.nombre }}</span>
                    <span class="text-[10px] text-[#5a6061] ml-2 flex-shrink-0">{{ c.hora }}</span>
                  </div>
                  <p class="text-xs text-[#5a6061] truncate mt-0.5">{{ chatService.getLastMessage(c.nombre) || c.vista }}</p>
                </div>
              </div>
            </button>
          }
        </div>
        <div class="px-3 py-4 border-t border-[#e0e0e0]">
          <button (click)="logout()" class="w-full flex items-center gap-3 px-3 py-2 text-sm text-[#5a6061] hover:bg-[#e4e9ea] rounded-lg transition-colors">
            <span class="material-symbols-outlined text-[20px]">logout</span>
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main class="flex-grow flex flex-col overflow-hidden bg-[#f9f9f9]">
        <header class="h-14 bg-white flex items-center px-6 gap-3 border-b border-[#e0e0e0] flex-shrink-0">
          @if (contactoActivo(); as c) {
            @if (c.avatar) {
              <img [src]="c.avatar" [alt]="c.nombre" class="w-8 h-8 rounded-full object-cover"/>
            } @else {
              <div class="w-8 h-8 rounded-full bg-[#dde4e5] flex items-center justify-center">
                <span class="text-xs font-bold text-[#5f5e61]">{{ iniciales(c.nombre) }}</span>
              </div>
            }
            <span class="font-semibold text-[#2d3435]">{{ c.nombre }}</span>
          } @else {
            <span class="text-[#5a6061] text-sm">Selecciona un chat</span>
          }
        </header>
        <div class="flex-grow overflow-y-auto" #chatContainer>
          @if (!contactoActivo()) {
            <div class="flex flex-col items-center justify-center h-full gap-3 text-center px-8">
              <span class="material-symbols-outlined text-5xl text-[#adb3b4]">chat_bubble_outline</span>
              <h2 class="text-lg font-semibold text-[#2d3435]">Sin chat seleccionado</h2>
              <p class="text-sm text-[#5a6061]">Selecciona un chat en la barra lateral.</p>
            </div>
          }
          @if (chatService.hasMessages()) {
            <div class="max-w-3xl mx-auto px-6 py-6 space-y-3">
              @for (msg of chatService.currentMessages(); track msg.id) {
                <div class="flex" [class.justify-end]="msg.isSelf">
                  <div class="max-w-[65%] px-4 py-2.5 text-sm leading-relaxed rounded-2xl shadow-sm" [class]="msg.isSelf ? 'bg-[#2d3435] text-white rounded-tr-sm' : 'bg-white text-[#2d3435] rounded-tl-sm border border-[#e0e0e0]'">
                    {{ msg.text }}
                  </div>
                </div>
              }
              <div class="h-2"></div>
            </div>
          }
        </div>
        @if (contactoActivo()) {
          <footer class="p-4 bg-[#f9f9f9] border-t border-[#e0e0e0] flex-shrink-0">
            <div class="max-w-3xl mx-auto flex items-end gap-2 bg-white px-3 py-2 rounded-xl border border-[#e0e0e0] shadow-sm">
              <textarea rows="1" placeholder="Escribe un mensaje..." [formControl]="mensajeControl" (keydown.enter)="onEnter($event)" class="flex-grow bg-transparent border-none focus:ring-0 focus:outline-none text-sm text-[#2d3435] placeholder:text-[#adb3b4] resize-none py-1.5 leading-relaxed"></textarea>
              <button (click)="enviar()" class="h-9 w-9 flex items-center justify-center bg-[#2d3435] text-white rounded-lg active:scale-90 transition-all hover:bg-[#1a1f20]">
                <span class="material-symbols-outlined text-[18px]" style="font-variation-settings:'FILL' 1;">send</span>
              </button>
            </div>
          </footer>
        }
      </main>
    </div>
  `
})
export class ChatComponent implements AfterViewChecked {
  readonly chatService = inject(ChatService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  @ViewChild('chatContainer') private scrollContainer!: ElementRef<HTMLElement>;

  readonly contactoActivo = signal<Contacto | null>(null);
  readonly mensajeControl = new FormControl('');

  readonly listaContactos = signal<Contacto[]>(CONTACTOS_MOCK);
  readonly mostrarModal = signal(false);
  readonly nuevoContactoControl = new FormControl('');

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  seleccionarContacto(contacto: Contacto): void {
    this.contactoActivo.set(contacto);
    this.chatService.loadChatForContact(contacto.nombre);
  }

  onNuevoChat(): void {
    this.nuevoContactoControl.setValue('');
    this.mostrarModal.set(true);
  }

  cerrarModal(): void {
    this.mostrarModal.set(false);
  }

  crearNuevoChat(): void {
    const nombre = this.nuevoContactoControl.value?.trim();
    if (!nombre) return;

    const existe = this.listaContactos().find(c => c.nombre.toLowerCase() === nombre.toLowerCase());

    if (existe) {
      this.seleccionarContacto(existe);
    } else {
      const nuevoContacto: Contacto = {
        nombre: nombre,
        avatar: '',
        vista: 'Inicia la conversación',
        hora: 'Ahora'
      };
      this.listaContactos.update(list => [nuevoContacto, ...list]);
      this.seleccionarContacto(nuevoContacto);
    }
    this.cerrarModal();
  }

  onEnter(event: Event): void {
    if (!(event as KeyboardEvent).shiftKey) {
      event.preventDefault();
      this.enviar();
    }
  }

  enviar(): void {
    const texto = this.mensajeControl.value?.trim();
    if (!texto) return;

    this.chatService.sendMessage(texto);
    this.mensajeControl.setValue('');
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  iniciales(nombre: string): string {
    return nombre.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
  }

  private scrollToBottom(): void {
    try {
      const el = this.scrollContainer.nativeElement;
      el.scrollTop = el.scrollHeight;
    } catch (_) { }
  }
}
