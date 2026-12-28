export class InputManager {
  constructor({ canvas, width = 640, height = 420 } = {}) {
    if (!canvas) throw new Error("InputManager requires a canvas element.");
    this.canvas = canvas;
    this.width = width;
    this.height = height;
    this.game = null;
    this.getGame = () => this.game;
    this.isEnabled = () => true;
    this.onEscape = () => {};
    this.keys = new Set();
    this.pointerId = null;
    this.pointer = { x: 0, y: 0, down: false, button: 0 };
    this.destroyed = false;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);
    this.handlePointerCancel = this.handlePointerCancel.bind(this);
    this.handleContextMenu = event => event.preventDefault();

    canvas.addEventListener("pointerdown", this.handlePointerDown, { passive: true });
    canvas.addEventListener("pointermove", this.handlePointerMove, { passive: true });
    canvas.addEventListener("pointerup", this.handlePointerUp, { passive: true });
    canvas.addEventListener("pointercancel", this.handlePointerCancel, { passive: true });
    canvas.addEventListener("contextmenu", this.handleContextMenu);
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", () => this.clear());
  }

  configure({ getGame, isEnabled, onEscape } = {}) {
    if (typeof getGame === "function") this.getGame = getGame;
    if (typeof isEnabled === "function") this.isEnabled = isEnabled;
    if (typeof onEscape === "function") this.onEscape = onEscape;
  }

  setGame(game) {
    this.clear();
    this.game = game || null;
  }

  keyName(key) {
    return String(key || "").toLowerCase();
  }

  isDown(...keys) {
    return keys.some(key => this.keys.has(this.keyName(key)));
  }

  axis(negative, positive) {
    return (this.isDown(positive) ? 1 : 0) - (this.isDown(negative) ? 1 : 0);
  }

  clear() {
    this.keys.clear();
    this.pointer.down = false;
    this.pointerId = null;
  }

  gameCanReceiveInput() {
    return !this.destroyed && !!this.isEnabled() && !!this.getGame();
  }

  handleKeyDown(event) {
    if (this.destroyed) return;
    if (event.key === "Escape") {
      this.onEscape(event);
      return;
    }
    if (!this.gameCanReceiveInput()) return;
    this.keys.add(this.keyName(event.key));
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    const game = this.getGame();
    if (!game || game.ended) return;
    if (typeof game.keydown === "function") game.keydown(event);
    if (typeof game.key === "function") game.key(event);
  }

  handleKeyUp(event) {
    this.keys.delete(this.keyName(event.key));
    const game = this.getGame();
    if (this.gameCanReceiveInput() && game && typeof game.keyup === "function") {
      game.keyup(event);
    }
  }

  pointFromEvent(event) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = rect.width ? this.width / rect.width : 1;
    const scaleY = rect.height ? this.height / rect.height : 1;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY
    };
  }

  handlePointerDown(event) {
    if (!this.gameCanReceiveInput()) return;
    const game = this.getGame();
    if (!game || game.ended) return;
    this.pointerId = event.pointerId;
    this.pointer.down = true;
    this.pointer.button = event.button || 0;
    const point = this.pointFromEvent(event);
    this.pointer.x = point.x;
    this.pointer.y = point.y;
    try { this.canvas.setPointerCapture(event.pointerId); } catch (_) {}
    if (typeof game.pointer === "function") game.pointer(point.x, point.y, event.button || 0, event);
  }

  handlePointerMove(event) {
    if (!this.gameCanReceiveInput()) return;
    const game = this.getGame();
    if (!game || game.ended) return;
    const point = this.pointFromEvent(event);
    this.pointer.x = point.x;
    this.pointer.y = point.y;
    if (typeof game.move === "function") game.move(point.x, point.y, event);
  }

  handlePointerUp(event) {
    if (!this.gameCanReceiveInput()) {
      this.pointer.down = false;
      this.pointerId = null;
      return;
    }
    const game = this.getGame();
    const point = this.pointFromEvent(event);
    this.pointer.x = point.x;
    this.pointer.y = point.y;
    this.pointer.down = false;
    this.pointerId = null;
    if (game && !game.ended && typeof game.pointerUp === "function") {
      game.pointerUp(point.x, point.y, event);
    }
  }

  handlePointerCancel(event) {
    this.handlePointerUp(event);
  }

  destroy() {
    if (this.destroyed) return;
    this.clear();
    this.destroyed = true;
    this.canvas.removeEventListener("pointerdown", this.handlePointerDown);
    this.canvas.removeEventListener("pointermove", this.handlePointerMove);
    this.canvas.removeEventListener("pointerup", this.handlePointerUp);
    this.canvas.removeEventListener("pointercancel", this.handlePointerCancel);
    this.canvas.removeEventListener("contextmenu", this.handleContextMenu);
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
  }
}
