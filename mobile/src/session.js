// Holds the logged-in user in memory. Restarting the app logs you out.
let session = null; // { token, user }

export const getSession = () => session;
export const setSession = (s) => { session = s; };
export const clearSession = () => { session = null; };