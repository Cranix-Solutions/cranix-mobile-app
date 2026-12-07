import { Injectable } from '@angular/core';

/**
 * Small browser-storage abstraction used by desktop and mobile code.
 *
 * Values are JSON encoded. The API mirrors the parts of the former Ionic
 * storage service we used, but does not pull the Ionic framework into desktop
 * code. Existing values written by Ionic storage are not migrated; they are
 * application preferences and fall back to their defaults once.
 */
@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private readonly prefix = 'crx:';

  public async get(key: string, defaultValue: any = null): Promise<any> {
    return this.getSync(key, defaultValue);
  }

  public getSync(key: string, defaultValue: any = null): any {
    try {
      const stored = localStorage.getItem(this.prefix + key);
      return stored === null ? defaultValue : JSON.parse(stored);
    } catch (error) {
      console.log('StorageService: cannot read', key, error);
      return defaultValue;
    }
  }

  public async set(key: string, value: any): Promise<void> {
    try {
      localStorage.setItem(this.prefix + key, JSON.stringify(value));
    } catch (error) {
      console.log('StorageService: cannot write', key, error);
    }
  }

  public async remove(key: string): Promise<void> {
    localStorage.removeItem(this.prefix + key);
  }

  public async clear(): Promise<void> {
    localStorage.clear();
  }
}
