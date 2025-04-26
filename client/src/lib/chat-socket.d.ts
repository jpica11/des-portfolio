// Global WebSocket declaration
interface Window {
  chatSocket?: WebSocket;
}

// Define WebSocket status constants if needed
declare const WebSocket: {
  prototype: WebSocket;
  new(url: string, protocols?: string | string[]): WebSocket;
  readonly CLOSED: number;
  readonly CLOSING: number;
  readonly CONNECTING: number;
  readonly OPEN: number;
};