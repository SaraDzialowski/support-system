/** `stylis` ships no type declarations for this version — minimal shim covering what @emotion/cache and stylis-plugin-rtl need. */
declare module 'stylis' {
  export type Middleware = (
    element: any,
    index: number,
    children: any[],
    callback: Middleware,
  ) => string | void;

  export const prefixer: Middleware;
  export const middleware: (middlewares: Middleware[]) => Middleware;
  export const serialize: (children: any[], callback: Middleware) => string;
  export const compile: (css: string) => any[];
  export const stringify: (element: any, callback: Middleware) => string;
}
