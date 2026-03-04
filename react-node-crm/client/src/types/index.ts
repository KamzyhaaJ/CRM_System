export interface User {
    id: string;
    name: string;
    email: string;
    role: 'ADMIN' | 'MANAGER' | 'SALES' | 'SUPPORT';
    tenantId: string | null;
}

export interface AuthResponse {
    user: User;
    token: string;
}
