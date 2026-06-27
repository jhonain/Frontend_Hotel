import { jwtDecode } from 'jwt-decode';

export const TOKEN_KEY = 'hotel_token'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

// 1. Definimos la interfaz que tiene exactamente la forma del payload de tu Spring Boot
export interface JwtPayloadCustom {
  sub: string;
  rol: string[];
  authorities: string[];
  iat: number;
  exp: number;
}

// 2. Función para decodificar de forma segura cualquier token
export function decodeHotelToken(token: string): JwtPayloadCustom | null {
  try {
    return jwtDecode<JwtPayloadCustom>(token); // [1]
  } catch (error) {
    console.error("Token inválido o corrupto:", error);
    return null;
  }
}

