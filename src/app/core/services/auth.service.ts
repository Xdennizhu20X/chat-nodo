import { Injectable, signal, inject } from '@angular/core';
import { User } from '../models/user.model';

const MOCK_USER = 'admin';
const MOCK_PASS = '1234';
const SESSION_KEY = 'chat_session';

@Injectable({ providedIn: 'root' })
export class AuthService {
    readonly currentUser = signal<User | null>(null);

    constructor() {
        this.restoreSession();
    }

    login(username: string, password: string): boolean {
        const isValid = username === MOCK_USER && password === MOCK_PASS;
        if (!isValid) return false;

        const user: User = { username };
        this.currentUser.set(user);
        localStorage.setItem(SESSION_KEY, JSON.stringify(user));
        return true;
    }

    logout(): void {
        this.currentUser.set(null);
        localStorage.removeItem(SESSION_KEY);
    }

    isLoggedIn(): boolean {
        return this.currentUser() !== null;
    }

    private restoreSession(): void {
        const stored = localStorage.getItem(SESSION_KEY);
        if (stored) {
            this.currentUser.set(JSON.parse(stored));
        }
    }
}
