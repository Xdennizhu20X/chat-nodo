import { Injectable, signal, inject, computed } from '@angular/core';
import { Message } from '../models/message.model';
import { AuthService } from './auth.service';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { environment } from '../../../environments/environment';

const HISTORY_KEY = 'chat_database_v3';

@Injectable({ providedIn: 'root' })
export class ChatService {
    private readonly authService = inject(AuthService);
    private chatData = new Map<string, Message[]>();
    private geminiClient = new GoogleGenerativeAI(environment.geminiApiKey);

    readonly activeContact = signal<string | null>(null);
    readonly currentMessages = signal<Message[]>([]);
    readonly hasMessages = computed(() => this.currentMessages().length > 0);

    constructor() {
        this.restoreDatabase();
    }

    loadChatForContact(contactName: string): void {
        this.activeContact.set(contactName);
        const msgs = this.chatData.get(contactName) || [];
        this.currentMessages.set(msgs);
    }

    getLastMessage(contactName: string): string | null {
        const msgs = this.chatData.get(contactName);
        if (!msgs || msgs.length === 0) return null;
        return msgs[msgs.length - 1].text;
    }

    clearActiveChat(): void {
        this.activeContact.set(null);
        this.currentMessages.set([]);
    }

    sendMessage(text: string): void {
        const contact = this.activeContact();
        if (!contact || !text.trim()) return;

        const sender = this.authService.currentUser()?.username ?? 'Yo';
        const cleanText = text.trim();
        const newMessage: Message = {
            id: Date.now(),
            text: cleanText,
            sender,
            timestamp: new Date(),
            isSelf: true
        };

        this.currentMessages.update(prev => [...prev, newMessage]);
        this.chatData.set(contact, this.currentMessages());
        this.persistDatabase();

        this.triggerAIResponse(contact);
    }

    private async triggerAIResponse(contactName: string): Promise<void> {
        try {
            const transcript = this.chatData.get(contactName)?.map(m => {
                const prefix = m.isSelf ? 'Yo: ' : `${contactName}: `;
                return prefix + m.text;
            }).join('\n') || '';

            const guionFinal = `${transcript}\n${contactName}: `;

            const model = this.geminiClient.getGenerativeModel({
                model: "gemini-2.5-flash",
                systemInstruction: `Eres ${contactName}, un estudiante universitario charlando por WhatsApp con un compañero de clase. Tu tono debe ser casual, moderno y 100% natural, usando un español neutro universal sin modismos específicos de ningún país latino. Responde mensajes cortos y directos de una sola línea, tal como lo haría alguien chateando en su día a día. Comete errores ocasionales de puntuación para sonar más humano. NO suenes como un asistente.`
            });

            const result = await model.generateContent(guionFinal);
            const respuestaBruta = result.response.text().trim();
            const respuestaIA = respuestaBruta.replace(/\*\*/g, '').replace(new RegExp(`^${contactName}:\\s*`, 'i'), '');

            const replyMsg: Message = {
                id: Date.now(),
                text: respuestaIA,
                sender: contactName,
                timestamp: new Date(),
                isSelf: false
            };

            const currentList = this.chatData.get(contactName) || [];
            const newList = [...currentList, replyMsg];

            this.chatData.set(contactName, newList);
            this.persistDatabase();

            if (this.activeContact() === contactName) {
                this.currentMessages.set(newList);
            }
        } catch (error: any) {
            console.error("Error AI:", error);
            const razon = error?.message || String(error) || "Error desconocido";
            this.fallbackAIResponse(contactName, razon);
        }
    }

    private fallbackAIResponse(contactName: string, errorReason: string): void {
        const replyMsg: Message = {
            id: Date.now(),
            text: `No se pudo conectar: ${errorReason}`,
            sender: contactName,
            timestamp: new Date(),
            isSelf: false
        };

        const currentList = this.chatData.get(contactName) || [];
        const newList = [...currentList, replyMsg];
        this.chatData.set(contactName, newList);
        this.persistDatabase();

        if (this.activeContact() === contactName) {
            this.currentMessages.set(newList);
        }
    }

    private restoreDatabase(): void {
        const storedJson = localStorage.getItem(HISTORY_KEY);
        if (storedJson) {
            const parsedRecord = JSON.parse(storedJson);
            for (const [key, value] of Object.entries(parsedRecord)) {
                this.chatData.set(key, value as Message[]);
            }
        }
        this.ensureDefaultMessages();
    }

    private ensureDefaultMessages(): void {
        let changed = false;
        const defaults = [
            { name: 'Carlos Armijos', text: 'Hola, ¿qué tal, cómo estás?' },
            { name: 'María Fernanda', text: 'Oye, ¿qué tal?' },
            { name: 'Luis Cabrera', text: 'Ey, ¿vas a jugar hoy?' }
        ];

        for (const def of defaults) {
            const msgs = this.chatData.get(def.name);
            if (!msgs || msgs.length === 0) {
                this.chatData.set(def.name, [{
                    id: Date.now() + Math.random(),
                    text: def.text,
                    sender: def.name,
                    timestamp: new Date(),
                    isSelf: false
                }]);
                changed = true;
            }
        }

        if (changed) {
            this.persistDatabase();
        }
    }

    private persistDatabase(): void {
        const jsonToSave = Object.fromEntries(this.chatData);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(jsonToSave));
    }
}
