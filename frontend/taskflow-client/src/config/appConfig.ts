/** true = TaskFlow React login form; false = Auth0 Universal Login redirect */
export const useCustomLogin =
  import.meta.env.VITE_USE_CUSTOM_LOGIN === 'true';
