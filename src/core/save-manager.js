export class SaveManager {
  constructor(storage) {
    try { this.storage = storage === undefined ? globalThis.localStorage : storage; }
    catch (_) { this.storage = null; }
    this.storage = this.storage || null;
    this.memory = new Map();
    this.lastError = null;
  }

  load(key, fallback = {}) {
    try {
      const raw = this.storage ? this.storage.getItem(key) : this.memory.get(key);
      if (raw == null) return fallback;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : fallback;
    } catch (error) {
      this.lastError = error;
      return fallback;
    }
  }

  save(key, value) {
    let serialized;
    try {
      serialized = JSON.stringify(value);
      if (this.storage) this.storage.setItem(key, serialized);
      else this.memory.set(key, serialized);
      this.lastError = null;
      return true;
    } catch (error) {
      this.lastError = error;
      return false;
    }
  }

  remove(key) {
    try {
      if (this.storage) this.storage.removeItem(key);
      else this.memory.delete(key);
      return true;
    } catch (error) {
      this.lastError = error;
      return false;
    }
  }

  has(key) {
    try {
      return this.storage ? this.storage.getItem(key) != null : this.memory.has(key);
    } catch (error) {
      this.lastError = error;
      return false;
    }
  }
}
